"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalErrorMiddleware = globalErrorMiddleware;
function globalErrorMiddleware(err, req, res, next) {
    res
        .status(err.status || 500)
        .json({ errMsg: err.message, stack: err.stack, err, extra: err.cause });
}
