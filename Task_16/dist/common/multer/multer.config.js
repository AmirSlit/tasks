"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const multer_1 = __importDefault(require("multer"));
const localUpload = ({ acceptedFileTypes = [], fileSize = 5, folderName, }) => {
    // const storage = multer.diskStorage({
    //   destination: async (req, file, cb) => {
    //     const dist = `./assets/${folderName}`;
    //     await mkdir(resolve(dist), { recursive: true });
    //     cb(null, dist);
    //   },
    //   filename: (req, file, cb) => {
    //     cb(null, randomUUID() + file.originalname);
    //   },
    // });
    const storage = multer_1.default.memoryStorage();
    const fileFilter = async (req, file, callback) => {
        if (acceptedFileTypes.length &&
            !acceptedFileTypes.includes(file.mimetype)) {
            callback(new Error("Invalid File Format", { cause: { statusCode: 400 } }));
            return;
        }
        callback(null, true);
    };
    return (0, multer_1.default)({
        storage,
        fileFilter,
        limits: { fileSize: fileSize * 1024 * 1024 },
    });
};
exports.default = localUpload;
