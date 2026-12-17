"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const otp_js_1 = __importDefault(require("../../otp.js"));
const email_config_js_1 = __importDefault(require("./email.config.js"));
const email_template_1 = require("./email.template");
const hash_enum_1 = require("../../enums/hash.enum");
const exception_1 = require("../../types/exception");
const cache_service_1 = __importDefault(require("../../services/cache.service"));
const hash_1 = require("../../security/hash");
class MailService {
    _cacheService;
    constructor(_cacheService = cache_service_1.default) {
        this._cacheService = _cacheService;
        this._cacheService = cache_service_1.default;
    }
    async sendMail({ to, cc, bcc, subject, text, html, attachments, }) {
        try {
            const info = await email_config_js_1.default.sendMail({
                from: "amirslit98@gmail.com",
                to,
                cc,
                bcc,
                subject,
                text,
                html,
                attachments,
            });
            console.log("Message sent: %s", info.messageId);
        }
        catch (err) {
            console.error("Error while sending mail:", err);
        }
    }
    async sendOTP({ email, subject, }) {
        const otp = (0, otp_js_1.default)();
        await this.sendMail({
            to: email,
            subject,
            html: email_template_1.EmailTemplate[subject](otp),
        });
        await this._cacheService.setValue({
            key: this._cacheService.getEmailKey(email, subject),
            value: await (0, hash_1.hashValue)({ value: otp, tool: hash_enum_1.HashToolEnum.BCRYPT }),
            options: { expiration: { type: "EX", value: 180 } },
        });
        if (await this._cacheService.getValue(this._cacheService.getTrialsEmailKey(email, subject))) {
            await this._cacheService.incrKey({
                key: this._cacheService.getTrialsEmailKey(email, subject),
            });
        }
        else {
            await this._cacheService.setValue({
                key: this._cacheService.getTrialsEmailKey(email, subject),
                value: 1,
                options: { expiration: { type: "EX", value: 20 * 60 } },
            });
        }
    }
    async checkOTP(email, subject) {
        const oldOTP_TTL = await this._cacheService.ttlKey(this._cacheService.getEmailKey(email, subject));
        if (oldOTP_TTL > 0) {
            throw new exception_1.BadRequestException(`Invalid Request, There's Already valid OTP ${oldOTP_TTL}s`);
        }
        const isBlocked = await this._cacheService.isExists(this._cacheService.getBannedEmailKey(email, subject));
        if (isBlocked) {
            throw new exception_1.BadRequestException("Pleas Try Again Later");
        }
        const userTrials = await this._cacheService.getValue(this._cacheService.getTrialsEmailKey(email, subject));
        if (userTrials == 2) {
            await this._cacheService.setValue({
                key: this._cacheService.getBannedEmailKey(email, subject),
                value: 0,
                options: { expiration: { type: "EX", value: 25 * 60 } },
            });
        }
    }
}
exports.MailService = MailService;
exports.default = new MailService();
