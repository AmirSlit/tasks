"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.encryptValue = encryptValue;
exports.decryptValue = decryptValue;
const crypto_js_1 = __importDefault(require("crypto-js"));
const config_js_1 = require("../../config/config.js");
function encryptValue({ value, key = config_js_1.ENCRYPT_KEY, }) {
    return crypto_js_1.default.AES.encrypt(value, key).toString();
}
function decryptValue({ cipherValue, key = config_js_1.ENCRYPT_KEY, }) {
    const bytesPhone = crypto_js_1.default.AES.decrypt(cipherValue, key);
    return bytesPhone.toString(crypto_js_1.default.enc.Utf8);
}
