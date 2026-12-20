import { get, list } from "@vercel/blob";
import { pinOk } from "@/lib/ilona-pin";

// Photos of /ilona-christophe live in Blob under ilona-foto/, never in this public repo.
// The page fetches them with the pin in a header and shows them as object URLs.
const NAMES = new Set(["ring-zee", "samen", "schoenen", "tafel", "koppel"]);

export async function GET(req: Request) {
  if (!pinOk(req.headers.get("x-pin") ?? "")) return new Response(null, { status: 401 });
  const name = new URL(req.url).searchParams.get("n") ?? "";
  if (!NAMES.has(name)) return new Response(null, { status: 404 });
  const { blobs } = await list({ prefix: `ilona-foto/${name}` });
  const b = blobs[0];
  if (!b) return new Response(null, { status: 404 });
  const r = await get(b.url, { access: b.url.includes(".private.") ? "private" : "public" });
  if (!r?.stream) return new Response(null, { status: 404 });
  return new Response(r.stream, {
    headers: { "Content-Type": "image/webp", "Cache-Control": "private, no-store" },
  });
}
