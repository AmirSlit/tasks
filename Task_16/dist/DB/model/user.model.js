"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const user_enum_1 = require("../../common/enums/user.enum");
const hash_1 = require("../../common/security/hash");
const encryption_1 = require("../../common/security/encryption");
const userSchema = new mongoose_1.Schema({
    firstName: {
        type: String,
        minLength: 2,
        maxLength: 15,
        required: true,
    },
    lastName: {
        type: String,
        minLength: 2,
        maxLength: 15,
        required: true,
    },
    email: {
        type: String,
        lowercase: true,
        trim: true,
        unique: true,
        required: true,
    },
    password: {
        type: String,
        required: function () {
            return this.provider === user_enum_1.ProviderEnum.SYSTEM;
        },
    },
    phone: {
        type: String,
    },
    gender: {
        type: Number,
        enum: user_enum_1.GenderEnum,
        default: user_enum_1.GenderEnum.MALE,
    },
    role: {
        type: Number,
        enum: user_enum_1.RoleEnum,
        default: user_enum_1.RoleEnum.USER,
    },
    friends: [{ type: mongoose_1.Types.ObjectId, ref: "Users" }],
    provider: {
        type: Number,
        enum: user_enum_1.ProviderEnum,
        default: user_enum_1.ProviderEnum.SYSTEM,
    },
    DOB: Date,
    confirmEmail: {
        type: Boolean,
        default: false,
    },
    profilePicPath: String,
    coverPicPath: [String],
    changeCredentialTime: Date,
    status: {
        type: Number,
        enum: user_enum_1.AccountStatusEnum,
        default: user_enum_1.AccountStatusEnum.ACTIVE,
    },
    changeStatusAt: Date,
}, {
    timestamps: true,
    toJSON: {
        virtuals: true,
    },
});
userSchema
    .virtual("username")
    .set(function (value) {
    const [firstName, lastName] = value.split(" ") || [];
    this.set({ firstName, lastName });
})
    .get(function () {
    return `${this.get("firstName")} ${this.get("lastName")}`;
});
userSchema.pre("save", async function () {
    // console.log("pre save");
    if (this.isModified("password"))
        this.password = await (0, hash_1.hashValue)({ value: this.password });
    if (this.isModified("phone"))
        this.phone = await (0, encryption_1.encryptValue)({ value: this.phone });
});
userSchema.post("save", function () {
    // console.log("post save");
});
userSchema.pre("validate", function () {
    // console.log("pre validation");
    if (this.provider == user_enum_1.ProviderEnum.GOOGLE && this.password) {
        throw new Error("You can't enter password with signup method");
    }
});
userSchema.pre(["findOne", "find", "countDocuments"], async function () {
    // console.log("pre findOne");
    const filter = this.getFilter();
    if (!filter.paranoid) {
        this.setQuery({ ...filter, status: { $ne: user_enum_1.AccountStatusEnum.ARCHIVE } });
    }
});
userSchema.pre("updateOne", async function () {
    // console.log("pre updateOne");
    const filter = this.getFilter();
    const updateData = this.getUpdate();
    if (!filter.paranoid) {
        this.setQuery({ ...filter, status: { $ne: user_enum_1.AccountStatusEnum.ARCHIVE } });
    }
    if (updateData.status) {
        this.setQuery({ ...filter, status: { $ne: updateData.status } });
    }
});
userSchema.pre("deleteOne", async function () {
    // console.log("pre deleteOne");
    const filter = this.getFilter();
    if (!filter.force) {
        this.setQuery({ ...filter, status: user_enum_1.AccountStatusEnum.ARCHIVE });
    }
});
const userModel = mongoose_1.default.model("Users", userSchema);
exports.default = userModel;
