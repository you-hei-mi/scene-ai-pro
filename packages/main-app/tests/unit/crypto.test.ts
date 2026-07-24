import { describe, it, expect } from "vitest";
import {
  hashPassword,
  verifyPassword,
  sha256,
  generateToken,
  encryptAES,
  decryptAES,
} from "../server/utils/crypto";

describe("crypto utilities", () => {
  describe("hashPassword / verifyPassword", () => {
    it("should hash a plain password", async () => {
      const hash = await hashPassword("test-password");
      expect(hash).not.toBe("test-password");
      expect(hash.length).toBeGreaterThan(20);
    });

    it("should verify a correct password", async () => {
      const hash = await hashPassword("correct-horse");
      const result = await verifyPassword("correct-horse", hash);
      expect(result).toBe(true);
    });

    it("should reject an incorrect password", async () => {
      const hash = await hashPassword("correct-horse");
      const result = await verifyPassword("wrong-horse", hash);
      expect(result).toBe(false);
    });

    it("should produce different hashes for the same input", async () => {
      const h1 = await hashPassword("same");
      const h2 = await hashPassword("same");
      expect(h1).not.toBe(h2);
    });
  });

  describe("sha256", () => {
    it("should produce stable hashes", () => {
      const h1 = sha256("hello");
      const h2 = sha256("hello");
      expect(h1).toBe(h2);
      expect(h1.length).toBe(64);
    });

    it("should produce different hashes for different inputs", () => {
      const h1 = sha256("hello");
      const h2 = sha256("world");
      expect(h1).not.toBe(h2);
    });
  });

  describe("generateToken", () => {
    it("should return hex string of expected length", () => {
      const token = generateToken(64);
      expect(token.length).toBe(64);
      expect(/^[a-f0-9]+$/i.test(token)).toBe(true);
    });

    it("should return unique tokens", () => {
      const t1 = generateToken(32);
      const t2 = generateToken(32);
      expect(t1).not.toBe(t2);
    });
  });

  describe("encryptAES / decryptAES", () => {
    it("should encrypt and decrypt successfully", () => {
      const plain = "secret-message-123";
      const encrypted = encryptAES(plain);
      expect(encrypted).toContain(":");
      const decrypted = decryptAES(encrypted);
      expect(decrypted).toBe(plain);
    });

    it("should produce different ciphertexts for same plaintext", () => {
      const c1 = encryptAES("hello");
      const c2 = encryptAES("hello");
      expect(c1).not.toBe(c2);
    });

    it("should handle empty string", () => {
      const encrypted = encryptAES("");
      const decrypted = decryptAES(encrypted);
      expect(decrypted).toBe("");
    });

    it("should handle special characters", () => {
      const plain = "中文テスト!@#$%";
      const encrypted = encryptAES(plain);
      const decrypted = decryptAES(encrypted);
      expect(decrypted).toBe(plain);
    });
  });
});
