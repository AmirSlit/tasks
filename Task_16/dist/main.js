"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const connection_db_1 = __importDefault(require("./DB/connection.db"));
const error_middleware_js_1 = require("./Middleware/error.middleware.js");
const notFound_middleware_1 = __importDefault(require("./Middleware/notFound.middleware"));
const auth_controller_1 = __importDefault(require("./Module/Authentication/auth.controller"));
const user_controller_1 = __importDefault(require("./Module/User/user.controller"));
async function bootstrap() {
    const app = (0, express_1.default)();
    app.use(
    // cors({
    //   origin: function (requestOrigin, cb) {
    //     if (!requestOrigin) {
    //       cb(
    //         new Error("You can't use testing tools", {
    //           cause: { status: 400 },
    //         }),
    //       );
    //       return;
    //     }
    //     cb(null, ["http://localhost:3200", "http://localhost:4200"]);
    //   },
    // }),
    express_1.default.json());
    await (0, connection_db_1.default)(app);
    app.use("/auth", auth_controller_1.default);
    app.use("/user", user_controller_1.default);
    app.use("{/*dummy}", notFound_middleware_1.default);
    app.use(error_middleware_js_1.globalErrorMiddleware);
}
bootstrap();
