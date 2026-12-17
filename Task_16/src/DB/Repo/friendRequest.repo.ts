import { IFriendRequest } from "../../common/interface/friendRequest.interface";
import { IUser } from "../../common/interface/user.interface";
import friendRequestModel from "../model/friendRequest.model";
import { DbRepository } from "./base.repo";

export class FriendRequestRepo extends DbRepository<IFriendRequest> {
  constructor() {
    super(friendRequestModel);
  }
}

export default new FriendRequestRepo();
