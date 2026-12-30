/* eslint-disable @typescript-eslint/no-require-imports */
// Speelt startplekken echt uit: de rest van de dorpen wordt gezet, dan spelen vier bots de partij tot het einde.
// Draait als Web Worker (rekenen), op de pagina (verdelen over workers) en in node (scripts en tests).
(function (root) {
  const node = typeof module !== 'undefined', worker = !node && typeof document === 'undefined';
  if (worker) importScripts('/catan/model.js', '/catan/sim.js');
  const C = node ? require('./model.js') : root.Catan, Sim = node ? require('./sim.js') : root.CatanSim;
  // Zet de resterende dorpen volgens het model. De anderen wisselen licht, zodat niet elke partij hetzelfde loopt.
  // kies(occ, T): jouw eigen volgende dorp. Zonder kies volgt ook dat het model.
  function vul(b, S, me, r, k = C.prep(b), kies) {
    const T = S.map(s => s.slice()), seq = C.order(T.length), occ = Array(54).fill(-1); T.forEach((s, p) => s.forEach(v => occ[v] = p));
    for (let i = T.reduce((a, s) => a + s.length, 0); i < seq.length; i++) {
      const p = seq[i]; let B = -1e9, bv;
      if (p === me && kies) bv = kies(occ, T); else for (let v = 0; v < 54; v++) if (C.isFree(occ, v)) { const u = C.util(b, [...T[p], v], occ, k) + (p === me ? 0 : r() * .6); if (u > B) { B = u; bv = v; } }
      occ[bv] = p; T[p].push(bv);
    }
    return T;
  }
  // Je tweede dorp bepaalt mee wat je eerste waard is. Het model alleen kiest dat te vaak slecht, dus proberen de partijen het uit:
  // eerst de tien beste volgens het model om de beurt, daarna vooral wat het vaakst won. na: { dorp: [gewonnen, gespeeld] } tot nu toe.
  // GELOOF: het model weegt even zwaar als zoveel partijen, zodat een plek die toevallig een paar keer won niet meteen voorgaat.
  const TOP = 10, GELOOF = 40, som = (na, j) => Object.values(na).reduce((a, x) => a + x[j], 0);
  function kiezer(b, me, k, na, breed) {
    const n = na ? som(na, 1) : 0, p = n ? som(na, 0) / n : 0;
    return (occ, T, i) => {
      let l = []; for (let v = 0; v < 54; v++) if (C.isFree(occ, v)) l.push({ v, u: C.util(b, [...T[me], v], occ, k) });
      l.sort((x, y) => y.u - x.u);
      if (n) {
        let g = 0, s = 0; for (const x of l) if (na[x.v]) { g += na[x.v][1]; s += x.u * na[x.v][1]; }
        const m = g ? s / g : l[0].u; l = l.slice(0, 15);
        for (const x of l) { const [w, q] = na[x.v] || [0, 0]; x.u = (w + GELOOF * (p + p * (1 - p) * (x.u - m))) / (q + GELOOF); }
        l.sort((x, y) => y.u - x.u);
      }
      return l[i % Math.min(breed, TOP, l.length)].v;
    };
  }
  // Voorlopige winkans met het beste vervolg tot nu toe, voorzichtig geteld bij weinig partijen
  const voorlopig = na => { const p = som(na, 0) / som(na, 1); return Math.max(...Object.values(na).map(([w, n]) => (w + p * 10) / (n + 10))); };
  // Speelt partij van..van+n voor elke plek en geeft { w, na }: hoeveel de speler aan zet wint, en hoe vaak met welk volgend dorp.
  // Partij i heeft voor elke plek dezelfde dobbelstenen. breed: over hoeveel volgende dorpen de partijen verdeeld worden.
  function tel(b, S, plekken, n, van = 0, { breed = 1, na = {}, stijl } = {}) {
    const me = C.order(S.length)[S.reduce((a, s) => a + s.length, 0)], k = C.prep(b), eerste = !S[me].length;
    return plekken.map(v => {
      const kies = eerste && kiezer(b, me, k, na[v], breed), uit = { w: 0, na: {} };
      for (let i = van; i < van + n; i++) {
        const r = Sim.rng(i * 7919 + 1), T = vul(b, S.map((s, p) => p === me ? [...s, v] : s), me, r, k, kies && ((occ, T) => kies(occ, T, i)));
        const win = Sim.play(b, T, r, 400, stijl ? { stijl: T.map((_, p) => p === me ? Sim.STIJL : stijl) } : {}).w === me; if (win) uit.w++;
        if (eerste) { const x = uit.na[T[me][1]] ||= [0, 0]; x[1]++; if (win) x[0]++; }
      }
      return uit;
    });
  }
  const plus = (a, c) => { for (const v in c) { const x = a[v] ||= [0, 0]; x[0] += c[v][0]; x[1] += c[v][1]; } return a; };
  // Welke volgende dorpen passen het best bij elke plek? Geef het resultaat als na mee aan winst.
  function vervolg(b, S, plekken, rondes = DIEP.slice(0, -1), van = 0) {
    const na = {}; for (const [, n, breed] of rondes) { tel(b, S, plekken, n, van, { breed, na }).forEach((x, i) => plus(na[plekken[i]] ||= {}, x.na)); van += n; }
    return na;
  }
  const winst = (b, S, plekken, n, van, stijl, na) => tel(b, S, plekken, n, van, { stijl, na }).map(x => x.w);
  // Zoekt de beste plek: veel plekken kort uitspelen, de beste steeds langer. ook: plekken die altijd tot het einde meegaan.
  // speel(plekken, n, van, { breed, na }) geeft wat tel geeft, eventueel als Promise.
  // Per ronde: hoeveel plekken, hoeveel partijen erbij en over hoeveel volgende dorpen. DIEP is voor je eerste dorp:
  // de laatste ronde speelt daar enkel nog het beste vervolg, en alleen die partijen tellen voor de winkans.
  const RONDES = [[12, 100], [6, 200], [3, 500]], DIEP = [[12, 200, 10], [6, 600, 8], [4, 800, 3], [4, 800, 1]];
  // schat geeft alle vrije plekken volgens het model, met vast toeval: hetzelfde bord geeft altijd dezelfde lijst.
  const schatting = (b, S) => C.recommend(b, S, { cands: 54, n: 8, rnd: Sim.rng(1) }).map(({ v, p }) => ({ v, p }));
  async function zoek(b, S, { schat = schatting, speel = (p, n, van, o) => tel(b, S, p, n, van, o), ook = [], rondes, meld } = {}) {
    const eerste = !S[C.order(S.length)[S.reduce((a, s) => a + s.length, 0)]].length; rondes ||= eerste ? DIEP : RONDES;
    const alle = await schat(b, S); if (!alle) return null;
    const L = alle.map((x, i) => ({ v: x.v, u: x.p, w: 0, n: 0, na: {}, i }));
    let mee = L.slice(0, rondes[0][0]), gespeeld = 0;
    const vast = L.filter(x => ook.includes(x.v)), kans = x => x.p ?? x.w / x.n;
    for (const [k, n, breed = 1] of rondes) {
      mee = mee.sort((x, y) => y.n && x.n ? kans(y) - kans(x) : x.i - y.i).slice(0, k); for (const x of vast) if (!mee.includes(x)) { x.extra = true; mee.push(x); }
      const na = Object.fromEntries(mee.map(x => [x.v, x.na])), t = await speel(mee.map(x => x.v), n, gespeeld, { breed, na }); if (!t) return null;
      mee.forEach((x, i) => {
        x.w += t[i].w; x.n += n; if (!eerste || !t[i].na) return;
        plus(x.na, t[i].na); x.straks = Object.entries(t[i].na).map(([v, y]) => [+v, y[1] / n]).sort((p, q) => q[1] - p[1]);
        x.p = breed > 1 ? voorlopig(x.na) : t[i].w / n;
      });
      gespeeld += n; meld?.(gespeeld / rondes.reduce((a, y) => a + y[1], 0));
    }
    // Langst uitgespeeld staat bovenaan. Een plek die vroeger afviel, kan nooit boven een finalist uitkomen.
    const uit = [], G = L.filter(x => !x.extra), groep = [...new Set(G.map(x => x.n))].sort((x, y) => y - x); let dak = 1;
    const klaar = (x, p) => ({ v: x.v, p, n: x.n, vol: x.n === gespeeld, ...(x.straks && x.n === gespeeld ? { straks: x.straks } : {}) });
    for (const g of groep) {
      const l = G.filter(x => x.n === g).map(x => [x, Math.min(dak, g ? kans(x) : x.u)]).sort((x, y) => y[1] - x[1] || x[0].i - y[0].i);
      uit.push(...l.map(x => klaar(...x))); dak = Math.min(dak, l[l.length - 1][1]);
    }
    // Een gevraagde plek die uit zichzelf was afgevallen, komt op de plaats die bij haar winst hoort
    for (const x of L.filter(y => y.extra)) { const e = klaar(x, kans(x)), i = uit.findIndex(y => y.p < e.p); uit.splice(i < 0 ? uit.length : i, 0, e); }
    return uit;
  }
  // Onthoudt wat al uitgespeeld is, zodat dezelfde stand met een extra plek enkel die plek nog speelt.
  // Partij i verloopt altijd gelijk, dus een onthouden uitslag is dezelfde als een nieuwe.
  function onthoud(al, speel) {
    return async (plekken, n, van, o) => {
      const s = v => `${v}:${van}:${n}`, nieuw = plekken.filter(v => !al.has(s(v)));
      if (nieuw.length) { const w = await speel(nieuw, n, van, o); if (!w) return null; nieuw.forEach((v, i) => al.set(s(v), w[i])); }
      return plekken.map(v => al.get(s(v)));
    };
  }
  const M = { vul, tel, vervolg, winst, zoek, onthoud, RONDES, DIEP };
  if (node) { module.exports = M; return; }
  if (worker) { root.onmessage = e => { const { id, b, S, plekken, n, van, o } = e.data; root.postMessage({ id, w: plekken ? tel(b, S, plekken, n, van, o) : schatting(b, S) }); }; return; }
  // Op de pagina: verdeel de partijen over enkele workers. Een nieuwe vraag met dezelfde naam stopt de vorige.
  // Workers die klaar zijn blijven klaarstaan: opstarten en warmlopen kost op een gsm meer dan het rekenen zelf.
  const lopend = {}, rust = [], K = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1));
  function start(naam) {
    lopend[naam]?.stop();
    const ws = Array.from({ length: K }, () => rust.pop() || new Worker('/catan/speel.js')), open = new Set(); let nr = 0, stil = false, stuk = false;
    const o = lopend[naam] = {
      stop() { if (stil) return; stil = true; for (const w of ws) if (stuk || open.size) w.terminate(); else { w.onmessage = w.onerror = null; rust.push(w); } open.forEach(f => f(null)); open.clear(); if (lopend[naam] === o) delete lopend[naam]; },
      vraag: (w, wat) => stil ? null : new Promise(klaar => {
        const id = ++nr; open.add(klaar);
        w.onmessage = e => { if (e.data.id !== id) return; open.delete(klaar); klaar(e.data.w); };
        w.onerror = () => { stuk = true; o.stop(); }; w.postMessage({ id, ...wat });
      }),
      schat: (b, S) => o.vraag(ws[0], { b, S }),
      speel: (b, S, plekken, n, van, opt) => Promise.all(ws.map((w, k) => { const a = Math.round(n * k / K), z = Math.round(n * (k + 1) / K); return o.vraag(w, { b, S, plekken, n: z - a, van: van + a, o: opt }); }))
        .then(d => d.some(x => !x) ? null : plekken.map((_, i) => d.reduce((s, x) => ({ w: s.w + x[i].w, na: plus(s.na, x[i].na) }), { w: 0, na: {} }))),
    };
    return o;
  }
  const vorige = {};
  // Geeft de volledige lijst plekken, beste eerst, of null als het gestopt werd of niet lukt
  M.vraag = async (naam, b, S, opt = {}) => {
    b = JSON.parse(JSON.stringify(b)); S = S.map(s => s.slice()); const sl = JSON.stringify([b, S]), g = vorige[naam]?.sl === sl ? vorige[naam] : vorige[naam] = { sl, al: new Map() };
    let o; try { o = start(naam); return await zoek(b, S, { ...opt, schat: async (x, y) => g.lijst ||= await o.schat(x, y), speel: onthoud(g.al, (p, n, van, wat) => o.speel(b, S, p, n, van, wat)) }); } catch { return null; } finally { o?.stop(); }
  };
  M.stop = naam => lopend[naam]?.stop();
  root.Speel = M;
})(typeof self !== 'undefined' ? self : this);
