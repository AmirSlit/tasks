"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const google_auth_library_1 = require("google-auth-library");
const email_enum_1 = require("../../common/enums/email.enum");
const hash_enum_1 = require("../../common/enums/hash.enum");
const user_enum_1 = require("../../common/enums/user.enum");
const hash_1 = require("../../common/security/hash");
const cache_service_1 = __importDefault(require("../../common/services/cache.service"));
const token_service_1 = __importDefault(require("../../common/services/token.service"));
const exception_1 = require("../../common/types/exception");
const email_event_1 = __importDefault(require("../../common/utils/email/email.event"));
const email_service_1 = __importDefault(require("../../common/utils/email/email.service"));
const user_repo_1 = __importDefault(require("../../DB/Repo/user.repo"));
const config_1 = require("../../config/config");
class AuthService {
    _userRepo;
    _tokenService;
    _mailService;
    _cacheService;
    _client;
    constructor() {
        this._userRepo = user_repo_1.default;
        this._tokenService = token_service_1.default;
        this._mailService = email_service_1.default;
        this._cacheService = cache_service_1.default;
        this._client = new google_auth_library_1.OAuth2Client();
    }
    signup = async (userData) => {
        const { email } = userData;
        const user = await this._userRepo.findOne({ filter: { email } });
        if (user) {
            throw new exception_1.ConflictException("Email Already Exists");
        }
        // userData.password = await hashValue({
        //   value: userData.password,
        //   tool: HashToolEnum.BCRYPT,
        // });
        // userData.phone = encryptValue({
        //   value: userData.phone,
        // });
        const newUser = await this._userRepo.createOne({
            doc: userData,
        });
        email_event_1.default.emit("send-otp", {
            email,
            subject: email_enum_1.EmailSubjectEnum.CONFIRM_EMAIL,
        });
        return newUser;
    };
    login = async (userData) => {
        const { email, password } = userData;
        const user = await this._userRepo.findOne({ filter: { email } });
        if (!user) {
            throw new exception_1.NotFoundException("Invalid email or password");
        }
        if (!user.confirmEmail) {
            throw new exception_1.BadRequestException("Confirm your email first");
        }
        const isMatch = await (0, hash_1.compareHash)({
            value: password,
            hash: user.password,
            tool: hash_enum_1.HashToolEnum.BCRYPT,
        });
        if (!isMatch) {
            throw new exception_1.NotFoundException("Invalid email or password");
        }
        return this._tokenService.createLoginToken({ user });
    };
    async confirmEmail(bodyData) {
        const { email, otp } = bodyData;
        const user = await this._userRepo.findOne({
            filter: { email, confirmEmail: false },
        });
        if (!user) {
            throw new exception_1.NotFoundException("Invalid Account");
        }
        const hashedOtp = await this._cacheService.getValue(this._cacheService.getEmailKey(email, email_enum_1.EmailSubjectEnum.CONFIRM_EMAIL));
        if (!hashedOtp) {
            throw new exception_1.BadRequestException("OTP Expire");
        }
        const isOTPValid = await (0, hash_1.compareHash)({
            value: otp,
            hash: hashedOtp,
            tool: hash_enum_1.HashToolEnum.BCRYPT,
        });
        if (!isOTPValid) {
            throw new exception_1.BadRequestException("Invalid OTP");
        }
        user.confirmEmail = true;
        await user.save();
        await this._cacheService.delKey(this._cacheService.getEmailKey(email, email_enum_1.EmailSubjectEnum.CONFIRM_EMAIL));
    }
    async resendOTP(email) {
        const user = await this._userRepo.findOne({
            filter: { email, confirmEmail: false },
        });
        if (!user) {
            return;
        }
        await this._mailService.checkOTP(email, email_enum_1.EmailSubjectEnum.CONFIRM_EMAIL);
        email_event_1.default.emit("send-otp", {
            email,
            subject: email_enum_1.EmailSubjectEnum.CONFIRM_EMAIL,
        });
    }
    async sendOtpForgetPassword(email) {
        const user = await this._userRepo.findOne({
            filter: { email, confirmEmail: true },
        });
        if (!user) {
            throw new exception_1.NotFoundException("Invalid Account");
        }
        await this._mailService.checkOTP(email, email_enum_1.EmailSubjectEnum.FORGET_PASSWORD);
        email_event_1.default.emit("send-otp", {
            email,
            subject: email_enum_1.EmailSubjectEnum.FORGET_PASSWORD,
        });
    }
    async verifyForgetPasswordOTP(bodyData) {
        const { email, otp } = bodyData;
        const user = await this._userRepo.findOne({
            filter: { email, confirmEmail: true },
        });
        if (!user) {
            throw new exception_1.NotFoundException("Invalid Account");
        }
        const hashedOtp = await this._cacheService.getValue(this._cacheService.getEmailKey(email, email_enum_1.EmailSubjectEnum.FORGET_PASSWORD));
        if (!hashedOtp) {
            throw new exception_1.BadRequestException("OTP Expire");
        }
        const isOTPValid = await (0, hash_1.compareHash)({
            value: otp,
            hash: hashedOtp,
            tool: hash_enum_1.HashToolEnum.BCRYPT,
        });
        if (!isOTPValid) {
            throw new exception_1.BadRequestException("Invalid OTP");
        }
        return user;
    }
    async resetPassword(bodyData) {
        const { email, otp, password } = bodyData;
        const user = await this.verifyForgetPasswordOTP({ email, otp });
        user.password = await (0, hash_1.hashValue)({ value: password });
        user.changeCredentialTime = new Date();
        await user.save();
        const userTokenKeys = await this._cacheService.getAllKeys(this._cacheService.getBaseUserRevokeTokenKey(user.id));
        const userEmailKeys = await this._cacheService.getAllKeys(this._cacheService.getEmailKey(email, email_enum_1.EmailSubjectEnum.FORGET_PASSWORD));
        await this._cacheService.delKey([...userTokenKeys, ...userEmailKeys]);
    }
    async _verify(token) {
        const ticket = await this._client.verifyIdToken({
            idToken: token,
            audience: config_1.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        if (!payload) {
            throw new exception_1.BadRequestException("Invalid Google token");
        }
        return payload;
    }
    async signupOrLoginWithGoogle(idToken) {
        const result = await this._verify(idToken);
        if (!result.email_verified) {
            throw new exception_1.BadRequestException("Please verify your email first");
        }
        const userData = await this._userRepo.findOne({
            filter: { email: result.email },
        });
        if (userData) {
            if (userData.provider === user_enum_1.ProviderEnum.SYSTEM) {
                throw new exception_1.BadRequestException("You can't login with google, you need to login with password");
            }
            if (userData.provider === user_enum_1.ProviderEnum.GOOGLE) {
                return {
                    statusCode: 200,
                    tokens: this._tokenService.createLoginToken({ user: userData }),
                };
            }
        }
        const newUser = await this._userRepo.createOne({
            doc: {
                username: result.given_name,
                email: result.email,
                provider: user_enum_1.ProviderEnum.GOOGLE,
                confirmEmail: true,
                profilePicPath: result.picture,
            },
        });
        return {
            statusCode: 201,
            tokens: this._tokenService.createLoginToken({ user: newUser }),
        };
    }
}
exports.default = new AuthService();
