"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logoutSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const validation_js_1 = __importDefault(require("../../common/validation.js"));
const logoutSchema = (lang) => {
    return zod_1.default.object({
        body: zod_1.default.object({
            action: (0, validation_js_1.default)(lang).action,
        }),
    });
};
exports.logoutSchema = logoutSchema;
