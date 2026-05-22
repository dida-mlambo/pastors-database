import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

const ALGORITHM = "aes-256-gcm";

function getKey(): Buffer {
  const hex = process.env.PASSPORT_ENCRYPTION_KEY;
  if (!hex || hex.length !== 64) {
    throw new Error(
      "PASSPORT_ENCRYPTION_KEY must be a 32-byte hex string (openssl rand -hex 32)"
    );
  }
  return Buffer.from(hex, "hex");
}

export function encryptPassportNumber(plain: string): string {
  const key = getKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv.toString("base64"), tag.toString("base64"), encrypted.toString("base64")].join(":");
}

export function decryptPassportNumber(payload: string): string {
  const key = getKey();
  const [ivB64, tagB64, dataB64] = payload.split(":");
  const iv = Buffer.from(ivB64, "base64");
  const tag = Buffer.from(tagB64, "base64");
  const data = Buffer.from(dataB64, "base64");
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}

export function passportLast4(plain: string): string {
  const digits = plain.replace(/\s/g, "");
  return digits.slice(-4);
}

export function maskPassport(last4: string | null): string {
  return last4 ? `••••••${last4}` : "••••••••";
}

export function hashForAudit(plain: string): string {
  return createHash("sha256").update(plain).digest("hex").slice(0, 16);
}
