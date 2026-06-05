const express = require("express");
const { verifyToken } = require("../middlewares/auth-middleware");
const { sendMessage, getAllMessages, deleteMessage,
    updateMessage, removeAttachment,
    markAsRead } = require("../controllers/message-controller");
const messageRouter = express.Router();

messageRouter.route("/:chatId")
    .post(verifyToken, sendMessage)
    .get(verifyToken, getAllMessages);

messageRouter.route("/remove/:messageId").delete(verifyToken, deleteMessage)
messageRouter.route("/update/:messageId").put(verifyToken, updateMessage)
messageRouter.route("/remove-attachment/:messageId").put(verifyToken, removeAttachment);
messageRouter.route("/read/:chatId").put(verifyToken, markAsRead);


module.exports = { messageRouter }