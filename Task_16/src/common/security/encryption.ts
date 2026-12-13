import CryptoJS from "crypto-js";
import { ENCRYPT_KEY } from "../../config/config.js";

export function encryptValue({
  value,
  key = ENCRYPT_KEY,
}: {
  value: string;
  key?: string;
}) {
  return CryptoJS.AES.encrypt(value, key).toString();
}

export function decryptValue({
  cipherValue,
  key = ENCRYPT_KEY,
}: {
  cipherValue: string;
  key?: string;
}) {
  const bytesPhone = CryptoJS.AES.decrypt(cipherValue, key);
  return bytesPhone.toString(CryptoJS.enc.Utf8);
}
