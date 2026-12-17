import z, { email } from "zod";
import validationFields from "../../common/validation.js";
import { SystemLanguageEnum } from "../../common/enums/system.enum";

const loginSchemaBody = (lang: SystemLanguageEnum) => {
  return z.object({
    email: validationFields(lang).email,
    password: validationFields(lang).password,
  });
};

export const loginSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: loginSchemaBody(lang),
  });
};

export const signupSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: loginSchemaBody(lang)
      .extend({
        username: validationFields(lang).username,
        confirmPassword: validationFields(lang).password,
        phone: validationFields(lang).phone,
        gender: validationFields(lang).gender.optional(),
        DOB: validationFields(lang).DOB.optional(),
      })
      .refine(
        (value) => {
          return value.password === value.confirmPassword;
        },
        { error: "Confirm Password doesn't match Password" },
      ),
  });
};

export const logoutSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      action: validationFields(lang).action,
    }),
  });
};

export const ConfirmEmailSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      email: validationFields(lang).email,
      otp: validationFields(lang).otp,
    }),
  });
};

export const verifyForgetPasswordOTPSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      email: validationFields(lang).email,
      otp: validationFields(lang).otp,
    }),
  });
};

export const resetPasswordSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      email: validationFields(lang).email,
      otp: validationFields(lang).otp,
      password: validationFields(lang).password,
    }),
  });
};

export const resendOTPSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      email: validationFields(lang).email,
    }),
  });
};

export const sendOtpForgetPasswordSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      email: validationFields(lang).email,
    }),
  });
};

export const sendFriendRequestSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      receiverId: validationFields(lang).id,
      note: z.string().min(3).max(200),
    }),
  });
};

export const acceptFriendRequestSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    params: z.object({
      requestId: validationFields(lang).id,
    }),
  });
};

export const rejectFriendRequestSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    params: z.object({
      requestId: validationFields(lang).id,
    }),
  });
};
