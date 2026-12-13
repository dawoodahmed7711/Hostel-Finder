import crypto from "crypto";
import jwt from "jsonwebtoken";

export function createRandomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString("hex");
}

export function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function createAuthToken(payload) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not defined");
  }

  return jwt.sign(payload, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

export function verifyAuthToken(token) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not defined");
  }

  return jwt.verify(token, secret);
}

export function getAuthTokenMaxAge(token) {
  const payload = jwt.decode(token);
  if (!payload || typeof payload.exp !== "number") {
    return 0;
  }
  return Math.max(0, payload.exp - Math.floor(Date.now() / 1000));
}