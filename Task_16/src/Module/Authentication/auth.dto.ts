import z from "zod";
import {
  ConfirmEmailSchema,
  loginSchema,
  resendOTPSchema,
  resetPasswordSchema,
  sendOtpForgetPasswordSchema,
  signupSchema,
  verifyForgetPasswordOTPSchema,
} from "./auth.validation";

export type SignupDTO = z.infer<ReturnType<typeof signupSchema>>;
export type LoginDTO = z.infer<ReturnType<typeof loginSchema>>;
export type ConfirmEmailDTO = z.infer<ReturnType<typeof ConfirmEmailSchema>>;
export type ResendOtpDTO = z.infer<ReturnType<typeof resendOTPSchema>>;
export type SendOtpForgetPasswordDTO = z.infer<
  ReturnType<typeof sendOtpForgetPasswordSchema>
>;
export type VerifyForgetPasswordOtpDTO = z.infer<
  ReturnType<typeof verifyForgetPasswordOTPSchema>
>;
export type ResetPasswordDTO = z.infer<ReturnType<typeof resetPasswordSchema>>;
