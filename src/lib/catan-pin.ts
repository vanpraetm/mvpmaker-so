import { createHmac, timingSafeEqual } from "node:crypto";

// The 3-digit code lives only in the CATAN_PIN environment variable (set it in Vercel).
export const CATAN_COOKIE = "catan-pas";

const expected = () => {
  const pin = process.env.CATAN_PIN ?? "";
  return /^\d{3}$/.test(pin) ? pin : null;
};
const same = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export function pinOk(pin: string): boolean {
  const e = expected();
  return e !== null && same(pin, e);
}

// Pasje dat je na de juiste pincode krijgt. Verandert de pincode, dan vervalt het.
export function pas(): string {
  return createHmac("sha256", expected() ?? "").update("catan-foto").digest("hex");
}

export function pasOk(waarde: string | undefined): boolean {
  return expected() !== null && !!waarde && /^[0-9a-f]{64}$/.test(waarde) && same(waarde, pas());
}
