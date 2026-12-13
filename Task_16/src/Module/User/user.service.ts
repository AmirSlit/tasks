import { JwtPayload } from "jsonwebtoken";
import tokenService, {
  TokenService,
} from "../../common/services/token.service";
import userRepo, { UserRepository } from "../../DB/Repo/user.repo";
import {
  JWT_ACCESS_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN,
} from "../../config/config";
import { BadRequestException } from "../../common/types/exception";
import { IUser } from "../../common/interface/user.interface";
import { HydratedDocument } from "mongoose";
import { LogoutActionEnum } from "../../common/enums/system.enum";
import cacheService, {
  CacheService,
} from "../../common/services/cache.service";
import { HUser } from "../../DB/model/user.model";

export class UserService {
  private _tokenService: TokenService;
  private _userRepo: UserRepository;
  private _cacheService: CacheService;
  constructor() {
    this._tokenService = tokenService;
    this._userRepo = userRepo;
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
}

export default new UserService();
