"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const promises_1 = require("fs/promises");
const path_1 = require("path");
const file_type_1 = require("file-type");
const crypto_1 = require("crypto");
const promises_2 = require("fs/promises");
const exception_1 = require("../types/exception");
class MulterService {
    constructor() { }
    async processFile({ file, acceptedFileTypes = [], folderName = "General", }) {
        let fileContent;
        if (file.path) {
            const filePath = file.path;
            fileContent = await (0, promises_1.readFile)((0, path_1.resolve)(filePath));
        }
        else {
            fileContent = file.buffer;
        }
        file.buffer = fileContent;
        const actualFileType = await (0, file_type_1.fileTypeFromBuffer)(fileContent);
        if (!actualFileType ||
            (acceptedFileTypes.length &&
                !acceptedFileTypes.includes(actualFileType.mime))) {
            if (file.path)
                await (0, promises_2.unlink)(file.path);
            throw new exception_1.BadRequestException("Invalid Actual File Format");
        }
        if (!file.path) {
            const dirPath = `./assets/${folderName}`;
            const finalPath = `${dirPath}/${(0, crypto_1.randomUUID)()}.${actualFileType.ext}`;
            await (0, promises_1.mkdir)(dirPath, { recursive: true });
            await (0, promises_1.writeFile)((0, path_1.resolve)(finalPath), fileContent);
            file.finalPath = finalPath;
        }
        else {
            file.finalPath = file.path;
        }
    }
    // req.files => [{},{}]
    async processFiles({ files, acceptedFileTypes, folderName, }) {
        for (const file of files) {
            await this.processFile({ file, acceptedFileTypes, folderName });
        }
    }
    // req.files => {profile-pic:[{},{}],cover-pic:[{},{}]}
    async processFields({ fields, acceptedFileTypes, folderName, }) {
        for (const key of Object.keys(fields)) {
            await this.processFiles({
                files: fields[key],
                acceptedFileTypes,
                folderName,
            });
        }
    }
}
exports.default = MulterService;
