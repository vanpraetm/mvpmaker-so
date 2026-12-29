/* eslint-disable */
// node puzzels.js <seed> <seconden>  -> JSON-regels met puzzels
// Speelt partijen tot een beslismoment, laat elke zet honderden keren uitspelen en houdt alleen duidelijke gevallen.
// De handen van de anderen worden telkens opnieuw geloot: je kan ze aan tafel ook niet zien.
// Een puzzel telt pas als de beste zet ook wint tegen bots met een andere speelstijl (ANDERS).
const M = require('../../public/catan/model.js'), V = require('../../public/catan/vragen.js'), S = require('./sim.js');
const [, , seed, sec] = process.argv, r = S.rng(+seed * 15485863), eind = Date.now() + sec * 1000, { verts, edges, PIPS, hexes } = M;
const ANDERS = [S.OUD, { ...S.STIJL, kaart: S.STIJL.kaart * 1.5, route: S.STIJL.route * 1.4 }, { ...S.STIJL, dorp: S.STIJL.dorp * 1.4, stad: S.STIJL.stad * 1.3, kaart: S.STIJL.kaart * .7 }];
const model = (b, occ, own) => { let B = -1e9, bv; for (let v = 0; v < 54; v++) if (S.free(occ, v)) { const u = M.util(b, [...own, v], occ) + r() * .5; if (u > B) { B = u; bv = v; } } return bv; };
const can = (h, c) => c.every((n, i) => h[i] >= n);
function zetten(b, s) {
  const { p, occ, city, road, P } = s, me = P[p], h = me.hand, out = [];
  const mijn = verts.map(v => v.id).filter(v => occ[v] === p);
  if (s.zeven) return hexes.map(x => x.id).filter(x => x !== s.robber && b.res[x] !== 5).map(x => ({ k: 'rover', h: x, w: hexes[x].v.reduce((a, v) => a + (occ[v] < 0 ? 0 : (occ[v] === p ? -2 : 1) * PIPS[b.num[x]] * (1 + city[v])), 0) })).filter(x => x.w > 0).sort((x, y) => y.w - x.w).slice(0, 7);
  if (can(h, S.COST.city) && me.ct < 4) for (const v of mijn.filter(v => !city[v]).sort((x, y) => V.stip(b, y) - V.stip(b, x)).slice(0, 2)) out.push({ k: 'stad', v });
  const net = new Set(edges.filter(e => road[e.id] === p).flatMap(e => [e.a, e.b]).filter(v => occ[v] < 0 || occ[v] === p));
  if (can(h, S.COST.settle) && me.st < 5) for (const v of [...net].filter(v => M.isFree(occ, v)).sort((x, y) => V.stip(b, y) - V.stip(b, x)).slice(0, 2)) out.push({ k: 'dorp', v });
  if (can(h, S.COST.dev) && s.deck.length) out.push({ k: 'kaart' });
  if (can(h, S.COST.road) && me.rd < 15) { // beste weg: opent de beste vrije plek
    let B = 0, z; for (const e of edges) if (road[e.id] < 0 && (net.has(e.a) || net.has(e.b))) for (const w of [e.a, e.b]) if (!net.has(w) && M.isFree(occ, w) && V.stip(b, w) > B) { B = V.stip(b, w); z = { k: 'weg', e: e.id, v: w }; } if (z) out.push(z); }
  if (out.length) out.push({ k: 'wacht' });
  return out;
}
while (Date.now() < eind) {
  const b = M.randomBoard(r), D = S.draft(b, 4, [model, model, model, model], r), rover = r() < .3, laat = r() < .5, na = (laat ? 40 : 14) + (r() * 24 | 0);
  const st = S.play(b, D, r, 400, { stop: i => i.t >= na && i.zeven === rover && (!laat || Math.max(...[0, 1, 2, 3].map(i.vp)) >= 7) }); if (!st.stand) continue;
  const s = st.stand, z = zetten(b, s); if (z.length < 3) continue;
  // Zelfde lotingen voor elke zet: dan komt het verschil van de zet en niet van het toeval
  const kans = (l, n, stijl) => { const w = l.map(() => 0); for (let i = 0; i < n; i++) { const van = S.hussel(s, r), zaad = r() * 2 ** 31 | 0; l.forEach((x, k) => { w[k] += S.play(b, D, S.rng(zaad), 400, { van, zet: x, stijl: stijl && [0, 1, 2, 3].map(q => q === s.p ? S.STIJL : stijl) }).w === s.p; }); } return w.map(x => x / n); };
  kans(z, 100).forEach((p, i) => z[i].p = p); z.sort((x, y) => y.p - x.p);
  // Bijna even goede zetten komen niet als optie in beeld; alleen zetten die duidelijk zwakker zijn.
  const zwak = z.slice(1).filter(x => z[0].p - x.p >= .07); if (!zwak.length || z[0].p < .12) continue;
  const top = [z[0], ...zwak.slice(0, 2)]; kans(top, 1200).forEach((p, i) => top[i].p = p);
  const g = top[0]; if (g.p > .97 || top.slice(1).some(x => g.p - x.p < .05)) continue; // ruim 2,5 standaardfouten
  if (ANDERS.some(st => { const k = kans(top, 500, st); return k.slice(1).some(x => k[0] - x < .02); })) { console.error('x ' + g.k); continue; } // hangt af van hoe de anderen spelen
  console.log(JSON.stringify({ b, s: { p: s.p, t: s.t, occ: s.occ, city: s.city, road: s.road, robber: s.robber, LR: s.LR, LA: s.LA, vp: s.pub, vpc: s.P[s.p].vpc, hand: s.P[s.p].hand, n: s.P.map(x => x.hand.reduce((q, w) => q + w)), kn: s.P.map(x => x.kn), dev: s.P[s.p].dev.concat(s.P[s.p].fresh), lr: s.P.map(x => x.lr), ratio: s.P[s.p].ratio }, z: top.map(({ w, ...x }) => ({ ...x, p: +x.p.toFixed(3) })) }));
}
