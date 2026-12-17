"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = __importDefault(require("zod"));
const mongoose_1 = require("mongoose");
const system_enum_1 = require("./enums/system.enum");
const user_enum_1 = require("./enums/user.enum");
const messages_1 = require("./messages");
const validationFields = (lang) => {
    return {
        username: zod_1.default
            .string({
            error: (0, messages_1.t)(lang, messages_1.messages.username.string),
        })
            .min(3, {
            error: (0, messages_1.t)(lang, messages_1.messages.username.min),
        })
            .max(20, {
            error: (0, messages_1.t)(lang, messages_1.messages.username.max),
        }),
        email: zod_1.default.email({
            error: (0, messages_1.t)(lang, messages_1.messages.email.invalid),
        }),
        password: zod_1.default
            .string({ error: (0, messages_1.t)(lang, messages_1.messages.password.required) })
            .min(8, {
            error: (0, messages_1.t)(lang, messages_1.messages.password.min),
        })
            .max(64, {
            error: (0, messages_1.t)(lang, messages_1.messages.password.max),
        })
            .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).*$/),
        confirmEmail: zod_1.default.string({ error: (0, messages_1.t)(lang, messages_1.messages.password.mismatch) }),
        phone: zod_1.default.e164({
            error: (0, messages_1.t)(lang, messages_1.messages.phone.invalid),
        }),
        gender: zod_1.default.literal(Object.values(user_enum_1.GenderEnum), {
            error: (0, messages_1.t)(lang, messages_1.messages.gender.invalid),
        }),
        DOB: zod_1.default.coerce.date({ error: (0, messages_1.t)(lang, messages_1.messages.DOB.invalid) }),
        action: zod_1.default.coerce
            .number({ error: (0, messages_1.t)(lang, messages_1.messages.action.invalid) })
            .pipe(zod_1.default.enum(system_enum_1.LogoutActionEnum, {
            error: (0, messages_1.t)(lang, messages_1.messages.action.invalid),
        }))
            .default(system_enum_1.LogoutActionEnum.ONE),
        otp: zod_1.default.string().regex(/^\d{6}$/),
        id: zod_1.default.string().refine((value) => {
            return mongoose_1.Types.ObjectId.isValid(value);
        }, { error: (0, messages_1.t)(lang, messages_1.messages.id.invalid) }),
    };
};
exports.default = validationFields;
