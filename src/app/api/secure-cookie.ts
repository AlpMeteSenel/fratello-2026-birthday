import { createHmac, timingSafeEqual } from "crypto";

const COOKIE_SECRET = process.env.PUZZLE_COOKIE_SECRET ?? "dev-deadpixel-cookie-secret-change-me";

function sign(value: string) {
  return createHmac("sha256", COOKIE_SECRET).update(value).digest("base64url");
}

export function sealCookieValue(value: string) {
  return `${value}.${sign(value)}`;
}

export function openCookieValue(sealedValue?: string) {
  if (!sealedValue) return null;

  const splitAt = sealedValue.lastIndexOf(".");
  if (splitAt < 1) return null;

  const value = sealedValue.slice(0, splitAt);
  const signature = sealedValue.slice(splitAt + 1);
  const expected = sign(value);
  const signatureBytes = Buffer.from(signature);
  const expectedBytes = Buffer.from(expected);

  if (signatureBytes.length !== expectedBytes.length) return null;
  if (!timingSafeEqual(signatureBytes, expectedBytes)) return null;

  return value;
}

export const secureCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24,
};
