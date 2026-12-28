import { NextResponse } from "next/server";
import { CATAN_COOKIE, pas, pinOk } from "@/lib/catan-pin";

export async function POST(req: Request) {
  let pin = "";
  try {
    const body = await req.json();
    pin = typeof body?.pin === "string" ? body.pin : "";
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const ok = pinOk(pin);
  const res = NextResponse.json({ ok }, { headers: { "Cache-Control": "no-store" } });
  if (ok)
    res.cookies.set(CATAN_COOKIE, pas(), {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/api",
      maxAge: 60 * 60 * 24 * 180,
    });
  return res;
}
