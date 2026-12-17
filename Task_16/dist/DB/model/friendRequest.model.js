"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const friendRequest_enum_1 = require("../../common/enums/friendRequest.enum");
const friendRequestSchema = new mongoose_1.Schema({
    senderId: {
        type: mongoose_1.Types.ObjectId,
        ref: "Users",
        required: true,
    },
    receiverId: {
        type: mongoose_1.Types.ObjectId,
        ref: "Users",
        required: true,
    },
    note: String,
    status: {
        type: Number,
        enum: friendRequest_enum_1.FriendRequestEnum,
        default: friendRequest_enum_1.FriendRequestEnum.PENDING,
    },
}, {
    timestamps: true,
    toJSON: {
        virtuals: true,
    },
});
const friendRequestModel = (0, mongoose_1.model)("FriendRequests", friendRequestSchema);
exports.default = friendRequestModel;
