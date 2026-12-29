/* eslint-disable */
// node meet.js <seed> <seconden> -> per bord een regel: hoe vaak wint een bot met het advies uit de app, op hetzelfde bord en dezelfde beurt?
// uit = startplekken uitgespeeld zoals in Aan tafel, model = enkel de schatting, punt = zelf ook enkel stippen en variatie tellen.
// De drie anderen letten op stippen en variatie. De meting gebruikt andere dobbelstenen dan het zoeken.
const M = require('../../public/catan/model.js'), Sim = require('./sim.js'), Sp = require('../../public/catan/speel.js'), [, , seed, sec] = process.argv, r = Sim.rng(+seed * 15485863), eind = Date.now() + sec * 1000, N = 150;
const punt = (b, occ, own) => { const heb = new Set(own.flatMap(x => M.verts[x].h.map(h => b.res[h]))); let B = -1e9, bv; for (let v = 0; v < 54; v++) if (M.isFree(occ, v)) { const s = Sim.pv(b, v) + 1.5 * new Set(M.verts[v].h.map(h => b.res[h]).filter(x => x < 5 && !heb.has(x))).size; if (s > B) { B = s; bv = v; } } return bv; };
const KIES = { uit: async (b, S) => (await Sp.zoek(b, S))[0].v, model: async (b, S) => M.recommend(b, S, { cands: 16, n: 40 })[0].v, punt: async (b, S, occ, own) => punt(b, occ, own) };
(async () => {
  for (let i = +seed; Date.now() < eind; i++) {
    const b = M.randomBoard(r), me = i % 4, uit = { me };
    for (const k in KIES) {
      const occ = Array(54).fill(-1), S = [[], [], [], []];
      for (const p of M.order(4)) { const v = p === me ? await KIES[k](b, S, occ, S[p]) : punt(b, occ, S[p]); occ[v] = p; S[p].push(v); }
      let w = 0; for (let g = 0; g < N; g++) if (Sim.play(b, S, Sim.rng(9e8 + g * 7919)).w === me) w++; uit[k] = w / N;
    }
    console.log(JSON.stringify(uit));
  }
})();
