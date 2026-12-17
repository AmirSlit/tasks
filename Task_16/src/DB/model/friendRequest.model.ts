import { HydratedDocument, model, Schema, Types } from "mongoose";
import { IFriendRequest } from "../../common/interface/friendRequest.interface";
import { FriendRequestEnum } from "../../common/enums/friendRequest.enum";

const friendRequestSchema = new Schema<IFriendRequest>(
  {
    senderId: {
      type: Types.ObjectId,
      ref: "Users",
      required: true,
    },
    receiverId: {
      type: Types.ObjectId,
      ref: "Users",
      required: true,
    },
    note: String,
    status: {
      type: Number,
      enum: FriendRequestEnum,
      default: FriendRequestEnum.PENDING,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
  },
);

const friendRequestModel = model<IFriendRequest>(
  "FriendRequests",
  friendRequestSchema,
);
export type HIFriendRequest = HydratedDocument<IFriendRequest>;
export default friendRequestModel;
