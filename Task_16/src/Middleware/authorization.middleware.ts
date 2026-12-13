import type { NextFunction, Request, Response } from "express";
import { RoleEnum } from "../common/enums/user.enum";
import { forbiddenException } from "../common/types/exception";

function authorization(roles: RoleEnum[] = []) {
  return async function (req: Request, res: Response, next: NextFunction) {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new forbiddenException("You don't have access");
    }

    next();
  };
}

export default authorization;
