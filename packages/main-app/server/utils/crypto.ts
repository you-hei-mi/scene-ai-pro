import bcrypt from "bcryptjs";
import { createHash, randomBytes, createCipheriv, createDecipheriv } from "node:crypto";

const SALT_ROUNDS = 10;
const AES_ALGORITHM = "aes-256-cbc";
const AES_KEY = process.env.AES_ENCRYPTION_KEY ?? "scene-ai-dev-key-32bytes!!"; // 32 bytes for AES-256
const AES_IV_LENGTH = 16;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function sha256(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

export function generateToken(length = 64): string {
  return randomBytes(length / 2).toString("hex");
}

export function encryptAES(plain: string, key: string = AES_KEY): string {
  const iv = randomBytes(AES_IV_LENGTH);
  const cipher = createCipheriv(AES_ALGORITHM, Buffer.from(key, "utf-8"), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf-8"), cipher.final()]);
  return iv.toString("hex") + ":" + encrypted.toString("hex");
}

export function decryptAES(cipherText: string, key: string = AES_KEY): string {
  const [ivHex, encryptedHex] = cipherText.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const encrypted = Buffer.from(encryptedHex, "hex");
  const decipher = createDecipheriv(AES_ALGORITHM, Buffer.from(key, "utf-8"), iv);
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted.toString("utf-8");
}
