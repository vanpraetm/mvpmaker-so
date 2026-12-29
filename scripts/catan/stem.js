/* eslint-disable */
// node stem.js [rondes] [partijen] [seed]: stelt de speelstijl van de bots af.
// Per ronde speelt één bot met een licht andere stijl tegen drie bots met de huidige. Wint die duidelijk meer dan 25%,
// en ook bij een tweede reeks met nieuwe borden, dan wordt het de nieuwe stijl voor iedereen.
const { fork } = require('child_process'), os = require('os');
const M = require('../../public/catan/model.js'), S = require('./sim.js');
function duel({ ik, zij, n, seed }) {
  const r = S.rng(seed), pick = (b, occ, own) => { let B = -1e9, bv; for (let v = 0; v < 54; v++) if (S.free(occ, v)) { const u = M.util(b, [...own, v], occ) + r() * .5; if (u > B) { B = u; bv = v; } } return bv; };
  let w = 0; for (let i = 0; i < n; i++) { const me = i % 4, b = M.randomBoard(r), s = S.draft(b, 4, [pick, pick, pick, pick], r); w += S.play(b, s, r, 400, { stijl: [0, 1, 2, 3].map(p => p === me ? ik : zij) }).w === me; }
  return w / n;
}
function samen(taken) { // verdeeld over de kernen
  return new Promise(klaar => { const uit = []; let i = 0, open = 0; for (let k = 0; k < Math.min(os.cpus().length, taken.length); k++) { const c = fork(__filename, ['werker']); open++; let nu; const geef = () => { if (i < taken.length) { nu = i++; c.send(taken[nu]); } else { c.disconnect(); if (!--open) klaar(uit); } }; c.on('message', x => { uit[nu] = x; geef(); }); geef(); } });
}
if (process.argv[2] === 'werker') process.on('message', t => process.send(duel(t)));
else if (require.main === module) (async () => {
  let [, , rondes = 6, n = 8000, seed = 1] = process.argv; rondes = +rondes; n = +n; seed = +seed * 1e6;
  let nu = { ...S.STIJL }; const f = x => (100 * x).toFixed(1) + '%', se = m => Math.sqrt(.1875 / m);
  for (let k = 1; k <= rondes; k++) {
    const stap = k < 3 ? 1.6 : 1.3, v = Object.keys(nu).flatMap(x => [1 / stap, stap].map(m => ({ x, ik: { ...nu, [x]: +(nu[x] * m).toFixed(3) } })));
    const w = await samen(v.map(({ ik }) => ({ ik, zij: nu, n, seed: ++seed }))), goed = v.map((y, i) => ({ ...y, w: w[i] })).sort((a, b) => b.w - a.w);
    const beter = goed.filter((y, i) => y.w > .25 + 2 * se(n) && goed.findIndex(z => z.x === y.x) === i).slice(0, 4);
    console.log(`ronde ${k}:`, goed.slice(0, 5).map(y => `${y.x} ${nu[y.x]}>${y.ik[y.x]} ${f(y.w)}`).join(', '));
    if (!beter.length) { console.log('niets wint nog duidelijk'); if (k >= 3) break; continue; }
    // de beste alleen, en de beste samen: nieuwe borden beslissen
    const combi = beter.map((_, i) => Object.assign({}, nu, ...beter.slice(0, i + 1).map(y => ({ [y.x]: y.ik[y.x] }))));
    const c = await samen(combi.flatMap(ik => [0, 1].map(() => ({ ik, zij: nu, n, seed: ++seed })))), g = combi.map((_, i) => (c[2 * i] + c[2 * i + 1]) / 2), b = g.indexOf(Math.max(...g));
    if (g[b] < .25 + 2 * se(2 * n)) { console.log('  niet bevestigd'); continue; }
    nu = combi[b]; console.log('  nieuw', f(g[b]), JSON.stringify(nu));
  }
  const [a, b] = await samen([{ ik: nu, zij: S.OUD, n: 2 * n, seed: ++seed }, { ik: S.OUD, zij: nu, n: 2 * n, seed: ++seed }]);
  console.log('nieuw tegen 3 oud', f(a), '| oud tegen 3 nieuw', f(b)); console.log(JSON.stringify(nu));
})();
module.exports = { duel };
