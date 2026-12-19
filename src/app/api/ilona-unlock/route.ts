import { NextResponse } from "next/server";
import { pinOk } from "@/lib/ilona-pin";

export async function POST(req: Request) {
  let pin = "";
  try {
    const body = await req.json();
    pin = typeof body?.pin === "string" ? body.pin : "";
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  return NextResponse.json({ ok: pinOk(pin) }, { headers: { "Cache-Control": "no-store" } });
}
