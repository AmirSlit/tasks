"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rejectFriendRequestSchema = exports.acceptFriendRequestSchema = exports.sendFriendRequestSchema = exports.sendOtpForgetPasswordSchema = exports.resendOTPSchema = exports.resetPasswordSchema = exports.verifyForgetPasswordOTPSchema = exports.ConfirmEmailSchema = exports.logoutSchema = exports.signupSchema = exports.loginSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const validation_js_1 = __importDefault(require("../../common/validation.js"));
const loginSchemaBody = (lang) => {
    return zod_1.default.object({
        email: (0, validation_js_1.default)(lang).email,
        password: (0, validation_js_1.default)(lang).password,
    });
};
const loginSchema = (lang) => {
    return zod_1.default.object({
        body: loginSchemaBody(lang),
    });
};
exports.loginSchema = loginSchema;
const signupSchema = (lang) => {
    return zod_1.default.object({
        body: loginSchemaBody(lang)
            .extend({
            username: (0, validation_js_1.default)(lang).username,
            confirmPassword: (0, validation_js_1.default)(lang).password,
            phone: (0, validation_js_1.default)(lang).phone,
            gender: (0, validation_js_1.default)(lang).gender.optional(),
            DOB: (0, validation_js_1.default)(lang).DOB.optional(),
        })
            .refine((value) => {
            return value.password === value.confirmPassword;
        }, { error: "Confirm Password doesn't match Password" }),
    });
};
exports.signupSchema = signupSchema;
const logoutSchema = (lang) => {
    return zod_1.default.object({
        body: zod_1.default.object({
            action: (0, validation_js_1.default)(lang).action,
        }),
    });
};
exports.logoutSchema = logoutSchema;
const ConfirmEmailSchema = (lang) => {
    return zod_1.default.object({
        body: zod_1.default.object({
            email: (0, validation_js_1.default)(lang).email,
            otp: (0, validation_js_1.default)(lang).otp,
        }),
    });
};
exports.ConfirmEmailSchema = ConfirmEmailSchema;
const verifyForgetPasswordOTPSchema = (lang) => {
    return zod_1.default.object({
        body: zod_1.default.object({
            email: (0, validation_js_1.default)(lang).email,
            otp: (0, validation_js_1.default)(lang).otp,
        }),
    });
};
exports.verifyForgetPasswordOTPSchema = verifyForgetPasswordOTPSchema;
const resetPasswordSchema = (lang) => {
    return zod_1.default.object({
        body: zod_1.default.object({
            email: (0, validation_js_1.default)(lang).email,
            otp: (0, validation_js_1.default)(lang).otp,
            password: (0, validation_js_1.default)(lang).password,
        }),
    });
};
exports.resetPasswordSchema = resetPasswordSchema;
const resendOTPSchema = (lang) => {
    return zod_1.default.object({
        body: zod_1.default.object({
            email: (0, validation_js_1.default)(lang).email,
        }),
    });
};
exports.resendOTPSchema = resendOTPSchema;
const sendOtpForgetPasswordSchema = (lang) => {
    return zod_1.default.object({
        body: zod_1.default.object({
            email: (0, validation_js_1.default)(lang).email,
        }),
    });
};
exports.sendOtpForgetPasswordSchema = sendOtpForgetPasswordSchema;
const sendFriendRequestSchema = (lang) => {
    return zod_1.default.object({
        body: zod_1.default.object({
            receiverId: (0, validation_js_1.default)(lang).id,
            note: zod_1.default.string().min(3).max(200),
        }),
    });
};
exports.sendFriendRequestSchema = sendFriendRequestSchema;
const acceptFriendRequestSchema = (lang) => {
    return zod_1.default.object({
        params: zod_1.default.object({
            requestId: (0, validation_js_1.default)(lang).id,
        }),
    });
};
exports.acceptFriendRequestSchema = acceptFriendRequestSchema;
const rejectFriendRequestSchema = (lang) => {
    return zod_1.default.object({
        params: zod_1.default.object({
            requestId: (0, validation_js_1.default)(lang).id,
        }),
    });
};
exports.rejectFriendRequestSchema = rejectFriendRequestSchema;
