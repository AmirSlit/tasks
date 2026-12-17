import { FriendRequestEnum } from "../../common/enums/friendRequest.enum";
import { Id } from "../../common/types/system.type";

export interface IFriendRequest {
  senderId: Id;
  receiverId: Id;
  note?: string;
  status: FriendRequestEnum;
  createdAt: string;
  updatedAt: string;
}
