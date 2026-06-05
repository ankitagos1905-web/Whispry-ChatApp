import axios from "axios";
import { createContext, useContext, useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

const ChatContext = createContext();
const ENDPOINT = "http://localhost:5000";

export const ChatProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [selectedChat, setSelectedChat] = useState(null);
    const [chats, setChats] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [socket, setSocket] = useState(null);

    const selectedChatRef = useRef(null);
    const [loading, setLoading] = useState(true);

    const fetchUser = async () => {
        try {
            const res = await axios.get("api/auth/me", {
                withCredentials: true,
            });
            setUser(res.data.user);
        } catch (err) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        selectedChatRef.current = selectedChat;
    }, [selectedChat]);

    useEffect(() => {
        fetchUser();
    }, []);

    useEffect(() => {
        if (!user) return;

        const newSocket = io(ENDPOINT);
        setSocket(newSocket); // ✅ store in state

        newSocket.emit("setup", user);

        newSocket.on("connected", () => {
            console.log("✅ Socket connected (GLOBAL)");
        });

        // GLOBAL MESSAGE LISTENER
        newSocket.on("message-received", (msg) => {
            console.log("GLOBAL MSG RECEIVED:", msg);

            if (msg.sender._id === user._id) return;

            // --- FIX FOR NEW USER & REAL-TIME CHAT LIST ---
            setChats((prevChats) => {
                // 1. Check karo kya ye chat pehle se hamari list mein hai?
                const chatExists = prevChats.find((c) => c._id === msg.chat._id);

                if (chatExists) {
                    // Agar chat pehle se hai, toh purani wali ko filter karke 
                    // naye message ke saath top par daal do (latest message dikhane ke liye)
                    const otherChats = prevChats.filter((c) => c._id !== msg.chat._id);
                    const updatedChatObj = { ...chatExists, latestMessage: msg };
                    return [updatedChatObj, ...otherChats];
                } else {
                    // AGAR NAYA USER HAI: 
                    // msg.chat mein backend se puri populated details (name, pic etc) aayi hain
                    // use seedha list mein sabse upar add kar do
                    return [msg.chat, ...prevChats];
                }
            });
            // --------------------------------------------------

            // Notifications logic
            if (selectedChatRef.current && selectedChatRef.current._id === msg.chat._id) {
                console.log("User is in chat, skipping notification");
                return;
            }

            setNotifications((prev) => {
                const exists = prev.some(n => n._id === msg._id);
                if (exists) return prev;
                return [msg, ...prev];
            });
        });

        return () => {
            newSocket.disconnect();
        };
    }, [user]);

    return (
        <ChatContext.Provider
            value={{
                user,
                setUser,
                loading,
                selectedChat,
                setSelectedChat,
                chats,
                setChats,
                notifications,
                setNotifications,
                socket,
            }}
        >
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => useContext(ChatContext);