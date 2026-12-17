"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const exception_1 = require("../common/types/exception");
function notFoundMiddleware(req, res, next) {
    throw new exception_1.NotFoundException(`INVALID URL ${req.url} OR METHOD ${req.method}`);
}
exports.default = notFoundMiddleware;
