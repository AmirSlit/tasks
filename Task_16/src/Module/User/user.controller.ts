import { Request, Response, Router } from "express";
import auth from "../../Middleware/authentication.middleware";
import authorization from "../../Middleware/authorization.middleware";
import responseFormatter from "../../Middleware/response.middleware";
import validation from "../../Middleware/validation.middleware";
import { TokenTypeEnum } from "../../common/enums/token.enum";
import { RoleEnum } from "../../common/enums/user.enum";
import userService from "./user.service";
import { logoutSchema } from "./user.validation";
import {
  acceptFriendRequestSchema,
  loginSchema,
  rejectFriendRequestSchema,
  sendFriendRequestSchema,
} from "../Authentication/auth.validation";

const userRouter = Router();

userRouter.get(
  "/get-profile",
  auth(),
  authorization([RoleEnum.USER]),
  responseFormatter(async (req: Request) => {
    return { data: { user: req.user, payload: req.payload } };
  }),
);

userRouter.post(
  "/rotate-token",
  auth(TokenTypeEnum.REFRESH),
  responseFormatter(async (req: Request, res: Response) => {
    const result = await userService.rotateToken(req.payload, req.user);
    return { res, data: result };
  }),
);

userRouter.post(
  "/send-friend-request",
  auth(),
  validation(sendFriendRequestSchema),
  responseFormatter(async (req: Request) => {
    await userService.sendFriendRequest(req.body, req.user);
  }),
);

userRouter.patch(
  "/accept-friend-request/:requestId",
  auth(),
  validation(acceptFriendRequestSchema),
  responseFormatter(async (req: Request) => {
    await userService.acceptFriendRequest(
      req.params.requestId as string,
      req.user,
    );
  }),
);

userRouter.patch(
  "/reject-friend-request/:requestId",
  auth(),
  validation(rejectFriendRequestSchema),
  responseFormatter(async (req: Request) => {
    await userService.rejectFriendRequest(
      req.params.requestId as string,
      req.user,
    );
  }),
);

// userRouter.post(
//   "/upload-profile-pic",
//   auth(),
//   handelFileMiddleware({
//     multerMiddleware: localUpload({
//       acceptedFileTypes: FileTypeEnum.image,
//       fileSize: 100,
//       folderName: "User",
//     }).single("profile-pic"),
//     folderName: "User",
//     acceptedFileTypes: FileTypeEnum.image,
//   }),
//   async (req, res) => {
//     await uploadProfilePic(req.user, req.file);
//     successResponse({ res });
//   },
// );
userRouter.post(
  "/logout",
  auth(),
  validation(logoutSchema),
  responseFormatter(async (req: Request, res: Response) => {
    const result = await userService.logout(
      req.payload,
      req.user,
      req.body.action,
    );
    return { res, data: result };
  }),
);

export default userRouter;
