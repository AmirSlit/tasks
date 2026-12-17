"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const system_enum_1 = require("../common/enums/system.enum");
const exception_1 = require("../common/types/exception");
function validation(schema) {
    return (req, res, next) => {
        const language = (req.headers["accept-language"] ||
            system_enum_1.SystemLanguageEnum.EN);
        const validateData = schema(language).safeParse({
            body: req.body,
            params: req.params,
            query: req.query,
            //   file: req.file,
            //   files: req.files,
        });
        if (!validateData.success) {
            throw new exception_1.BadRequestException("Validation failed", {
                issues: validateData.error.issues,
            });
        }
        req.validateData = validateData.data;
        next();
    };
}
exports.default = validation;
