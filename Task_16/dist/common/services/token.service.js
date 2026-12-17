"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../../config/config");
const user_enum_1 = require("../enums/user.enum");
const node_crypto_1 = require("node:crypto");
const token_enum_1 = require("../enums/token.enum");
const exception_1 = require("../types/exception");
const user_repo_1 = __importDefault(require("../../DB/Repo/user.repo"));
const cache_service_1 = __importDefault(require("./cache.service"));
class TokenService {
    _userRepo;
    _cacheService;
    constructor() {
        this._userRepo = user_repo_1.default;
        this._cacheService = cache_service_1.default;
    }
    signToken({ payload = {}, signature, options, }) {
        return jsonwebtoken_1.default.sign(payload, signature, options);
    }
    verifyToken({ token, signature }) {
        return jsonwebtoken_1.default.verify(token, signature);
    }
    decodeToken(token) {
        return jsonwebtoken_1.default.decode(token);
    }
    getSignature(userRole = user_enum_1.RoleEnum.USER) {
        let signatures = {
            access_signature: "",
            refresh_signature: "",
        };
        switch (userRole) {
            case user_enum_1.RoleEnum.USER:
                signatures.access_signature = config_1.JWT_USER_ACCESS_SIGNATURE;
                signatures.refresh_signature = config_1.JWT_USER_REFRESH_SIGNATURE;
                break;
            case user_enum_1.RoleEnum.ADMIN:
                signatures.access_signature = config_1.JWT_ADMIN_ACCESS_SIGNATURE;
                signatures.refresh_signature = config_1.JWT_ADMIN_REFRESH_SIGNATURE;
                break;
            default:
                break;
        }
        return signatures;
    }
    createLoginToken({ user, options, refreshExpiresIn = config_1.JWT_REFRESH_EXPIRES_IN, }) {
        const { access_signature, refresh_signature } = this.getSignature(user.role);
        const jwtid = (0, node_crypto_1.randomUUID)();
        const access_token = this.signToken({
            signature: access_signature,
            options: {
                ...options,
                expiresIn: config_1.JWT_ACCESS_EXPIRES_IN,
                subject: user.id,
                audience: [user.role],
                jwtid,
            },
        });
        const refresh_token = this.signToken({
            signature: refresh_signature,
            options: {
                ...options,
                expiresIn: refreshExpiresIn,
                subject: user.id,
                audience: [user.role],
                jwtid,
            },
        });
        return { access_token, refresh_token };
    }
    async checkToken({ token, tokenType, }) {
        const payload = this.decodeToken(token);
        if (!payload.aud.length) {
            throw new exception_1.BadRequestException("Old Token Data, Login Again");
        }
        if (!payload.sub) {
            throw new exception_1.UnAuthorizeException("Id Not Found");
        }
        const { access_signature, refresh_signature } = this.getSignature(payload.aud[0]);
        this.verifyToken({
            token,
            signature: tokenType == token_enum_1.TokenTypeEnum.ACCESS
                ? access_signature
                : refresh_signature,
        });
        const user = await this._userRepo.findById({ id: payload.sub });
        if (!user) {
            throw new exception_1.UnAuthorizeException("User Not Found");
        }
        return { user, payload };
    }
    async revokeToken(payload) {
        const timeNow = Date.now() / 1000;
        const remainingTime = Math.ceil(payload.iat + config_1.JWT_REFRESH_EXPIRES_IN - timeNow);
        if (remainingTime <= 0)
            return;
        await this._cacheService.setValue({
            key: this._cacheService.getUserRevokeTokenKey({
                userId: payload.sub,
                jti: payload.jti,
            }),
            value: payload.jti,
            options: {
                expiration: { type: "EX", value: remainingTime },
            },
        });
    }
}
exports.TokenService = TokenService;
exports.default = new TokenService();
