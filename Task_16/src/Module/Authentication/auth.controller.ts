import { Request, Router } from "express";
import authService from "./auth.service";
import responseFormatter from "../../Middleware/response.middleware";
import validation from "../../Middleware/validation.middleware";
import {
  ConfirmEmailSchema,
  loginSchema,
  resendOTPSchema,
  sendOtpForgetPasswordSchema,
  signupSchema,
  verifyForgetPasswordOTPSchema,
} from "./auth.validation";

const authRouter: Router = Router();

authRouter.post(
  "/signup",
  validation(signupSchema),
  responseFormatter(async (req: Request) => {
    const result = await authService.signup(req.validateData.body);
    return { status: 201, message: "Created", data: result };
  }),
);

authRouter.post(
  "/login",
  validation(loginSchema),
  responseFormatter(async (req: Request) => {
    const result = await authService.login(req.body);
    return { data: result };
  }),
);

authRouter.patch(
  "/confirm-email",
  validation(ConfirmEmailSchema),
  responseFormatter(async (req: Request) => {
    const result = await authService.confirmEmail(req.validateData.body);
    return { data: result };
  }),
);

authRouter.post(
  "/verify-forget-password-otp",
  validation(verifyForgetPasswordOTPSchema),
  responseFormatter(async (req: Request) => {
    const result = await authService.verifyForgetPasswordOTP(
      req.validateData.body,
    );
    return { data: result };
  }),
);

authRouter.patch(
  "/reset-password",
  validation(verifyForgetPasswordOTPSchema),
  responseFormatter(async (req: Request) => {
    const result = await authService.resetPassword(req.body);
    return { data: result };
  }),
);

authRouter.post(
  "/send-otp-forget-password",
  validation(sendOtpForgetPasswordSchema),
  responseFormatter(async (req: Request) => {
    const result = await authService.sendOtpForgetPassword(
      req.validateData.body.email,
    );
    return { data: result };
  }),
);

authRouter.post(
  "/resend-OTP",
  validation(resendOTPSchema),
  responseFormatter(async (req: Request) => {
    const result = await authService.resendOTP(req.validateData.body.email);
    return { data: result };
  }),
);

authRouter.post(
  "/login-with-gmail",
  responseFormatter(async (req: Request) => {
    const { tokens, statusCode } = await authService.signupOrLoginWithGoogle(
      req.body.idToken,
    );
    return { status: statusCode, data: tokens };
  }),
);

export default authRouter;
