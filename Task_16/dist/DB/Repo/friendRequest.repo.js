"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendRequestRepo = void 0;
const friendRequest_model_1 = __importDefault(require("../model/friendRequest.model"));
const base_repo_1 = require("./base.repo");
class FriendRequestRepo extends base_repo_1.DbRepository {
    constructor() {
        super(friendRequest_model_1.default);
    }
}
exports.FriendRequestRepo = FriendRequestRepo;
exports.default = new FriendRequestRepo();
