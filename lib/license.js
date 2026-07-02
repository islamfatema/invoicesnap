import crypto from "crypto";

const SECRET = process.env.LICENSE_SECRET || "";

export function signLicense(sessionId) {
  if (!SECRET) throw new Error("LICENSE_SECRET is not configured");
  return crypto.createHmac("sha256", SECRET).update(sessionId).digest("hex");
}

export function verifyLicense(sessionId, token) {
  if (!SECRET || !sessionId || !token) return false;
  const expected = signLicense(sessionId);
  const a = Buffer.from(expected, "hex");
  let b;
  try {
    b = Buffer.from(token, "hex");
  } catch {
    return false;
  }
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
