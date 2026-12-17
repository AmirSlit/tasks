"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authentication_middleware_1 = __importDefault(require("../../Middleware/authentication.middleware"));
const authorization_middleware_1 = __importDefault(require("../../Middleware/authorization.middleware"));
const response_middleware_1 = __importDefault(require("../../Middleware/response.middleware"));
const validation_middleware_1 = __importDefault(require("../../Middleware/validation.middleware"));
const token_enum_1 = require("../../common/enums/token.enum");
const user_enum_1 = require("../../common/enums/user.enum");
const user_service_1 = __importDefault(require("./user.service"));
const user_validation_1 = require("./user.validation");
const auth_validation_1 = require("../Authentication/auth.validation");
const userRouter = (0, express_1.Router)();
userRouter.get("/get-profile", (0, authentication_middleware_1.default)(), (0, authorization_middleware_1.default)([user_enum_1.RoleEnum.USER]), (0, response_middleware_1.default)(async (req) => {
    return { data: { user: req.user, payload: req.payload } };
}));
userRouter.post("/rotate-token", (0, authentication_middleware_1.default)(token_enum_1.TokenTypeEnum.REFRESH), (0, response_middleware_1.default)(async (req, res) => {
    const result = await user_service_1.default.rotateToken(req.payload, req.user);
    return { res, data: result };
}));
userRouter.post("/send-friend-request", (0, authentication_middleware_1.default)(), (0, validation_middleware_1.default)(auth_validation_1.sendFriendRequestSchema), (0, response_middleware_1.default)(async (req) => {
    await user_service_1.default.sendFriendRequest(req.body, req.user);
}));
userRouter.patch("/accept-friend-request/:requestId", (0, authentication_middleware_1.default)(), (0, validation_middleware_1.default)(auth_validation_1.acceptFriendRequestSchema), (0, response_middleware_1.default)(async (req) => {
    await user_service_1.default.acceptFriendRequest(req.params.requestId, req.user);
}));
userRouter.patch("/reject-friend-request/:requestId", (0, authentication_middleware_1.default)(), (0, validation_middleware_1.default)(auth_validation_1.rejectFriendRequestSchema), (0, response_middleware_1.default)(async (req) => {
    await user_service_1.default.rejectFriendRequest(req.params.requestId, req.user);
}));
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
userRouter.post("/logout", (0, authentication_middleware_1.default)(), (0, validation_middleware_1.default)(user_validation_1.logoutSchema), (0, response_middleware_1.default)(async (req, res) => {
    const result = await user_service_1.default.logout(req.payload, req.user, req.body.action);
    return { res, data: result };
}));
exports.default = userRouter;
