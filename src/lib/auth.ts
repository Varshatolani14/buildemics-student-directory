import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { User } from "./types";

const developmentSecret = "buildemics-local-development-secret";

function getSecret() {
  const databaseSecret = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL || process.env.POSTGRES_URL;
  const secret = process.env.AUTH_SECRET || (
    process.env.NODE_ENV === "production" && databaseSecret
      ? crypto.createHmac("sha256", databaseSecret).update("buildemics-session-signing-v1").digest("hex")
      : process.env.NODE_ENV === "production" ? "" : developmentSecret
  );
  if (secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to at least 32 characters.");
  }
  return secret;
}

export function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, encoded: string) {
  const [scheme, salt, stored] = encoded.split(":");
  if (scheme !== "scrypt" || !salt || !stored) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(derived, Buffer.from(stored, "hex"));
}

export function signSession(userId: string) {
  const payload = Buffer.from(JSON.stringify({ userId, exp: Date.now() + 7 * 864e5 })).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySession(token: string) {
  try {
    const [payload, sig] = token.split(".");
    if (!payload || !sig) return null;
    const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
    const providedBytes = Buffer.from(sig);
    const expectedBytes = Buffer.from(expected);
    if (providedBytes.length !== expectedBytes.length || !crypto.timingSafeEqual(providedBytes, expectedBytes)) return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof data.userId === "string" && data.exp > Date.now() ? data.userId : null;
  } catch {
    return null;
  }
}

export async function getSessionUser(users: User[]) {
  const token = (await cookies()).get("buildemics_session")?.value;
  if (!token) return null;
  const id = verifySession(token);
  return id ? users.find((user) => user.id === id) || null : null;
}
