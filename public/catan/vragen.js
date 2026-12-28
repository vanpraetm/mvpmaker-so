/* eslint-disable @typescript-eslint/no-require-imports */
// Oefenvragen, gegenereerd met het rekenmodel uit model.js. Werkt in de browser en in node (voor tests).
(function (root) {
  const C = typeof module !== 'undefined' ? require('./model.js') : root.Catan;
  const { verts, edges, PIPS, RES } = C, R = Math.random;
  const pick = a => a[R() * a.length | 0], mix = a => C.shuffle(a, R);
  const occOf = S => { const o = Array(54).fill(-1); S.forEach((s, p) => s.forEach(v => o[v] = p)); return o; };
  const stip = (b, v) => verts[v].h.reduce((a, h) => a + PIPS[b.num[h]], 0);
  const wegen = n => n === 1 ? '1 stip' : n + ' stippen';

  // Waarom is plek g beter dan plek f? Vergelijkt de kenmerken met de gewichten van het model.
  function redenen(b, own, g, f, occ) {
    const G = C.features(b, [...own, g], occ), F = C.features(b, [...own, f], occ), W = C.W, sum = x => x[0] + x[1] + x[2] + x[3] + x[4];
    const eg = x => x[3] + x[4], sg = stip(b, g), sf = stip(b, f), samen = own.length ? ' voor je twee dorpen samen' : '';
    return [
      [(sum(G) - sum(F)) * .155, `Meer stippen: ${sg} tegen ${sf}.`, 'stip'],
      [(G[3] - F[3]) * (W[3] - .155) + (G[4] - F[4]) * (W[4] - .155) + (G[10] - F[10]) * W[10], eg(G) > eg(F) ? `Meer erts en graan: ${eg(G)} tegen ${eg(F)} stippen${samen}. Dat betaalt steden.` : `Erts en graan zijn beter in balans${samen}. Een stad kost beide.`, eg(G) > eg(F) ? 'erts' : 'balans'],
      [(G[5] - F[5]) * W[5], `Meer soorten grondstoffen${samen}: ${G[5]} tegen ${F[5]}.`, 'soort'],
      [(G[6] - F[6]) * W[6], `Meer verschillende nummers${samen}: ${G[6]} tegen ${F[6]}. Je krijgt vaker iets.`, 'nummer'],
      [(G[9] - F[9]) * W[9], `Hout en steen passen beter samen. Een weg kost er van elk één.`, 'hout'],
      [(G[8] - F[8]) * W[8], `De 2:1-haven past bij wat je zelf maakt.`, 'haven'],
      [(G[11] - F[11]) * W[11], `Meer plaats om te groeien op twee wegen afstand.`, 'groei'],
    ].filter(x => x[0] > .04).sort((x, y) => y[0] - x[0]);
  }
  function waarom(b, own, g, f, occ) {
    const sg = stip(b, g), sf = stip(b, f), r = redenen(b, own, g, f, occ).slice(0, 2).map(x => x[1]);
    if (sf > sg) r.unshift(`Jouw plek heeft meer stippen (${sf} tegen ${sg}), maar stippen zijn niet alles.`);
    return r;
  }
  // Tegenstanders plaatsen volgens het model, met wat variatie
  function tegenzet(b, S, p) {
    const occ = occOf(S); let B = -1e9, bv;
    for (let v = 0; v < 54; v++) if (C.isFree(occ, v)) { const u = C.util(b, [...S[p], v], occ) + R() * .6; if (u > B) { B = u; bv = v; } }
    return bv;
  }
  function speelTot(b, N, n) {
    const o = C.order(N), S = Array.from({ length: N }, () => []);
    for (let i = 0; i < n; i++) S[o[i]].push(tegenzet(b, S, o[i]));
    return S;
  }
  // Drie startzetten, met duidelijk verschil volgens het model
  function plek(ronde, beurt) {
    for (;;) {
      const b = C.randomBoard(), N = 4, me = beurt === undefined ? R() * N | 0 : beurt, S = speelTot(b, N, ronde === 1 ? me : 2 * N - 1 - me), own = S[me], occ = occOf(S);
      const l = C.recommend(b, S, { cands: 26, n: 8 }), g = l[0];
      const slecht = l.slice(1).filter(x => g.p - x.p >= .03 && x.u < g.u - .1);
      if (slecht.length < 2) continue;
      const val = slecht.filter(x => stip(b, x.v) >= stip(b, g.v)); // valstrik: evenveel of meer stippen
      const a = val.length ? pick(val) : pick(slecht.slice(0, 5)), rest = slecht.filter(x => x !== a); if (!rest.length) continue;
      const opts = mix([g, a, pick(rest.slice(0, 8))]);
      return { t: 'plek', b, S, me, own, titel: ronde === 1 ? 'Waar zet je je eerste dorp?' : 'Waar zet je je tweede dorp?', sub: ronde === 1 ? `Jij bent blauw en kiest als ${me + 1}e van 4.` : `Jij bent blauw en begon als ${me + 1}e. Kijk wat je eerste dorp nog mist.`, opts: opts.map(x => ({ v: x.v, p: x.p })), goed: opts.indexOf(g), uitleg: i => waarom(b, own, g.v, opts[i].v, occ) };
    }
  }
  const zelfMet = q => { const g = q.lijst[0], occ = occOf(q.S); return { ...q, juist: v => { const x = q.lijst.find(y => y.v === v); return !!x && g.p - x.p <= .015; }, uitleg: v => waarom(q.b, q.S[q.me], g.v, v, occ) }; };
  // Zelf de beste plek aantikken; goed als je binnen 1,5 procentpunt van de beste zit
  function zelf() {
    const ronde = R() < .5 ? 1 : 2, b = C.randomBoard(), me = R() * 4 | 0, S = speelTot(b, 4, ronde === 1 ? me : 7 - me);
    const l = C.recommend(b, S, { cands: 54, n: 6 });
    return zelfMet({ t: 'zelf', b, S, me, own: S[me], titel: `Tik zelf de beste plek voor je ${ronde === 1 ? 'eerste' : 'tweede'} dorp`, sub: `Jij bent blauw${ronde === 1 ? ` en kiest als ${me + 1}e van 4` : ''}. Een plek die bijna even sterk is, telt ook.`, lijst: l });
  }
  // Startweg: welke richting leidt naar de beste vrije plek op twee wegen?
  function weg() {
    for (;;) {
      const b = C.randomBoard(), S = speelTot(b, 4, 8), me = R() * 4 | 0, occ = occOf(S), v = pick(S[me]);
      const o = verts[v].e.map(e => { const w = edges[e].a === v ? edges[e].b : edges[e].a; let m = 0, doel = -1; for (const x of verts[w].n) if (x !== v && C.isFree(occ, x) && stip(b, x) > m) { m = stip(b, x); doel = x; } return { e, w, m, doel }; });
      if (o.length < 3) continue; const s = o.slice().sort((x, y) => y.m - x.m); if (s[0].m - s[1].m < 2) continue;
      const opts = mix(o), g = s[0];
      return { t: 'weg', b, S, me, own: S[me], van: v, titel: 'Welke kant gaat je startweg op?', sub: 'Jij bent blauw. Kies de weg naar de beste plek voor je volgende dorp.', opts, goed: opts.indexOf(g), uitleg: i => [`Twee wegen verder ligt een vrije plek met ${wegen(g.m)}.`, opts[i].m ? `Jouw richting haalt er hoogstens ${opts[i].m}.` : 'In jouw richting kun je op die afstand niet bouwen.'] };
    }
  }
  const keuze = (titel, opts, goed, uitleg, sub) => { const o = mix(opts.map((x, i) => [x, i])); return { t: 'keuze', titel, sub, opts: o.map(x => x[0]), goed: o.findIndex(x => x[1] === goed), uitleg: () => [uitleg] }; };
  const fiche = n => ({ fiches: [n] });
  function nummer() {
    if (R() < .4) { let a; do a = mix([2, 3, 4, 5, 6, 8, 9, 10, 11, 12]).slice(0, 3); while (new Set(a.map(n => PIPS[n])).size < 3); const g = a.slice().sort((x, y) => PIPS[y] - PIPS[x])[0]; return keuze('Welk nummer valt het vaakst?', a.map(fiche), a.indexOf(g), `De ${g} valt gemiddeld ${PIPS[g]} keer op 36 worpen. Hoe dichter bij 7, hoe vaker.`); }
    for (;;) { const a = [0, 1, 2].map(() => mix(C.TOKENS).slice(0, 3)), s = a.map(x => x.reduce((q, n) => q + PIPS[n], 0)), o = s.slice().sort((x, y) => y - x); if (o[0] === o[1] || o[0] - o[1] > 3 || a.some(x => new Set(x).size < 3)) continue; const g = s.indexOf(o[0]); return keuze('Welke plek geeft de meeste kaarten?', a.map(x => ({ fiches: x })), g, `${a[g].join(', ')} is samen ${o[0]} stippen. De andere hebben er ${o[1]} en ${o[2]}.`, 'Tel de stippen: 6 en 8 zijn er 5, 5 en 9 zijn er 4, dan 3, 2 en 1.'); }
  }
  const T = s => ({ tekst: s }), K = a => ({ res: a });
  const FEITEN = () => [
    keuze('Wat kost een stad?', [K([4, 4, 4, 3, 3]), K([4, 4, 3, 3, 3]), K([0, 1, 2, 3])], 0, 'Drie erts en twee graan. Daarom wegen erts en graan zo zwaar.'),
    keuze('Wat kost een dorp?', [K([0, 1, 2, 3]), K([0, 1, 3, 4]), K([0, 0, 1, 1])], 0, 'Hout, steen, wol en graan. Erts heb je er niet voor nodig.'),
    keuze('Wat kost een ontwikkelingskaart?', [K([2, 3, 4]), K([3, 3, 4]), K([0, 2, 3])], 0, 'Wol, graan en erts.'),
    keuze('Wat kost een weg?', [K([0, 1]), K([0, 0]), K([0, 1, 2])], 0, 'Eén hout en één steen.'),
    keuze('Welke grondstof mag je zeker niet missen bij de start?', [K([4]), K([2]), K([0])], 0, 'Zonder erts won een bot 18% van zijn partijen. Zonder hout 26%, zonder wol 29%.'),
    keuze('Even veel stippen. Welke start wint het vaakst?', [K([3, 4, 2]), K([0, 1])], 0, 'Graan, erts en wol: 34%. Hout en steen: 28%.', 'Twee startdorpen samen, met 20 of 21 stippen.'),
    keuze('Even veel stippen. Wat is beter?', [T('Alle vijf de grondstoffen'), T('Een dorp op een 3:1-haven')], 0, 'Vijf soorten: 32%. Een dorp op een 3:1-haven: 23%.', 'Twee startdorpen samen, met 20 of 21 stippen.'),
    keuze('Je mist één grondstof. Welke mis je het liefst?', [K([2]), K([4]), K([3])], 0, 'Wol. Zonder wol won een bot nog 29%, zonder graan 19% en zonder erts 18%.'),
    keuze('Hoeveel stippen wil je minstens voor je twee dorpen samen?', [T('20'), T('12'), T('16')], 0, 'Met 20 stippen won een bot 25% van de partijen, met 16 nog 12%.'),
  ];
  // Zetten midden in het spel: vooraf uitgespeeld met scripts/catan/puzzels.js
  const NAAM = (p, me) => p === me ? 'jij' : ['rood', 'wit', 'oranje'][p > me ? p - 1 : p], lijst = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1];
  function vertel(b, s, z) {
    const me = s.p, mijn = new Set(verts.filter(v => s.occ[v.id] === me).flatMap(v => v.h.map(h => b.res[h])));
    if (z.k === 'stad') return `Een stad geeft een punt en verdubbelt deze plek: ${stip(b, z.v)} stippen erbij.`;
    if (z.k === 'dorp') { const nw = [...new Set(verts[z.v].h.map(h => b.res[h]))].filter(r => r < 5 && !mijn.has(r)); return `Een dorp geeft een punt en ${wegen(stip(b, z.v))} erbij${nw.length ? `, met ${lijst(nw.map(r => RES[r]))} als nieuwe grondstof` : ''}${(q => q < 0 ? '' : q === 5 ? ', plus een 3:1-haven' : `, plus de 2:1-haven voor ${RES[q]}`)(C.portOf(b, z.v))}.`; }
    if (z.k === 'weg') return `Deze weg opent een vrije plek met ${wegen(stip(b, z.v))}, maar levert zelf nog geen punt op.`;
    if (z.k === 'kaart') { const k = s.kn[me] + s.dev.filter(x => x === 'k').length; return s.LA !== me && k === 2 && s.LA < 0 ? 'Een ontwikkelingskaart is vaak een ridder. Met je derde pak je het grootste leger: 2 punten.' : 'Een ontwikkelingskaart is meestal een ridder, soms een punt. Ze brengt geen extra grondstoffen op.'; }
    if (z.k === 'wacht') { const m = c => lijst(c.map((n, r) => [n - s.hand[r], r]).filter(x => x[0] > 0).map(([n, r]) => `${n} ${RES[r]}`)), st = m([0, 0, 0, 2, 3]), d = m([1, 1, 1, 1, 0]); return `Bewaren houdt je kaarten vrij voor een grotere aankoop.${st ? ` Voor een stad mis je nog ${st}.` : ''}${d ? ` Voor een dorp mis je nog ${d}.` : ''}`; }
    const t = {}; for (const v of C.hexes[z.h].v) if (s.occ[v] >= 0) t[s.occ[v]] = (t[s.occ[v]] || 0) + PIPS[b.num[z.h]] * (1 + s.city[v]);
    return `Dit blokkeert ${lijst(Object.entries(t).map(([p, n]) => `${wegen(n)} van ${NAAM(+p, me) === 'jij' ? 'jezelf' : `${NAAM(+p, me)} (${s.vp[p]} punten)`}`))}.`;
  }
  // Eén regel voor aan tafel bij een foute keuze k. Uitspraken over 'vaak' en 'zelden' komen uit de puzzelbank, zie regel.test.js.
  const PLEK = {
    stip: () => 'Tel eerst de stippen. Elke stip is gemiddeld één kaart per 36 worpen.',
    erts: () => 'Kies bij twijfel erts en graan. Daarmee betaal je steden.',
    balans: () => 'Zorg voor erts én graan. Met maar één van de twee bouw je geen stad.',
    soort: own => own.length ? 'Zoek met je tweede dorp de grondstoffen die je eerste mist.' : 'Neem liever drie verschillende grondstoffen dan twee keer dezelfde.',
    nummer: () => 'Spreid je nummers. Dan hangt je spel niet af van één worp.',
    hout: () => 'Hout en steen horen samen. Met maar één van de twee leg je geen weg.',
    haven: () => 'Een 2:1-haven loont pas als je die grondstof zelf veel maakt.',
    groei: () => 'Kijk ook rond je dorp. Je hebt vrije plekken nodig op twee wegen afstand.',
  };
  function regelRover(q, g, x) {
    const { b, s, me } = q, an = [0, 1, 2, 3].filter(p => p !== me), top = Math.max(...an.map(p => s.vp[p]));
    const last = (o, p) => C.hexes[o.h].v.reduce((a, v) => a + (s.occ[v] === p ? PIPS[b.num[o.h]] * (1 + s.city[v]) : 0), 0), leider = o => Math.max(...an.filter(p => s.vp[p] === top).map(p => last(o, p)));
    if (last(x, me) && !last(g, me)) return 'Zet de struikrover niet op een tegel waar je zelf van leeft.';
    if (leider(g) && !leider(x)) return 'Zet de struikrover op wie voorstaat, niet op de tegel met de meeste stippen.';
    if (leider(g) > leider(x)) return 'Zoek bij wie voorstaat de tegel met de meeste stippen. Een stad telt dubbel.';
    return 'Hier geldt geen vaste regel. Meestal zet je de struikrover op wie voorstaat.';
  }
  function regelZet(q, g, x) {
    const { b, s, me } = q, punt = k => k === 'stad' || k === 'dorp';
    if (x.k === 'wacht') return 'Kan je iets bouwen of kopen, doe het dan. Bewaren is zelden de beste zet.';
    if (g.k === 'wacht') return 'Dit is een uitzondering. Meestal is bouwen of kopen beter dan bewaren.';
    if (g.k === 'kaart' && s.LA < 0 && s.kn[me] + s.dev.filter(d => d === 'k').length === 2) return 'Heb je twee ridders, koop dan een ontwikkelingskaart. Een derde ridder geeft twee punten.';
    if (g.k === 'kaart' && x.k === 'weg') return Math.max(...s.vp) >= 7 ? 'Koop in het eindspel liever een ontwikkelingskaart dan een weg. Een weg geeft zelf geen punt.' : 'Leg een weg als je er snel een dorp mee bouwt. Anders is een ontwikkelingskaart vaak beter.';
    if (g.k === 'kaart') return 'Een punt nu is niet altijd de beste zet. Een ontwikkelingskaart kan een ridder of een punt zijn.';
    if (g.k === 'weg') return x.k === 'kaart' ? 'Opent een weg een goede plek voor een dorp, dan mag die voorgaan op een ontwikkelingskaart.' : 'Een punt nu is niet altijd de beste zet. Een weg naar een goede plek kan later meer opleveren.';
    if (g.k === x.k && stip(b, g.v) > stip(b, x.v)) return 'Kan je op twee plekken bouwen, neem dan die met de meeste stippen.';
    if (punt(x.k)) return 'Tel wat erbij komt. Een stad verdubbelt een plek die je al hebt, een dorp voegt er een toe.';
    return `Een ${g.k} geeft zeker een punt en extra kaarten. ${x.k === 'weg' ? 'Een weg geeft zelf geen van beide.' : 'Een ontwikkelingskaart is een gok.'}`;
  }
  function regel(q, k) {
    if (q.t === 'plek' || q.t === 'zelf') { const own = q.own || [], r = redenen(q.b, own, q.t === 'zelf' ? q.lijst[0].v : q.opts[q.goed].v, q.t === 'zelf' ? k : q.opts[k].v, occOf(q.S))[0]; return r ? PLEK[r[2]](own) : 'Weeg alles samen: stippen, erts en graan, en hoeveel soorten je hebt.'; }
    if (q.t === 'weg') return q.opts[k].m ? 'Tel de stippen op twee wegen afstand en leg je weg naar de hoogste plek.' : 'Kijk eerst of je twee wegen verder nog kan bouwen. Leg dan pas je weg.';
    if (q.t === 'zet') return q.opts[0].k === 'rover' ? regelRover(q, q.opts[q.goed], q.opts[k]) : regelZet(q, q.opts[q.goed], q.opts[k]);
    return '';
  }
  let BANK = [];
  const zakken = {};
  function uitBank(f, naam) { // geen herhaling tot de zak leeg is
    if (!zakken[naam] || !zakken[naam].length) zakken[naam] = mix(BANK.filter(f)); const q = zakken[naam].pop(); if (!q) return plek(1);
    const { b, s } = q, o = mix(q.z), goed = o.reduce((g, x, i) => x.p > o[g].p ? i : g, 0), eind = Math.max(...s.vp) >= 7;
    return { t: 'zet', b, s, me: s.p, opts: o, goed, titel: q.z[0].k === 'rover' ? 'Waar zet je de struikrover?' : 'Jouw beurt. Wat is je beste zet?', sub: `${q.z[0].k === 'rover' ? 'Je gooit 7' : eind ? 'Eindspel' : 'Halfweg'}. Jij bent blauw.`, uitleg: i => [vertel(b, s, o[goed]), ...(i === goed ? [] : [`Jouw zet: ${vertel(b, s, o[i]).replace(/^./, c => c.toLowerCase())}`])] };
  }
  const isRover = q => q.z[0].k === 'rover', isEind = q => Math.max(...q.s.vp) >= 7;
  const een = a => () => pick(a)();
  // Spelmomenten: elk geeft eindeloos nieuwe puzzels
  const MOMENTEN = [
    { id: 'eerste', naam: 'Jij begint als eerste', kort: 'Als eerste', wat: 'Eerste keuze, daarna lang wachten', maak: een([() => plek(1, 0), () => plek(2, 0)]) },
    { id: 'midden', naam: 'Jij zit in het midden', kort: 'In het midden', wat: 'Tweede of derde in de rij', maak: een([() => plek(1, 1), () => plek(1, 2), () => plek(2, 1), () => plek(2, 2)]) },
    { id: 'laatste', naam: 'Jij begint als laatste', kort: 'Als laatste', wat: 'Twee dorpen na elkaar', maak: een([() => plek(1, 3), () => plek(2, 3)]) },
    { id: 'weg', naam: 'Startweg', wat: 'Welke richting?', maak: weg },
    { id: 'halfweg', naam: 'Halfweg', wat: 'Stad, dorp, kaart, weg of bewaren?', maak: () => uitBank(q => !isRover(q) && !isEind(q), 'h') },
    { id: 'rover', naam: 'Struikrover', wat: 'Je gooit 7', maak: () => uitBank(isRover, 'r') },
    { id: 'eind', naam: 'Eindspel', wat: 'Iemand heeft 7 punten of meer', maak: () => uitBank(q => !isRover(q) && isEind(q), 'e') },
    { id: 'zelf', naam: 'Zelf zoeken', wat: 'Geen opties, tik de beste plek', maak: zelf },
  ];
  const alles = () => pick(MOMENTEN.concat(MOMENTEN.slice(4, 7))).maak();
  const LESSEN = [
    { id: 'nummers', naam: 'Nummers', wat: 'Welke plek geeft de meeste kaarten?', maak: () => Array.from({ length: 6 }, () => nummer) },
    { id: 'grondstoffen', naam: 'Grondstoffen', wat: 'Wat heb je nodig om te winnen?', maak: () => mix(FEITEN()).map(q => () => q) },
  ];
  // Moeilijkheid op een schaakachtige schaal: hoe kleiner het verschil, hoe lastiger
  function niveau(q) { if (q.t === 'zelf') return 1400; if (q.t === 'weg') return 850; const p = q.opts.map(o => o.p).sort((a, b) => b - a); return Math.round(Math.max(750, Math.min(1500, 1550 - 5000 * (p[0] - p[1])))); }
  // Van drie puzzels die nemen die het dichtst bij je rating ligt
  function passend(maak, rating, n = 3) {
    let best = maak(); if (best.t === 'zelf') return best;
    for (let i = 1; i < n; i++) { const q = maak(); if (Math.abs(niveau(q) - rating) < Math.abs(niveau(best) - rating)) best = q; }
    return best;
  }
  // Foute puzzels komen terug nadat je er drie andere gemaakt hebt
  function fouten() {
    const l = [];
    return { bij: (q, mo, n) => { l.push({ q, mo, op: n + 3 }); }, haal: n => { const i = l.findIndex(x => x.op <= n); return i < 0 ? null : l.splice(i, 1)[0]; } };
  }
  // Zelfde puzzel met de antwoorden in een andere volgorde, zodat je niet op de letter speelt
  function schud(q) {
    if (!q.opts) return q;
    const o = mix(q.opts.map((_, i) => i));
    return { ...q, opts: o.map(i => q.opts[i]), goed: o.indexOf(q.goed), uitleg: i => q.uitleg(o[i]) };
  }
  // Bewaren voor een andere dag: gewone gegevens, met de uitleg per antwoord al uitgeschreven
  const sleutel = q => JSON.stringify([q.t, q.titel, q.me, q.b.res.join(''), q.b.num.join('.'), (q.s ? q.s.occ : occOf(q.S)).join('.'), (q.opts || []).map(o => [o.k, o.v, o.e, o.h].join('/')).sort()]);
  const pak = q => { const { b, s, S, me, own, van, t, titel, sub } = q, d = { b, s, S, me, own, van, t, titel, sub }; return t === 'zelf' ? { ...d, lijst: q.lijst.map(({ v, p }) => ({ v, p })) } : { ...d, opts: q.opts, goed: q.goed, u: q.opts.map((_, i) => q.uitleg(i)) }; };
  const heropen = d => d.t === 'zelf' ? zelfMet(d) : { ...d, uitleg: i => d.u[i] };
  const V = { regel, sleutel, pak, heropen, passend, fouten, schud, LESSEN, MOMENTEN, alles, niveau, plek, zelf, weg, nummer, FEITEN, stip, occOf, NAAM, waarom, tegenzet, laad: a => { BANK = a; }, vertel };
  if (typeof module !== 'undefined') module.exports = V; else root.Vragen = V;
})(typeof self !== 'undefined' ? self : this);
