import express from "express";
import DBconnection from "./DB/connection.db";
import { globalErrorMiddleware } from "./Middleware/error.middleware.js";
import notFoundMiddleware from "./Middleware/notFound.middleware";
import authRouter from "./Module/Authentication/auth.controller";
import userRouter from "./Module/User/user.controller";

async function bootstrap() {
  const app = express();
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
    express.json(),
  );
  await DBconnection(app);

  app.use("/auth", authRouter);
  app.use("/user", userRouter);

  app.use("{/*dummy}", notFoundMiddleware);
  app.use(globalErrorMiddleware);
}
bootstrap();
