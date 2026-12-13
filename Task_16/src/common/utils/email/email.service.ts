import { MailComposerAttachment } from "nodemailer/lib/mail-composer";
import generateOtp from "../../otp.js";
import transporter from "./email.config.js";
import { EmailTemplate } from "./email.template";
import { EmailSubjectEnum } from "../../enums/email.enum";
import { HashToolEnum } from "../../enums/hash.enum";
import { BadRequestException } from "../../types/exception";
import cacheService, { CacheService } from "../../services/cache.service";
import { hashValue } from "../../security/hash";

export class MailService {
  constructor(private _cacheService: CacheService = cacheService) {
    this._cacheService = cacheService;
  }

  async sendMail({
    to,
    cc,
    bcc,
    subject,
    text,
    html,
    attachments,
  }: {
    to: string;
    cc?: string;
    bcc?: string;
    subject: EmailSubjectEnum;
    text?: string;
    html: string;
    attachments?: MailComposerAttachment[];
  }) {
    try {
      const info = await transporter.sendMail({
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
    } catch (err) {
      console.error("Error while sending mail:", err);
    }
  }

  async sendOTP({
    email,
    subject,
  }: {
    email: string;
    subject: EmailSubjectEnum;
  }) {
    const otp = generateOtp();
    await this.sendMail({
      to: email,
      subject,
      html: EmailTemplate[subject as EmailSubjectEnum](otp),
    });

    await this._cacheService.setValue({
      key: this._cacheService.getEmailKey(email, subject),
      value: await hashValue({ value: otp, tool: HashToolEnum.BCRYPT }),
      options: { expiration: { type: "EX", value: 180 } },
    });
    if (
      await this._cacheService.getValue(
        this._cacheService.getTrialsEmailKey(email, subject),
      )
    ) {
      await this._cacheService.incrKey({
        key: this._cacheService.getTrialsEmailKey(email, subject),
      });
    } else {
      await this._cacheService.setValue({
        key: this._cacheService.getTrialsEmailKey(email, subject),
        value: 1,
        options: { expiration: { type: "EX", value: 20 * 60 } },
      });
    }
  }

  async checkOTP(email: string, subject: EmailSubjectEnum) {
    const oldOTP_TTL = await this._cacheService.ttlKey(
      this._cacheService.getEmailKey(email, subject),
    );

    if (oldOTP_TTL > 0) {
      throw new BadRequestException(
        `Invalid Request, There's Already valid OTP ${oldOTP_TTL}s`,
      );
    }

    const isBlocked = await this._cacheService.isExists(
      this._cacheService.getBannedEmailKey(email, subject),
    );

    if (isBlocked) {
      throw new BadRequestException("Pleas Try Again Later");
    }

    const userTrials = await this._cacheService.getValue(
      this._cacheService.getTrialsEmailKey(email, subject),
    );

    if (userTrials == 2) {
      await this._cacheService.setValue({
        key: this._cacheService.getBannedEmailKey(email, subject),
        value: 0,
        options: { expiration: { type: "EX", value: 25 * 60 } },
      });
    }
  }
}

export default new MailService();
