import { RedisArgument, SetOptions } from "redis";
import { EmailSubjectEnum } from "../enums/email.enum";
import { Id } from "../types/system.type";
import { client } from "../../DB/redis.connection";

export class CacheService {
  getEmailBaseKey(email: string) {
    return `User::${email}`;
  }

  getEmailKey(email: string, subject: EmailSubjectEnum) {
    return `${this.getEmailBaseKey(email)}::${subject}`;
  }

  getTrialsEmailKey(email: string, subject: EmailSubjectEnum) {
    return `${this.getEmailBaseKey(email)}::${subject}::Trials`;
  }

  getBannedEmailKey(email: string, subject: EmailSubjectEnum) {
    return `${this.getEmailBaseKey(email)}::${subject}::Banned`;
  }

  getBaseUserRevokeTokenKey(userId: Id) {
    return `User::${userId} RevokeToken::`;
  }

  getUserRevokeTokenKey({ userId, jti }: { userId: Id; jti: string }) {
    return `${this.getBaseUserRevokeTokenKey(userId)}::${jti}`;
  }

  async setValue({
    key,
    value,
    options = { expiration: { type: "EX", value: 100 } },
  }: {
    key?: string;
    value: number | RedisArgument;
    options?: SetOptions;
  }) {
    if (typeof value === "object") {
      value = JSON.stringify(value);
    }

    // TODO remove any
    if (!(options.expiration as any).type) {
      options.expiration! = { type: "EX", value: Number(value) };
    }
    return await client.set(key!, value, options);
  }

  async getValue(key: string) {
    let result: string | null = "";
    try {
      result = await client.get(key);
      return JSON.parse(result as string);
    } catch (error) {
      return result;
    }
  }

  async ttlKey(Key: string) {
    return await client.ttl(Key);
  }

  async isExists(Key: string | string[]) {
    return await client.exists(Key);
  }

  async updateValue({
    key,
    value,
    options = { expiration: { type: "EX", value: 100 } },
  }: {
    key: string;
    value: string;
    options?: SetOptions;
  }) {
    const isKeyExists = await this.isExists(key);
    if (!isKeyExists) {
      return 0;
    }
    return await this.setValue({ key, value, options });
  }

  async delKey(keys: string | string[]) {
    return await client.del(keys);
  }

  async expireKey({ key, ttl }: { key: string; ttl: number }) {
    return await client.expire(key, ttl);
  }

  async getAllKeys(prefix: string) {
    return await client.keys(`${prefix}*`);
  }

  async incrKey({ key, value = 1 }: { key: string; value?: number }) {
    return await client.incrBy(key, value);
  }
  async decrKey({ key, value = 1 }: { key: string; value?: number }) {
    return await client.decrBy(key, value);
  }
}

export default new CacheService();
