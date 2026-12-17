"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EMAIL_PASSWORD = exports.EMAIL_USER = exports.REDIS_URI = exports.GOOGLE_CLIENT_ID = exports.JWT_ADMIN_REFRESH_SIGNATURE = exports.JWT_USER_REFRESH_SIGNATURE = exports.JWT_REFRESH_EXPIRES_IN = exports.JWT_ADMIN_ACCESS_SIGNATURE = exports.JWT_USER_ACCESS_SIGNATURE = exports.JWT_ACCESS_EXPIRES_IN = exports.ENCRYPT_KEY = exports.SALT_ROUND = exports.DB_URI = exports.DB_NAME = exports.USER_NAME = exports.PORT = exports.NODE_ENV = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({
    path: process.env.NODE_ENV == "PROD"
        ? path_1.default.resolve("./.env.prod")
        : path_1.default.resolve("./.env.dev"),
});
exports.NODE_ENV = process.env.NODE_ENV || "DEV";
exports.PORT = Number(process.env.PORT) || 3000;
exports.USER_NAME = process.env.USER_NAME || "";
exports.DB_NAME = process.env.DB_NAME || "";
exports.DB_URI = process.env.DB_ATLAS || "";
exports.SALT_ROUND = Number(process.env.SALT_ROUND) || "";
exports.ENCRYPT_KEY = process.env.ENCRYPT_KEY || "";
exports.JWT_ACCESS_EXPIRES_IN = Number(process.env.JWT_ACCESS_EXPIRES_IN);
exports.JWT_USER_ACCESS_SIGNATURE = process.env.JWT_USER_ACCESS_SIGNATURE;
exports.JWT_ADMIN_ACCESS_SIGNATURE = process.env.JWT_ADMIN_ACCESS_SIGNATURE;
exports.JWT_REFRESH_EXPIRES_IN = Number(process.env.JWT_REFRESH_EXPIRES_IN);
exports.JWT_USER_REFRESH_SIGNATURE = process.env.JWT_USER_REFRESH_SIGNATURE;
exports.JWT_ADMIN_REFRESH_SIGNATURE = process.env
    .JWT_ADMIN_REFRESH_SIGNATURE;
exports.GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
exports.REDIS_URI = process.env.REDIS_URI;
exports.EMAIL_USER = process.env.EMAIL_USER;
exports.EMAIL_PASSWORD = process.env.EMAIL_PASSWORD;
