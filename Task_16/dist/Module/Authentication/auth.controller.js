"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_service_1 = __importDefault(require("./auth.service"));
const response_middleware_1 = __importDefault(require("../../Middleware/response.middleware"));
const validation_middleware_1 = __importDefault(require("../../Middleware/validation.middleware"));
const auth_validation_1 = require("./auth.validation");
const authRouter = (0, express_1.Router)();
authRouter.post("/signup", (0, validation_middleware_1.default)(auth_validation_1.signupSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await auth_service_1.default.signup(req.validateData.body);
    return { status: 201, message: "Created", data: result };
}));
authRouter.post("/login", (0, validation_middleware_1.default)(auth_validation_1.loginSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await auth_service_1.default.login(req.body);
    return { data: result };
}));
authRouter.patch("/confirm-email", (0, validation_middleware_1.default)(auth_validation_1.ConfirmEmailSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await auth_service_1.default.confirmEmail(req.validateData.body);
    return { data: result };
}));
authRouter.post("/verify-forget-password-otp", (0, validation_middleware_1.default)(auth_validation_1.verifyForgetPasswordOTPSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await auth_service_1.default.verifyForgetPasswordOTP(req.validateData.body);
    return { data: result };
}));
authRouter.patch("/reset-password", (0, validation_middleware_1.default)(auth_validation_1.verifyForgetPasswordOTPSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await auth_service_1.default.resetPassword(req.body);
    return { data: result };
}));
authRouter.post("/send-otp-forget-password", (0, validation_middleware_1.default)(auth_validation_1.sendOtpForgetPasswordSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await auth_service_1.default.sendOtpForgetPassword(req.validateData.body.email);
    return { data: result };
}));
authRouter.post("/resend-OTP", (0, validation_middleware_1.default)(auth_validation_1.resendOTPSchema), (0, response_middleware_1.default)(async (req) => {
    const result = await auth_service_1.default.resendOTP(req.validateData.body.email);
    return { data: result };
}));
authRouter.post("/login-with-gmail", (0, response_middleware_1.default)(async (req) => {
    const { tokens, statusCode } = await auth_service_1.default.signupOrLoginWithGoogle(req.body.idToken);
    return { status: statusCode, data: tokens };
}));
exports.default = authRouter;
