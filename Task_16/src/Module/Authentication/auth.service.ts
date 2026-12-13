import { OAuth2Client } from "google-auth-library";
import { EmailSubjectEnum } from "../../common/enums/email.enum";
import { HashToolEnum } from "../../common/enums/hash.enum";
import { ProviderEnum } from "../../common/enums/user.enum";
import { encryptValue } from "../../common/security/encryption";
import { compareHash, hashValue } from "../../common/security/hash";
import cacheService, {
  CacheService,
} from "../../common/services/cache.service";
import tokenService, {
  TokenService,
} from "../../common/services/token.service";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "../../common/types/exception";
import emailEvent from "../../common/utils/email/email.event";
import mailService, {
  MailService,
} from "../../common/utils/email/email.service";
import userRepository, { UserRepository } from "../../DB/Repo/user.repo";
import {
  ConfirmEmailDTO,
  LoginDTO,
  ResetPasswordDTO,
  VerifyForgetPasswordOtpDTO,
} from "./auth.dto";
import { GOOGLE_CLIENT_ID } from "../../config/config";

class AuthService {
  private _userRepo: UserRepository;
  private _tokenService: TokenService;
  private _mailService: MailService;
  private _cacheService: CacheService;
  private _client: OAuth2Client;
  constructor() {
    this._userRepo = userRepository;
    this._tokenService = tokenService;
    this._mailService = mailService;
    this._cacheService = cacheService;
    this._client = new OAuth2Client();
  }
  signup = async (userData: any) => {
    const { email } = userData;
    const user = await this._userRepo.findOne({ filter: { email } });
    if (user) {
      throw new ConflictException("Email Already Exists");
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

    emailEvent.emit("send-otp", {
      email,
      subject: EmailSubjectEnum.CONFIRM_EMAIL,
    });

    return newUser;
  };

  login = async (userData: LoginDTO["body"]) => {
    const { email, password } = userData;
    const user = await this._userRepo.findOne({ filter: { email } });
    if (!user) {
      throw new NotFoundException("Invalid email or password");
    }

    if (!user.confirmEmail) {
      throw new BadRequestException("Confirm your email first");
    }
    const isMatch = await compareHash({
      value: password,
      hash: user.password,
      tool: HashToolEnum.BCRYPT,
    });
    if (!isMatch) {
      throw new NotFoundException("Invalid email or password");
    }

    return this._tokenService.createLoginToken({ user });
  };

  async confirmEmail(bodyData: ConfirmEmailDTO["body"]) {
    const { email, otp } = bodyData;
    const user = await this._userRepo.findOne({
      filter: { email, confirmEmail: false },
    });

    if (!user) {
      throw new NotFoundException("Invalid Account");
    }

    const hashedOtp = await this._cacheService.getValue(
      this._cacheService.getEmailKey(email, EmailSubjectEnum.CONFIRM_EMAIL),
    );

    if (!hashedOtp) {
      throw new BadRequestException("OTP Expire");
    }

    const isOTPValid = await compareHash({
      value: otp,
      hash: hashedOtp,
      tool: HashToolEnum.BCRYPT,
    });

    if (!isOTPValid) {
      throw new BadRequestException("Invalid OTP");
    }

    user.confirmEmail = true;
    await user.save();
    await this._cacheService.delKey(
      this._cacheService.getEmailKey(email, EmailSubjectEnum.CONFIRM_EMAIL),
    );
  }

  async resendOTP(email: string) {
    const user = await this._userRepo.findOne({
      filter: { email, confirmEmail: false },
    });

    if (!user) {
      return;
    }

    await this._mailService.checkOTP(email, EmailSubjectEnum.CONFIRM_EMAIL);

    emailEvent.emit("send-otp", {
      email,
      subject: EmailSubjectEnum.CONFIRM_EMAIL,
    });
  }

  async sendOtpForgetPassword(email: string) {
    const user = await this._userRepo.findOne({
      filter: { email, confirmEmail: true },
    });

    if (!user) {
      throw new NotFoundException("Invalid Account");
    }

    await this._mailService.checkOTP(email, EmailSubjectEnum.FORGET_PASSWORD);

    emailEvent.emit("send-otp", {
      email,
      subject: EmailSubjectEnum.FORGET_PASSWORD,
    });
  }

  async verifyForgetPasswordOTP(bodyData: VerifyForgetPasswordOtpDTO["body"]) {
    const { email, otp } = bodyData;
    const user = await this._userRepo.findOne({
      filter: { email, confirmEmail: true },
    });

    if (!user) {
      throw new NotFoundException("Invalid Account");
    }

    const hashedOtp = await this._cacheService.getValue(
      this._cacheService.getEmailKey(email, EmailSubjectEnum.FORGET_PASSWORD),
    );

    if (!hashedOtp) {
      throw new BadRequestException("OTP Expire");
    }

    const isOTPValid = await compareHash({
      value: otp,
      hash: hashedOtp,
      tool: HashToolEnum.BCRYPT,
    });

    if (!isOTPValid) {
      throw new BadRequestException("Invalid OTP");
    }
    return user;
  }

  async resetPassword(bodyData: ResetPasswordDTO["body"]) {
    const { email, otp, password } = bodyData;

    const user = await this.verifyForgetPasswordOTP({ email, otp });

    user.password = await hashValue({ value: password });
    user.changeCredentialTime = new Date() as any;
    await user.save();
    const userTokenKeys = await this._cacheService.getAllKeys(
      this._cacheService.getBaseUserRevokeTokenKey(user.id),
    );

    const userEmailKeys = await this._cacheService.getAllKeys(
      this._cacheService.getEmailKey(email, EmailSubjectEnum.FORGET_PASSWORD),
    );

    await this._cacheService.delKey([...userTokenKeys, ...userEmailKeys]);
  }

  private async _verify(token: string) {
    const ticket = await this._client.verifyIdToken({
      idToken: token,
      audience: GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload) {
      throw new BadRequestException("Invalid Google token");
    }

    return payload;
  }
  async signupOrLoginWithGoogle(idToken: string) {
    const result = await this._verify(idToken);
    if (!result.email_verified) {
      throw new BadRequestException("Please verify your email first");
    }
    const userData = await this._userRepo.findOne({
      filter: { email: result.email! },
    });

    if (userData) {
      if (userData.provider === ProviderEnum.SYSTEM) {
        throw new BadRequestException(
          "You can't login with google, you need to login with password",
        );
      }
      if (userData.provider === ProviderEnum.GOOGLE) {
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
        provider: ProviderEnum.GOOGLE,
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

export default new AuthService();
