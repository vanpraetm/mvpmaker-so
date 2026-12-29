/* eslint-disable */
// node ijk.js <seed> <borden> <partijen>: klopt het model met echte partijen?
// Op nieuwe borden staan alle dorpen al. Elke opstelling wordt vaak uitgespeeld en de gemeten winst komt naast de voorspelde.
const M = require('../../public/catan/model.js'), S = require('./sim.js'), [, , seed, nb, n] = process.argv, r = S.rng(+seed * 7001);
const pick = ruis => (b, occ, own) => { let B = -1e9, bv; for (let v = 0; v < 54; v++) if (S.free(occ, v)) { const u = M.util(b, [...own, v], occ) + r() * ruis; if (u > B) { B = u; bv = v; } } return bv; };
for (let i = 0; i < +nb; i++) {
  const b = M.randomBoard(r), D = S.draft(b, 4, [.3, .8, 1.5, 3].sort(() => r() - .5).map(pick), r), occ = Array(54).fill(-1); D.forEach((s, p) => s.forEach(v => occ[v] = p));
  const w = [0, 0, 0, 0]; for (let k = 0; k < +n; k++) w[S.play(b, D, r).w]++;
  M.win(b, D, occ).forEach((p, q) => console.log([p.toFixed(4), (w[q] / n).toFixed(4), q].join(',')));
}
