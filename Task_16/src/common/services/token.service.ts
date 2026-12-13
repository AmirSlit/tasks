import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import {
  JWT_ACCESS_EXPIRES_IN,
  JWT_USER_ACCESS_SIGNATURE,
  JWT_REFRESH_EXPIRES_IN,
  JWT_USER_REFRESH_SIGNATURE,
  JWT_ADMIN_ACCESS_SIGNATURE,
  JWT_ADMIN_REFRESH_SIGNATURE,
} from "../../config/config";
import { RoleEnum } from "../enums/user.enum";
import { GenerateTokenType } from "../types/token.type";
import { IUser } from "../interface/user.interface";
import { randomUUID } from "node:crypto";
import { TokenTypeEnum } from "../enums/token.enum";
import { BadRequestException, UnAuthorizeException } from "../types/exception";
import userRepository, { UserRepository } from "../../DB/Repo/user.repo";
import cacheService, { CacheService } from "./cache.service";
import { HydratedDocument } from "mongoose";

export class TokenService {
  private _userRepo: UserRepository;
  private _cacheService: CacheService;
  constructor() {
    this._userRepo = userRepository;
    this._cacheService = cacheService;
  }
  signToken({
    payload = {},
    signature,
    options,
  }: {
    payload?: object;
    signature: string;
    options?: SignOptions;
  }) {
    return jwt.sign(payload, signature, options);
  }

  verifyToken({ token, signature }: { token: string; signature: string }) {
    return jwt.verify(token, signature);
  }

  decodeToken(token: string): JwtPayload {
    return jwt.decode(token) as JwtPayload;
  }

  getSignature(userRole = RoleEnum.USER) {
    let signatures: GenerateTokenType = {
      access_signature: "",
      refresh_signature: "",
    };

    switch (userRole) {
      case RoleEnum.USER:
        signatures.access_signature = JWT_USER_ACCESS_SIGNATURE;
        signatures.refresh_signature = JWT_USER_REFRESH_SIGNATURE;
        break;
      case RoleEnum.ADMIN:
        signatures.access_signature = JWT_ADMIN_ACCESS_SIGNATURE;
        signatures.refresh_signature = JWT_ADMIN_REFRESH_SIGNATURE;
        break;

      default:
        break;
    }
    return signatures;
  }
  createLoginToken({
    user,
    options,
    refreshExpiresIn = JWT_REFRESH_EXPIRES_IN,
  }: {
    user: HydratedDocument<IUser>;
    options?: SignOptions;
    refreshExpiresIn?: number;
  }) {
    const { access_signature, refresh_signature } = this.getSignature(
      user.role,
    );

    const jwtid = randomUUID();
    const access_token = this.signToken({
      signature: access_signature,
      options: {
        ...options,
        expiresIn: JWT_ACCESS_EXPIRES_IN,
        subject: user.id,
        audience: [user.role as any],
        jwtid,
      },
    });

    const refresh_token = this.signToken({
      signature: refresh_signature,
      options: {
        ...options,
        expiresIn: refreshExpiresIn,
        subject: user.id,
        audience: [user.role as any],
        jwtid,
      },
    });
    return { access_token, refresh_token };
  }

  async checkToken({
    token,
    tokenType,
  }: {
    token: string;
    tokenType: TokenTypeEnum;
  }) {
    const payload = this.decodeToken(token);

    if (!payload.aud!.length) {
      throw new BadRequestException("Old Token Data, Login Again");
    }
    if (!payload.sub) {
      throw new UnAuthorizeException("Id Not Found");
    }
    const { access_signature, refresh_signature } = this.getSignature(
      payload.aud![0] as any,
    );

    this.verifyToken({
      token,
      signature:
        tokenType == TokenTypeEnum.ACCESS
          ? access_signature
          : refresh_signature,
    });

    const user = await this._userRepo.findById({ id: payload.sub });
    if (!user) {
      throw new UnAuthorizeException("User Not Found");
    }

    return { user, payload };
  }

  async revokeToken(payload: JwtPayload): Promise<void> {
    const timeNow = Date.now() / 1000;
    const remainingTime = Math.ceil(
      payload.iat! + JWT_REFRESH_EXPIRES_IN - timeNow,
    );

    if (remainingTime <= 0) return;

    await this._cacheService.setValue({
      key: this._cacheService.getUserRevokeTokenKey({
        userId: payload.sub!,
        jti: payload.jti!,
      }),
      value: payload.jti!,
      options: {
        expiration: { type: "EX", value: remainingTime },
      },
    });
  }
}

export default new TokenService();
