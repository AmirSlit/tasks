import { IUser } from "../../common/interface/user.interface";
import userModel from "../model/user.model";
import { DbRepository } from "./base.repo";

export class UserRepository extends DbRepository<IUser> {
  constructor() {
    super(userModel);
  }
}

export default new UserRepository();
