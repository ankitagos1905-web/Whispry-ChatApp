const express = require("express");
const otpRouter = express.Router();
const { sendOTP, verifyOTP } = require("../controllers/otp-controller");

otpRouter.route("/send-otp").post(sendOTP);
otpRouter.route("/verify-otp").post(verifyOTP);

module.exports = { otpRouter };