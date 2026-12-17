"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.forbiddenException = exports.UnAuthorizeException = exports.ConflictException = exports.NotFoundException = exports.BadRequestException = void 0;
const error_type_js_1 = __importDefault(require("./error.type.js"));
class BadRequestException extends error_type_js_1.default {
    constructor(message = "Bad Request", cause) {
        super(message, 400, cause);
    }
}
exports.BadRequestException = BadRequestException;
class NotFoundException extends error_type_js_1.default {
    constructor(message = "Not Found", cause) {
        super(message, 404, cause);
    }
}
exports.NotFoundException = NotFoundException;
class ConflictException extends error_type_js_1.default {
    constructor(message = "Conflict", cause) {
        super(message, cause);
    }
}
exports.ConflictException = ConflictException;
class UnAuthorizeException extends error_type_js_1.default {
    constructor(message = "UnAuthorize", cause) {
        super(message, 401, cause);
    }
}
exports.UnAuthorizeException = UnAuthorizeException;
class forbiddenException extends error_type_js_1.default {
    constructor(message = "forbidden", cause) {
        super(message, 403, cause);
    }
}
exports.forbiddenException = forbiddenException;
