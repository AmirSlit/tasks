import { JwtPayload } from "jsonwebtoken";
import tokenService, {
  TokenService,
} from "../../common/services/token.service";
import userRepo, { UserRepository } from "../../DB/Repo/user.repo";
import {
  JWT_ACCESS_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN,
} from "../../config/config";
import {
  BadRequestException,
  NotFoundException,
} from "../../common/types/exception";
import { IUser } from "../../common/interface/user.interface";
import { HydratedDocument } from "mongoose";
import { LogoutActionEnum } from "../../common/enums/system.enum";
import cacheService, {
  CacheService,
} from "../../common/services/cache.service";
import { HUser } from "../../DB/model/user.model";
import { sendFriendRequestDTO } from "./user.dto";
import friendRequestRepo, {
  FriendRequestRepo,
} from "../../DB/Repo/friendRequest.repo";
import { FriendRequestEnum } from "../../common/enums/friendRequest.enum";

export class UserService {
  private _tokenService: TokenService;
  private _userRepo: UserRepository;
  private _friendRequestRepo: FriendRequestRepo;
  private _cacheService: CacheService;
  constructor() {
    this._tokenService = tokenService;
    this._userRepo = userRepo;
    this._friendRequestRepo = friendRequestRepo;
    this._cacheService = cacheService;
  }
  async rotateToken(payload: JwtPayload, user: HUser) {
    const tokenExpireDate = payload.iat! + JWT_ACCESS_EXPIRES_IN;
    const currentDate = Date.now() / 1000;
    if (tokenExpireDate > currentDate) {
      throw new BadRequestException("Old Token Still Valid");
    }

    const tokens = this._tokenService.createLoginToken({
      user,
      refreshExpiresIn:
        JWT_REFRESH_EXPIRES_IN - (Math.ceil(Date.now() / 1000) - payload.iat!),
    });
    await this._tokenService.revokeToken(payload);
    return tokens;
  }

  async logout(payload: JwtPayload, user: HUser, action: LogoutActionEnum) {
    switch (action) {
      case LogoutActionEnum.ONE:
        await this._tokenService.revokeToken(payload);
        break;
      case LogoutActionEnum.ALL:
        user.changeCredentialTime = new Date() as unknown as string;
        await user.save();
        const userTokenKeys = await this._cacheService.getAllKeys(
          this._cacheService.getBaseUserRevokeTokenKey(payload.sub!),
        );
        if (userTokenKeys.length)
          await this._cacheService.delKey(userTokenKeys);
        break;
      default:
        throw new BadRequestException(`Invalid logout action: ${action}`);
    }
  }

  async uploadProfilePic(user: HUser, file: any) {
    user.profilePicPath = file.finalPath;
    await user.save();
  }

  async sendFriendRequest(bodyData: sendFriendRequestDTO["body"], user: HUser) {
    const { receiverId } = bodyData;

    if (user.id == receiverId) {
      throw new BadRequestException("You can't send request yourself");
    }
    const isReceiverExists = await this._userRepo.findById({ id: receiverId });
    if (!isReceiverExists) {
      throw new NotFoundException("Invalid Receiver ID");
    }

    const isRequestExists = await this._friendRequestRepo.findOne({
      filter: {
        senderId: user.id,
        receiverId,
        status: { $ne: FriendRequestEnum.REJECTED },
      },
    });
    if (isRequestExists) {
      throw new BadRequestException("There's Already Exists Request");
    }

    await this._friendRequestRepo.create({
      docs: { senderId: user.id, receiverId, note: bodyData.note },
    });
  }

  async acceptFriendRequest(requestId: string, user: HUser) {
    const isRequestExists = await this._friendRequestRepo.findOne({
      filter: {
        _id: requestId,
        receiverId: user.id,
        status: FriendRequestEnum.PENDING,
      },
    });
    if (!isRequestExists) {
      throw new NotFoundException("Request not Exists");
    }
    isRequestExists.status = FriendRequestEnum.ACCEPTED;
    await isRequestExists.save();

    user.friends.push(isRequestExists.senderId);
    await user.save();

    await this._userRepo.updateOne({
      filter: { _id: isRequestExists.senderId },
      update: {
        $addToSet: { friends: user.id },
      },
    });
  }

  async rejectFriendRequest(requestId: string, user: HUser) {
    const isRequestExists = await this._friendRequestRepo.findOne({
      filter: {
        _id: requestId,
        receiverId: user.id,
        status: FriendRequestEnum.PENDING,
      },
    });
    if (!isRequestExists) {
      throw new NotFoundException("Request not Exists");
    }
    isRequestExists.status = FriendRequestEnum.REJECTED;
    await isRequestExists.save();
  }
}

export default new UserService();
