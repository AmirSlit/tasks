import type { NextFunction, Request, Response } from "express";
import { TokenTypeEnum } from "../common/enums/token.enum";
import { UnAuthorizeException } from "../common/types/exception";
import tokenService from "../common/services/token.service";
import cacheService from "../common/services/cache.service";

function auth(tokenType = TokenTypeEnum.ACCESS) {
  return async function (req: Request, res: Response, next: NextFunction) {
    const authorization = req.headers.authorization;
    if (!authorization) {
      throw new UnAuthorizeException("you need to login");
    }

    const [key, credential] = authorization.split(" ");

    switch (key) {
      case "Basic":
        console.log(Buffer.from(credential!, "base64").toString().split(":"));

        break;
      case "Bearer":
        const { user, payload } = await tokenService.checkToken({
          token: credential!,
          tokenType,
        });

        if (
          await cacheService.isExists(
            cacheService.getUserRevokeTokenKey({
              userId: payload.sub!,
              jti: payload.jti!,
            }),
          )
        ) {
          throw new UnAuthorizeException("logged-out, please login again");
        }

        if (payload.iat! < Number(user.changeCredentialTime) / 1000) {
          throw new UnAuthorizeException("logged-out, please login again");
        }

        req.user = user;
        req.payload = payload;
        break;

      default:
        break;
    }

    next();
  };
}

export default auth;
