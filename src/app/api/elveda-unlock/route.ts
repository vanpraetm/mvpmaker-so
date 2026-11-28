import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

// The 4-digit code lives only in the ELVEDA_PIN environment variable (set it in Vercel).
export async function POST(req: Request) {
  const expected = process.env.ELVEDA_PIN ?? "";
  let pin = "";
  try {
    const body = await req.json();
    pin = typeof body?.pin === "string" ? body.pin : "";
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const ok =
    /^\d{4}$/.test(expected) &&
    pin.length === expected.length &&
    timingSafeEqual(Buffer.from(pin), Buffer.from(expected));
  return NextResponse.json({ ok }, { headers: { "Cache-Control": "no-store" } });
}
