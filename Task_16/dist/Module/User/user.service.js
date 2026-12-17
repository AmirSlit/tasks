"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const token_service_1 = __importDefault(require("../../common/services/token.service"));
const user_repo_1 = __importDefault(require("../../DB/Repo/user.repo"));
const config_1 = require("../../config/config");
const exception_1 = require("../../common/types/exception");
const system_enum_1 = require("../../common/enums/system.enum");
const cache_service_1 = __importDefault(require("../../common/services/cache.service"));
const friendRequest_repo_1 = __importDefault(require("../../DB/Repo/friendRequest.repo"));
const friendRequest_enum_1 = require("../../common/enums/friendRequest.enum");
class UserService {
    _tokenService;
    _userRepo;
    _friendRequestRepo;
    _cacheService;
    constructor() {
        this._tokenService = token_service_1.default;
        this._userRepo = user_repo_1.default;
        this._friendRequestRepo = friendRequest_repo_1.default;
        this._cacheService = cache_service_1.default;
    }
    async rotateToken(payload, user) {
        const tokenExpireDate = payload.iat + config_1.JWT_ACCESS_EXPIRES_IN;
        const currentDate = Date.now() / 1000;
        if (tokenExpireDate > currentDate) {
            throw new exception_1.BadRequestException("Old Token Still Valid");
        }
        const tokens = this._tokenService.createLoginToken({
            user,
            refreshExpiresIn: config_1.JWT_REFRESH_EXPIRES_IN - (Math.ceil(Date.now() / 1000) - payload.iat),
        });
        await this._tokenService.revokeToken(payload);
        return tokens;
    }
    async logout(payload, user, action) {
        switch (action) {
            case system_enum_1.LogoutActionEnum.ONE:
                await this._tokenService.revokeToken(payload);
                break;
            case system_enum_1.LogoutActionEnum.ALL:
                user.changeCredentialTime = new Date();
                await user.save();
                const userTokenKeys = await this._cacheService.getAllKeys(this._cacheService.getBaseUserRevokeTokenKey(payload.sub));
                if (userTokenKeys.length)
                    await this._cacheService.delKey(userTokenKeys);
                break;
            default:
                throw new exception_1.BadRequestException(`Invalid logout action: ${action}`);
        }
    }
    async uploadProfilePic(user, file) {
        user.profilePicPath = file.finalPath;
        await user.save();
    }
    async sendFriendRequest(bodyData, user) {
        const { receiverId } = bodyData;
        if (user.id == receiverId) {
            throw new exception_1.BadRequestException("You can't send request yourself");
        }
        const isReceiverExists = await this._userRepo.findById({ id: receiverId });
        if (!isReceiverExists) {
            throw new exception_1.NotFoundException("Invalid Receiver ID");
        }
        const isRequestExists = await this._friendRequestRepo.findOne({
            filter: {
                senderId: user.id,
                receiverId,
                status: { $ne: friendRequest_enum_1.FriendRequestEnum.REJECTED },
            },
        });
        if (isRequestExists) {
            throw new exception_1.BadRequestException("There's Already Exists Request");
        }
        await this._friendRequestRepo.create({
            docs: { senderId: user.id, receiverId, note: bodyData.note },
        });
    }
    async acceptFriendRequest(requestId, user) {
        const isRequestExists = await this._friendRequestRepo.findOne({
            filter: {
                _id: requestId,
                receiverId: user.id,
                status: friendRequest_enum_1.FriendRequestEnum.PENDING,
            },
        });
        if (!isRequestExists) {
            throw new exception_1.NotFoundException("Request not Exists");
        }
        isRequestExists.status = friendRequest_enum_1.FriendRequestEnum.ACCEPTED;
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
    async rejectFriendRequest(requestId, user) {
        const isRequestExists = await this._friendRequestRepo.findOne({
            filter: {
                _id: requestId,
                receiverId: user.id,
                status: friendRequest_enum_1.FriendRequestEnum.PENDING,
            },
        });
        if (!isRequestExists) {
            throw new exception_1.NotFoundException("Request not Exists");
        }
        isRequestExists.status = friendRequest_enum_1.FriendRequestEnum.REJECTED;
        await isRequestExists.save();
    }
}
exports.UserService = UserService;
exports.default = new UserService();
