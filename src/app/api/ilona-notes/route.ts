import { NextResponse } from "next/server";
import { del, list, put } from "@vercel/blob";
import { pinOk } from "@/lib/ilona-pin";

// Post-its of /ilona-christophe, one JSON blob per version of a note:
// ilona-notes/<id>/<timestamp>-<suffix>.json. A new save writes a new blob and removes the older ones,
// so a read never hits a stale CDN copy.
const PREFIX = "ilona-notes/";
const ID = /^[a-z0-9]{4,40}$/;
const noStore = { "Cache-Control": "no-store" };

function authed(req: Request) {
  return pinOk(req.headers.get("x-pin") ?? "");
}

async function versions(prefix: string) {
  const out: { pathname: string; url: string; uploadedAt: Date }[] = [];
  let cursor: string | undefined;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    out.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

function clean(d: Record<string, unknown>) {
  const num = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
  return {
    app: String(d.app ?? "").slice(0, 10),
    slot: Math.max(-1, Math.min(20, Math.round(Number(d.slot ?? -1)))),
    x: num(d.x, 4000),
    y: num(d.y, 20000),
    text: String(d.text ?? "").slice(0, 2000),
    color: num(d.color, 3),
    by: String(d.by ?? "").slice(0, 30),
    t: num(d.t, 9e15),
  };
}

export async function GET(req: Request) {
  if (!authed(req)) return NextResponse.json({ ok: false }, { status: 401 });
  const all = await versions(PREFIX);
  const latest = new Map<string, (typeof all)[number]>();
  for (const b of all) {
    const id = b.pathname.slice(PREFIX.length).split("/")[0];
    const cur = latest.get(id);
    if (!cur || b.pathname > cur.pathname) latest.set(id, b);
  }
  const notes: Record<string, unknown> = {};
  await Promise.all(
    [...latest].map(async ([id, b]) => {
      try {
        const r = await fetch(b.url, { cache: "no-store" });
        if (r.ok) notes[id] = await r.json();
      } catch {}
    }),
  );
  return NextResponse.json({ ok: true, notes }, { headers: noStore });
}

export async function PUT(req: Request) {
  if (!authed(req)) return NextResponse.json({ ok: false }, { status: 401 });
  let body: { id?: string; data?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const id = String(body.id ?? "");
  if (!ID.test(id) || !body.data) return NextResponse.json({ ok: false }, { status: 400 });
  const stamp = String(Date.now()).padStart(15, "0");
  const old = await versions(PREFIX + id + "/");
  await put(`${PREFIX}${id}/${stamp}.json`, JSON.stringify(clean(body.data)), {
    access: "public",
    addRandomSuffix: true,
    contentType: "application/json",
  });
  if (old.length) await del(old.map((b) => b.url));
  return NextResponse.json({ ok: true }, { headers: noStore });
}

export async function DELETE(req: Request) {
  if (!authed(req)) return NextResponse.json({ ok: false }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!ID.test(id)) return NextResponse.json({ ok: false }, { status: 400 });
  const old = await versions(PREFIX + id + "/");
  if (old.length) await del(old.map((b) => b.url));
  return NextResponse.json({ ok: true }, { headers: noStore });
}
