import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt) as (password: string, salt: Buffer, length: number, options: ScryptOptions) => Promise<Buffer>;

/** OWASP setting: 32 MiB of memory per try. Changing it makes the saved passwords unreadable. */
const COST: ScryptOptions = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

export const MIN_PASSWORD = 10;

export async function hash(password: string) {
  const salt = randomBytes(16);
  const key = await derive(password.normalize("NFKC"), salt, 32, COST);
  return `${salt.toString("base64url")}.${key.toString("base64url")}`;
}

export async function verify(password: string, stored: string) {
  const [salt, key] = stored.split(".").map((part) => Buffer.from(part, "base64url"));
  return timingSafeEqual(key, await derive(password.normalize("NFKC"), salt, key.length, COST));
}
