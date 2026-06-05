const express = require("express");
const { authRegister, authLogin, authLogout,
    getAllUsers, getMe, deleteAccount, updateUserProfile,
    removeProfileImage } = require("../controllers/auth-controller");
const { verifyToken } = require("../middlewares/auth-middleware");

const authRouter = express.Router();

authRouter.route("/register").post(authRegister)
authRouter.route("/login").post(authLogin)
authRouter.route("/logout").post(verifyToken, authLogout)
authRouter.route("/me").get(verifyToken, getMe)
authRouter.route("/users").get(verifyToken, getAllUsers)
authRouter.route("/delete-account").delete(verifyToken, deleteAccount)
authRouter.route("/update-profile").put(verifyToken, updateUserProfile)
authRouter.route("/remove-profile-image").delete(verifyToken, removeProfileImage);

module.exports = { authRouter }