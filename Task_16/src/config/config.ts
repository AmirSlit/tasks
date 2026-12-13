import dotenv from "dotenv";
import path from "path";

dotenv.config({
  path:
    process.env.NODE_ENV == "PROD"
      ? path.resolve("./.env.prod")
      : path.resolve("./.env.dev"),
});
export const NODE_ENV = process.env.NODE_ENV || "DEV";

export const PORT = Number(process.env.PORT) || 3000;

export const USER_NAME = process.env.USER_NAME || "";

export const DB_NAME = process.env.DB_NAME || "";
export const DB_URI = process.env.DB_ATLAS || "";
export const SALT_ROUND = Number(process.env.SALT_ROUND) || "";
export const ENCRYPT_KEY = process.env.ENCRYPT_KEY || "";
export const JWT_ACCESS_EXPIRES_IN = Number(process.env.JWT_ACCESS_EXPIRES_IN);
export const JWT_USER_ACCESS_SIGNATURE = process.env.JWT_USER_ACCESS_SIGNATURE!;
export const JWT_ADMIN_ACCESS_SIGNATURE =
  process.env.JWT_ADMIN_ACCESS_SIGNATURE!;
export const JWT_REFRESH_EXPIRES_IN = Number(
  process.env.JWT_REFRESH_EXPIRES_IN,
);
export const JWT_USER_REFRESH_SIGNATURE =
  process.env.JWT_USER_REFRESH_SIGNATURE!;
export const JWT_ADMIN_REFRESH_SIGNATURE = process.env
  .JWT_ADMIN_REFRESH_SIGNATURE as string;

export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID as string;

export const REDIS_URI = process.env.REDIS_URI as string;

export const EMAIL_USER = process.env.EMAIL_USER as string;
export const EMAIL_PASSWORD = process.env.EMAIL_PASSWORD as string;
