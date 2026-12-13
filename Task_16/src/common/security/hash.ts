import * as bcrypt from "bcrypt";
import * as argon from "argon2";
import { HashToolEnum } from "../enums/hash.enum.js";
import { SALT_ROUND } from "../../config/config";
export async function hashValue({
  value,
  saltRound = Number(SALT_ROUND),
  tool = HashToolEnum.BCRYPT,
}: {
  value: string | number;
  saltRound?: number;
  tool?: HashToolEnum;
}): Promise<string> {
  let hashedValue;

  if (typeof value !== "string") {
    value = String(value);
  }
  switch (tool) {
    case HashToolEnum.BCRYPT:
      hashedValue = await bcrypt.hash(value, saltRound);
      break;
    case HashToolEnum.ARGON:
      hashedValue = await argon.hash(value);
      break;
    default:
      break;
  }

  return hashedValue as string;
}

export async function compareHash({
  value,
  hash,
  tool = HashToolEnum.BCRYPT,
}: {
  value: string;
  hash: string;
  tool?: HashToolEnum;
}) {
  let compareResult;
  switch (tool) {
    case HashToolEnum.BCRYPT:
      compareResult = await bcrypt.compare(value, hash);
      break;
    case HashToolEnum.ARGON:
      compareResult = await argon.verify(hash, value);
      break;
    default:
      break;
  }

  return compareResult;
}
