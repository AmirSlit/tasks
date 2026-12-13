import type { NextFunction, Request, Response } from "express";
import ApplicationException from "../common/types/error.type.js";

export function globalErrorMiddleware(
  err: ApplicationException,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  res
    .status(err.status || 500)
    .json({ errMsg: err.message, stack: err.stack, err, extra: err.cause });
}
