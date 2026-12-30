/* eslint-disable @typescript-eslint/no-require-imports */
// De regels van Tips & Tricks als algoritme: uit het hoofd toe te passen, en hier nagemeten.
// Meten: node scripts/catan/regels.js [aantal borden]. Drie andere spelers kiezen volgens het model met wat variatie, elk bord vanaf elke plaats.
const C = require('../../public/catan/model.js'), Sim = require('../../public/catan/sim.js');
const { verts, PIPS } = C;
const land = (b, v) => verts[v].h.filter(h => b.res[h] < 5).map(h => ({ r: b.res[h], s: PIPS[b.num[h]] }));
const stip = L => L.reduce((a, x) => a + x.s, 0), soorten = L => new Set(L.map(x => x.r));
const plekken = (b, occ) => verts.map(v => v.id).filter(v => C.isFree(occ, v) && land(b, v).length);
function vrij(b, occ, v) { const o = occ.slice(); o[v] = 9; return new Set(verts[v].n.flatMap(w => verts[w].n).filter(x => x !== v && C.isFree(o, x) && land(b, x).length)).size; }
// Hoogste rij wint: eerst het eerste getal, bij gelijke stand het volgende
const hoogste = (l, f) => l.map(v => [v, f(v)]).sort((x, y) => { for (let i = 0; i < x[1].length; i++) if (x[1][i] !== y[1][i]) return y[1][i] - x[1][i]; return x[0] - y[0]; })[0][0];
// Dorp 1: stippen, +2 bij drie verschillende grondstoffen. Gelijk? Meeste stippen op erts en graan.
const dorp1 = (b, occ) => hoogste(plekken(b, occ), v => { const L = land(b, v); return [stip(L) + (soorten(L).size === 3 ? 2 : 0), stip(L.filter(x => x.r > 2))]; });
// Dorp 2: sla plekken met minder dan twee vrije bouwplekken over. Stippen, en per grondstof die je nog mist +3 voor graan, steen en erts en +2 voor hout en wol. Gelijk? Meeste vrije bouwplekken.
const MIST = [2, 3, 2, 3, 3]; // hout, steen, wol, graan, erts
const punten2 = (b, occ, eerste, v) => { const heb = soorten(land(b, eerste)), L = land(b, v); return [...soorten(L)].filter(r => !heb.has(r)).reduce((a, r) => a + MIST[r], stip(L)); };
const dorp2 = (b, occ, eerste) => hoogste(plekken(b, occ), v => { const n = vrij(b, occ, v); return [n < 2 ? 0 : 1, punten2(b, occ, eerste, v), n]; });
function meet(borden, van = 0, per = 3) {
  const kies = { regels: (b, o, own) => own.length ? dorp2(b, o, own[0]) : dorp1(b, o), stippen: (b, o) => hoogste(plekken(b, o), v => [stip(land(b, v))]) }, uit = {};
  for (const naam in kies) {
    let w = 0, n = 0;
    for (let i = van; i < van + borden; i++) { const b = C.randomBoard(Sim.rng(i * 31 + 5)), k = C.prep(b); for (let me = 0; me < 4; me++) for (let j = 0; j < per; j++) {
      const r = Sim.rng(i * 9973 + me * 101 + j), occ = Array(54).fill(-1), S = [[], [], [], []];
      for (const p of C.order(4)) { const v = p === me ? kies[naam](b, occ, S[p]) : plekken(b, occ).map(x => [x, C.util(b, [...S[p], x], occ, k) + r() * .6]).sort((x, y) => y[1] - x[1])[0][0]; occ[v] = p; S[p].push(v); }
      n++; if (Sim.play(b, S, Sim.rng(i * 131 + me * 7 + j * 3 + 9)).w === me) w++;
    } }
    uit[naam] = { kans: w / n, marge: 1.96 * Math.sqrt(w / n * (1 - w / n) / n), n };
  }
  return uit;
}
module.exports = { dorp1, dorp2, punten2, vrij, meet };
if (require.main === module) console.log(meet(+process.argv[2] || 500, 20000));
