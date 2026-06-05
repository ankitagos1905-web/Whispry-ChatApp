const express = require("express");
const { verifyToken } = require("../middlewares/auth-middleware");
const { accessChat, getAllChats,  createGroupChat, renameGroupChat, 
    addToGroupChat, removeFromGroupChat, leaveGroup,
     deleteGroup } = require("../controllers/chat-controller");

const chatRouter = express.Router();

chatRouter.route("/").post(verifyToken, accessChat);
chatRouter.route("/").get(verifyToken, getAllChats);
chatRouter.route("/group").post(verifyToken, createGroupChat);
chatRouter.route("/rename/:chatId").put(verifyToken, renameGroupChat);
chatRouter.route("/addtogroup/:chatId/:userId").put(verifyToken, addToGroupChat);
chatRouter.route("/leavegroup/:chatId").put(verifyToken, leaveGroup);
chatRouter.route("/deletegroup/:chatId").delete(verifyToken, deleteGroup);
chatRouter.route("/removefromgroup/:chatId/:userId").put(verifyToken, removeFromGroupChat);

module.exports = { chatRouter };