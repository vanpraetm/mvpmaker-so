/* eslint-disable @typescript-eslint/no-require-imports */
// Draaien: node --test scripts/catan/sim.test.js
// Speelt partijen en controleert na elke beurt of de stand volgens de regels van Catan kan.
const test = require('node:test'), assert = require('node:assert');
const M = require('../../public/catan/model.js'), S = require('./sim.js');
const { verts, edges, PIPS } = M;
const som = a => a.reduce((x, y) => x + y, 0);
const kies = (b, occ, own, r) => { let B = -1, bv; for (let v = 0; v < 54; v++) if (S.free(occ, v)) { const u = S.pv(b, v) + r(); if (u > B) { B = u; bv = v; } } return bv; };
const start = r => { const b = M.randomBoard(r); return [b, S.draft(b, 4, [kies, kies, kies, kies], r)]; };
// Langste route, los van sim.js: probeer elk pad vanaf elk punt
function route(road, occ, p) {
  let best = 0; const weg = new Set();
  const ga = (v, n) => { best = Math.max(best, n); if (n && occ[v] >= 0 && occ[v] !== p) return; for (const e of verts[v].e) if (road[e] === p && !weg.has(e)) { weg.add(e); ga(edges[e].a === v ? edges[e].b : edges[e].a, n + 1); weg.delete(e); } };
  for (let v = 0; v < 54; v++) ga(v, 0); return best;
}
const partijen = (n, seed, f) => { const r = S.rng(seed); for (let i = 0; i < n; i++) { const [b, D] = start(r); f(b, D, r); } };

test('kaarten, stukken en punten kloppen na elke beurt', () => {
  let n = 0;
  partijen(150, 11, (b, D, r) => S.play(b, D, r, 400, { kijk: s => {
    n++;
    for (let g = 0; g < 5; g++) assert.equal(s.bank[g] + som(s.P.map(x => x.hand[g])), 19);
    assert.ok(s.bank.every(x => x >= 0) && s.P.every(x => x.hand.every(y => y >= 0)));
    assert.equal(s.deck.length + som(s.P.map(x => x.dev.length + x.fresh.length + x.vpc + x.kn)) <= 25, true);
    s.P.forEach((x, p) => {
      const mijn = verts.filter(v => s.occ[v.id] === p);
      assert.equal(mijn.filter(v => !s.city[v.id]).length, x.st); assert.equal(mijn.filter(v => s.city[v.id]).length, x.ct);
      assert.equal(s.road.filter(q => q === p).length, x.rd); assert.ok(x.st <= 5 && x.ct <= 4 && x.rd <= 15);
      assert.ok(mijn.every(v => v.n.every(w => s.occ[w] < 0)), 'afstandsregel');
      assert.equal(s.vp[p], x.st + 2 * x.ct + x.vpc + (s.LR === p ? 2 : 0) + (s.LA === p ? 2 : 0));
    });
  } }));
  assert.ok(n > 3000);
});
test('de getoonde langste route klopt altijd, ook met weinig wegen', () => {
  partijen(60, 12, (b, D, r) => S.play(b, D, r, 400, { kijk: s => {
    const l = s.P.map((_, p) => route(s.road, s.occ, p)); assert.deepEqual(s.P.map(x => x.lr), l);
    if (s.LR >= 0) { assert.ok(l[s.LR] >= 5); assert.equal(l[s.LR], Math.max(...l)); } else assert.ok(Math.max(...l) < 5 || l.filter(x => x === Math.max(...l)).length > 1);
  } }));
});
test('is de bank te leeg voor iedereen, dan krijgt niemand die grondstof', () => {
  assert.deepEqual(S.deel(3, [2, 2, 0, 0]), [0, 0, 0, 0]);
  assert.deepEqual(S.deel(3, [4, 0, 0, 0]), [3, 0, 0, 0]);
  assert.deepEqual(S.deel(4, [2, 2, 0, 0]), [2, 2, 0, 0]);
});
test('een stand onthoudt of er al een ontwikkelingskaart gespeeld is', () => {
  let ja = 0, nee = 0;
  partijen(200, 13, (b, D, r) => { let voor; const x = S.play(b, D, r, 400, { kijk: s => { voor = s.P.map(q => q.kn); }, stop: i => i.t >= 30 }); if (!x.stand) return; const s = x.stand, k = s.P[s.p].kn > voor[s.p]; assert.equal(s.gespeeld, k); if (k) ja++; else nee++; });
  assert.ok(ja > 3 && nee > 3);
});
test('husselen houdt vast wat jij kan zien en verandert de rest', () => {
  let anders = 0;
  partijen(60, 14, (b, D, r) => {
    const x = S.play(b, D, r, 400, { stop: i => i.t >= 36 }); if (!x.stand) return; const s = x.stand, h = S.hussel(s, r);
    const kaarten = (z, i) => z.P[i].dev.length + z.P[i].fresh.length + z.P[i].vpc;
    assert.deepEqual(h.P[s.p], s.P[s.p]); assert.deepEqual(h.bank, s.bank);
    for (let i = 0; i < 4; i++) { assert.equal(som(h.P[i].hand), som(s.P[i].hand)); assert.equal(kaarten(h, i), kaarten(s, i)); assert.ok(s.pub[i] + h.P[i].vpc < 10); }
    for (let g = 0; g < 5; g++) assert.equal(som(h.P.map(q => q.hand[g])), som(s.P.map(q => q.hand[g])));
    assert.equal(h.deck.length, s.deck.length); if (JSON.stringify(h.P) !== JSON.stringify(s.P)) anders++;
  });
  assert.ok(anders > 30);
});
test('zelfde seed, zelfde partij', () => { const f = () => { const r = S.rng(15), [b, D] = start(r); return S.play(b, D, r); }; assert.deepEqual(f(), f()); });
