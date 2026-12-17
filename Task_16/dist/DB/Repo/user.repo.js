"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRepository = void 0;
const user_model_1 = __importDefault(require("../model/user.model"));
const base_repo_1 = require("./base.repo");
class UserRepository extends base_repo_1.DbRepository {
    constructor() {
        super(user_model_1.default);
    }
}
exports.UserRepository = UserRepository;
exports.default = new UserRepository();
