"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.s3Service = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
class s3Service {
    _client;
    constructor() {
        this._client = new client_s3_1.S3Client();
    }
}
exports.s3Service = s3Service;
