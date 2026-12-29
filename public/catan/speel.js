/* eslint-disable @typescript-eslint/no-require-imports */
// Speelt startplekken echt uit: de rest van de dorpen wordt gezet, dan spelen vier bots de partij tot het einde.
// Draait als Web Worker (rekenen), op de pagina (verdelen over workers) en in node (scripts en tests).
(function (root) {
  const node = typeof module !== 'undefined', worker = !node && typeof document === 'undefined';
  if (worker) importScripts('/catan/model.js', '/catan/sim.js');
  const C = node ? require('./model.js') : root.Catan, Sim = node ? require('./sim.js') : root.CatanSim;
  // Zet de resterende dorpen volgens het model. De anderen wisselen licht, zodat niet elke partij hetzelfde loopt.
  function vul(b, S, me, r) {
    const T = S.map(s => s.slice()), seq = C.order(T.length), occ = Array(54).fill(-1); T.forEach((s, p) => s.forEach(v => occ[v] = p));
    for (let i = T.reduce((a, s) => a + s.length, 0); i < seq.length; i++) {
      const p = seq[i]; let B = -1e9, bv;
      for (let v = 0; v < 54; v++) if (C.isFree(occ, v)) { const u = C.util(b, [...T[p], v], occ) + (p === me ? 0 : r() * .6); if (u > B) { B = u; bv = v; } }
      occ[bv] = p; T[p].push(bv);
    }
    return T;
  }
  // Hoeveel van partij van..van+n wint de speler aan zet per plek? Partij i heeft voor elke plek dezelfde dobbelstenen.
  function winst(b, S, plekken, n, van = 0, stijl) {
    const me = C.order(S.length)[S.reduce((a, s) => a + s.length, 0)];
    return plekken.map(v => { let w = 0; for (let i = van; i < van + n; i++) { const r = Sim.rng(i * 7919 + 1), T = vul(b, S.map((s, p) => p === me ? [...s, v] : s), me, r); if (Sim.play(b, T, r, 400, stijl ? { stijl: T.map((_, p) => p === me ? Sim.STIJL : stijl) } : {}).w === me) w++; } return w; });
  }
  // Zoekt de beste plek: veel plekken kort uitspelen, de beste steeds langer. ook: plekken die altijd tot het einde meegaan.
  // speel(plekken, n, van) geeft het aantal gewonnen partijen per plek, eventueel als Promise.
  const RONDES = [[12, 100], [6, 200], [3, 500]]; // [hoeveel plekken, hoeveel partijen erbij]
  async function zoek(b, S, { speel = (p, n, van) => winst(b, S, p, n, van), ook = [], rondes = RONDES, meld } = {}) {
    const alle = C.recommend(b, S, { cands: 54, n: 8 }), L = alle.map((x, i) => ({ v: x.v, u: x.p, w: 0, n: 0, i }));
    let mee = L.slice(0, rondes[0][0]), gespeeld = 0;
    const vast = L.filter(x => ook.includes(x.v)), kans = x => x.w / x.n;
    for (const [k, n] of rondes) {
      mee = mee.sort((x, y) => y.n && x.n ? kans(y) - kans(x) : x.i - y.i).slice(0, k); for (const x of vast) if (!mee.includes(x)) { x.extra = true; mee.push(x); }
      const w = await speel(mee.map(x => x.v), n, gespeeld); if (!w) return null;
      mee.forEach((x, i) => { x.w += w[i]; x.n += n; }); gespeeld += n; meld?.(gespeeld / rondes.reduce((a, y) => a + y[1], 0));
    }
    // Langst uitgespeeld staat bovenaan. Een plek die vroeger afviel, kan nooit boven een finalist uitkomen.
    const uit = [], G = L.filter(x => !x.extra), groep = [...new Set(G.map(x => x.n))].sort((x, y) => y - x); let dak = 1;
    for (const g of groep) {
      const l = G.filter(x => x.n === g).map(x => ({ v: x.v, n: g, i: x.i, p: Math.min(dak, g ? kans(x) : x.u) })).sort((x, y) => y.p - x.p || x.i - y.i);
      uit.push(...l); dak = Math.min(dak, l[l.length - 1].p);
    }
    // Een gevraagde plek die uit zichzelf was afgevallen, komt op de plaats die bij haar winst hoort
    for (const x of L.filter(y => y.extra)) { const e = { v: x.v, n: x.n, p: kans(x) }, i = uit.findIndex(y => y.p < e.p); uit.splice(i < 0 ? uit.length : i, 0, e); }
    return uit.map(({ v, p, n }) => ({ v, p, n }));
  }
  const M = { vul, winst, zoek, RONDES };
  if (node) { module.exports = M; return; }
  if (worker) { root.onmessage = e => { const { id, b, S, plekken, n, van } = e.data; root.postMessage({ id, w: winst(b, S, plekken, n, van) }); }; return; }
  // Op de pagina: verdeel de partijen over enkele workers. Een nieuwe vraag met dezelfde naam stopt de vorige.
  const lopend = {}, K = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1));
  function start(naam) {
    lopend[naam]?.stop();
    const ws = Array.from({ length: K }, () => new Worker('/catan/speel.js')); let nr = 0, stil = false; const open = new Set();
    const o = lopend[naam] = {
      stop() { stil = true; ws.forEach(w => w.terminate()); open.forEach(f => f(null)); open.clear(); if (lopend[naam] === o) delete lopend[naam]; },
      speel: (b, S, plekken, n, van) => stil ? null : Promise.all(ws.map((w, k) => new Promise(klaar => {
        const id = ++nr, a = Math.round(n * k / K), z = Math.round(n * (k + 1) / K); open.add(klaar);
        const hoor = e => { if (e.data.id !== id) return; w.removeEventListener('message', hoor); open.delete(klaar); klaar(e.data.w); };
        w.addEventListener('message', hoor); w.onerror = () => o.stop(); w.postMessage({ id, b, S, plekken, n: z - a, van: van + a });
      }))).then(d => d.some(x => !x) ? null : plekken.map((_, i) => d.reduce((s, x) => s + x[i], 0))),
    };
    return o;
  }
  // Geeft de volledige lijst plekken, beste eerst, of null als het gestopt werd of niet lukt
  M.vraag = async (naam, b, S, opt = {}) => {
    b = JSON.parse(JSON.stringify(b)); S = S.map(s => s.slice());
    let o; try { o = start(naam); const l = await zoek(b, S, { ...opt, speel: (p, n, van) => o.speel(b, S, p, n, van) }); return l; } catch { return null; } finally { o?.stop(); }
  };
  M.stop = naam => lopend[naam]?.stop();
  root.Speel = M;
})(typeof self !== 'undefined' ? self : this);
