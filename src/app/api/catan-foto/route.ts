import Anthropic from "@anthropic-ai/sdk";
import { getVercelOidcToken } from "@vercel/oidc";
import { NextRequest, NextResponse } from "next/server";
import { CATAN_COOKIE, pasOk } from "@/lib/catan-pin";

// Leest een foto van een Catanbord. Loopt via Vercel AI Gateway: op Vercel meldt de functie zich aan
// met het OIDC-token van het project, lokaal met AI_GATEWAY_API_KEY of VERCEL_OIDC_TOKEN.
export const maxDuration = 180;

const MAX_FOTO = 4_000_000; // base64-tekens; Vercel aanvaardt 4,5 MB per verzoek
const PER_UUR = 30;
let recent: number[] = []; // per serverinstantie, een rem tegen herhaald uploaden

const geheel = { type: "integer" };
const lijst = (properties: Record<string, unknown>) => ({
  type: "array",
  items: { type: "object", additionalProperties: false, properties, required: Object.keys(properties) },
});
const grondstoffen = ["hout", "steen", "wol", "graan", "erts"];
const schema = {
  type: "object",
  additionalProperties: false,
  properties: {
    bord: { type: "boolean" },
    tegels: lijst({ soort: { type: "string", enum: [...grondstoffen, "woestijn", "onbekend"] }, nummer: geheel }),
    havens: lijst({ tegel: geheel, soort: { type: "string", enum: [...grondstoffen, "3:1", "onbekend"] } }),
    dorpen: lijst({ tegel: geheel, hoek: geheel, kleur: { type: "string" } }),
  },
  required: ["bord", "tegels", "havens", "dorpen"],
};

const opdracht = `Dit is een foto van een bord van het basisspel Catan. Lees het bord af.

Het bord heeft 19 zeshoekige tegels in rijen van 3, 4, 5, 4 en 3. Elke tegel heeft een punt naar boven. Staat de foto schuin of gedraaid, kies dan de kleinste draaiing waarbij de rijen horizontaal liggen, en gebruik die voor het hele antwoord.
Nummer de tegels van 0 tot 18, van links naar rechts en van boven naar onder: rij 1 is 0-2, rij 2 is 3-6, rij 3 is 7-11, rij 4 is 12-15, rij 5 is 16-18.

tegels: precies 19, in die volgorde.
- soort: hout is donkergroen bos, steen is roodbruine klei of heuvels, wol is lichtgroene weide met schapen, graan is geel veld, erts is grijze bergen, woestijn is zandkleurig zonder nummer.
- nummer: het cijfer op de ronde fiche, 0 als er geen ligt. 6 en 8 zijn rood. De stippen onder het cijfer helpen bij twijfel: 2 en 12 hebben 1 stip, 3 en 11 twee, 4 en 10 drie, 5 en 9 vier, 6 en 8 vijf. Zo onderscheid je ook een 6 van een 9 die ondersteboven ligt.
- Is een tegel bedekt of onleesbaar, geef dan soort "onbekend" of nummer 0. Gok niet.
Ter controle: een volledig bord heeft 4 hout, 3 steen, 4 wol, 4 graan, 3 erts en 1 woestijn. De nummers 2 en 12 komen één keer voor, 3 tot 11 zonder 7 elk twee keer. Klopt je telling niet, kijk dan opnieuw, maar geef wat je ziet.

havens: de havens in de zeerand die je kan lezen. tegel is het nummer van de landtegel waar de haven aan grenst. soort is "3:1" of de grondstof van een 2:1-haven.

dorpen: elk dorp (klein huisje) op het bord. tegel is een tegel waar het aan grenst, hoek is de hoek van die tegel: 0 is boven, dan met de klok mee 1 rechtsboven, 2 rechtsonder, 3 onder, 4 linksonder, 5 linksboven. kleur is de kleur van het huisje. Straten zijn staafjes en tellen niet mee. Stukken naast het bord ook niet.

bord: false als er geen Catanbord met 19 tegels te zien is. Laat de lijsten dan leeg.`;

const fout = (code: string, status: number) =>
  NextResponse.json({ fout: code }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: NextRequest) {
  if (!pasOk(req.cookies.get(CATAN_COOKIE)?.value)) return fout("pincode", 401);

  let foto = "";
  try {
    const body = await req.json();
    foto = typeof body?.foto === "string" ? body.foto : "";
  } catch {
    return fout("foto", 400);
  }
  // Een jpeg in base64 begint altijd met /9j/
  if (!foto.startsWith("/9j/") || foto.length > MAX_FOTO || !/^[A-Za-z0-9+/]+=*$/.test(foto)) return fout("foto", 400);

  const nu = Date.now();
  recent = recent.filter((t) => nu - t < 3_600_000);
  if (recent.length >= PER_UUR) return fout("druk", 429);
  recent.push(nu);

  try {
    const client = new Anthropic({
      apiKey: process.env.AI_GATEWAY_API_KEY || (await getVercelOidcToken()),
      baseURL: process.env.AI_GATEWAY_BASE_URL || "https://ai-gateway.vercel.sh",
      timeout: 80_000,
      maxRetries: 1,
    });
    const antwoord = await client.messages.create({
      model: "anthropic/claude-opus-5.6",
      max_tokens: 16000,
      output_config: { effort: "medium", format: { type: "json_schema", schema } },
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: "image/jpeg", data: foto } },
            { type: "text", text: opdracht },
          ],
        },
      ],
    });
    const tekst = antwoord.content.find((b) => b.type === "text");
    if (antwoord.stop_reason !== "end_turn" || !tekst) return fout("lezen", 502);
    return NextResponse.json(JSON.parse(tekst.text), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof Anthropic.APIError) {
      console.error("catan-foto", e.status, e.message);
      if (e.status === 402 || e.status === 403) return fout("tegoed", 503);
      if (e.status === 429) return fout("druk", 429);
      return fout("lezen", 502);
    }
    console.error("catan-foto", e instanceof Error ? e.message : e);
    return fout("lezen", 502);
  }
}
