"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const exception_1 = require("../common/types/exception");
function authorization(roles = []) {
    return async function (req, res, next) {
        if (!req.user || !roles.includes(req.user.role)) {
            throw new exception_1.forbiddenException("You don't have access");
        }
        next();
    };
}
exports.default = authorization;
