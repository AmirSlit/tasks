"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_crypto_1 = require("node:crypto");
function generateOtp() {
    return (0, node_crypto_1.randomInt)(100000, 999999);
}
exports.default = generateOtp;
