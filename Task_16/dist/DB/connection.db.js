"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const config_1 = require("../config/config");
const redis_connection_1 = require("./redis.connection");
async function DBconnection(app) {
    try {
        await mongoose_1.default.connect(config_1.DB_URI);
        await (0, redis_connection_1.connectRedis)();
        console.log("DB Connected");
        app.listen(config_1.PORT, () => {
            console.log(`server is running on port ${config_1.PORT}!`);
        });
    }
    catch (error) {
        console.log("DB Connection failed");
        console.log(error);
    }
}
exports.default = DBconnection;
