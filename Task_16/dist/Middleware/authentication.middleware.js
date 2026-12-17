"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const token_enum_1 = require("../common/enums/token.enum");
const exception_1 = require("../common/types/exception");
const token_service_1 = __importDefault(require("../common/services/token.service"));
const cache_service_1 = __importDefault(require("../common/services/cache.service"));
function auth(tokenType = token_enum_1.TokenTypeEnum.ACCESS) {
    return async function (req, res, next) {
        const authorization = req.headers.authorization;
        if (!authorization) {
            throw new exception_1.UnAuthorizeException("you need to login");
        }
        const [key, credential] = authorization.split(" ");
        switch (key) {
            case "Basic":
                console.log(Buffer.from(credential, "base64").toString().split(":"));
                break;
            case "Bearer":
                const { user, payload } = await token_service_1.default.checkToken({
                    token: credential,
                    tokenType,
                });
                if (await cache_service_1.default.isExists(cache_service_1.default.getUserRevokeTokenKey({
                    userId: payload.sub,
                    jti: payload.jti,
                }))) {
                    throw new exception_1.UnAuthorizeException("logged-out, please login again");
                }
                if (payload.iat < Number(user.changeCredentialTime) / 1000) {
                    throw new exception_1.UnAuthorizeException("logged-out, please login again");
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
exports.default = auth;
