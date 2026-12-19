import { timingSafeEqual } from "node:crypto";

// The 4-digit code lives only in the ILONA_PIN environment variable (set it in Vercel).
export function pinOk(pin: string): boolean {
  const expected = process.env.ILONA_PIN ?? "";
  return (
    /^\d{4}$/.test(expected) &&
    pin.length === expected.length &&
    timingSafeEqual(Buffer.from(pin), Buffer.from(expected))
  );
}
