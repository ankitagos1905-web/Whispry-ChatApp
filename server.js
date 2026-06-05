require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const http = require("http")

const { connectDB } = require("./config/db");
const { authRouter } = require("./routers/auth-router");
const { chatRouter } = require("./routers/chat-router");
const { messageRouter } = require("./routers/message-router");
const { errorHandler } = require("./middlewares/error-handler");
const { Server } = require("socket.io");
const { otpRouter } = require("./routers/otp-router");


const app = express();
const corsOption = {
    origin: process.env.FRONTEND_URL,
    credentials: true,
};
app.use(cors(corsOption));
app.use(cookieParser());
app.use(express.json());

app.get("/api", (req, res) => {
    res.send("Server running");
});

app.use("/api/auth", authRouter);
app.use("/api/otp", otpRouter);
app.use("/api/chat", chatRouter);
app.use("/api/message", messageRouter);

app.use(errorHandler);


// create server
const server = http.createServer(app)

// socket.io setup
const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL,
        methods: ["GET", "POST"],
        credentials: true,
    }
})

// use in route and controller also
app.set("io", io);

// events socket
io.on("connection", (socket) => {
    console.log("User Connected", socket.id);

    // 1. Setup
    socket.on("setup", (userData) => {
        socket.join(userData._id);
        socket.emit("connected");
    });

    // 2. Join chat room
    socket.on("join-chat", (chatId) => {
        socket.join(chatId);
        console.log("User Joined Room: " + chatId);
    });

    // 3 & 4. Typing indicators (Correct)
    socket.on("typing", (chatId) => socket.to(chatId).emit("typing"));
    socket.on("stop-typing", (chatId) => socket.to(chatId).emit("stop-typing"));

    // 5. New message logic (Correct)
    socket.on("new-message", (message) => {
        const chat = message.chat;
        if (!chat.users) return;

        chat.users.forEach((user) => {
            if (user._id === message.sender._id) return;
            socket.to(user._id).emit("message-received", message);
        });
    });

    // NOTE: Yahan koi "message-read" event ki zaroorat nahi hai 
    // kyunki hamare Controller mein humne "app.set('io', io)" use kiya hai.
    // Controller se hi emit ho jayega.

    socket.on("disconnect", () => {
        console.log("User disconnected");
    });
});


const port = process.env.PORT_NO;

const startServer = async () => {
    try {
        await connectDB();

        server.listen(port, () => {
            console.log(`Server running on port ${port}`);
        })
    } catch (error) {
        console.error(error);
    }
}

startServer();