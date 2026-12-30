/* eslint-disable @typescript-eslint/no-require-imports */
// Draaien: node --test scripts/catan/vragen.test.js
const test = require('node:test'), assert = require('node:assert');
const V = require('../../public/catan/vragen.js');
const q = (p, naam) => ({ t: 'plek', naam, opts: [{ p: .3 }, { p: .3 - p }], goed: 0, uitleg: i => ['uitleg ' + i] });

test('passend kiest de puzzel die het dichtst bij je rating ligt', () => {
  const rij = [q(.02, 'moeilijk'), q(.16, 'makkelijk'), q(.09, 'midden')], maak = () => { let i = 0; return () => rij[i++]; };
  assert.equal(V.passend(maak(), 750).naam, 'makkelijk');
  assert.equal(V.passend(maak(), 1100).naam, 'midden');
  assert.equal(V.passend(maak(), 1500).naam, 'moeilijk');
});
test('een foute puzzel komt na drie andere terug, en maar één keer', () => {
  const f = V.fouten(), x = q(.1, 'fout');
  f.bij(x, 'rover', 4);
  assert.equal(f.haal(5), null);
  assert.equal(f.haal(6), null);
  const t = f.haal(7);
  assert.equal(t.q, x); assert.equal(t.mo, 'rover');
  assert.equal(f.haal(8), null);
});
test('schud houdt het juiste antwoord en de uitleg bij de juiste optie', () => {
  const x = { t: 'zet', opts: ['a', 'b', 'c'], goed: 1, uitleg: i => ['uitleg ' + 'abc'[i]] };
  for (let n = 0; n < 30; n++) {
    const y = V.schud(x);
    assert.equal(y.opts[y.goed], 'b');
    y.opts.forEach((o, i) => assert.deepEqual(y.uitleg(i), ['uitleg ' + o]));
  }
  assert.deepEqual(x.opts, ['a', 'b', 'c']);
});
test('de bank met startpuzzels: elk antwoord wint duidelijk, is te bouwen en heeft een uitleg', () => {
  const P = require('../../public/catan/plekken.json'), C = require('../../public/catan/model.js'); V.laadPlekken(P);
  assert.ok(P.length > 100);
  for (const x of P) {
    const occ = V.occOf(x.S); assert.equal(x.S.length, 4);
    if (x.l) { assert.ok(x.l[0].p - x.l[4].p >= .03 - 1e-9); assert.equal(x.l.length, C.verts.filter(v => C.isFree(occ, v.id) && v.h.some(h => x.b.res[h] < 5)).length); continue; }
    const p = x.z.map(o => o.p).sort((a, b) => b - a); assert.ok(p[0] - p[1] >= (x.van === undefined ? .049 : .024) - 1e-9, JSON.stringify(p));
    if (x.van === undefined) assert.ok(x.z.every(o => C.isFree(occ, o.v))); else { assert.equal(occ[x.van], x.me); const b = x.z.reduce((a, o) => o.p > a.p ? o : a); assert.equal(b.m, Math.max(...x.z.map(o => o.m))); }
  }
});
test('puzzels op niveau slaan geen puzzels uit de bank over', () => {
  const n = require('../../public/catan/plekken.json').filter(x => x.r === 1 && x.me === 0 && !x.l).length, zien = new Set();
  for (let i = 0; i < n * 2; i++) zien.add(V.sleutel(V.passend(() => V.plek(1, 0), 1000)));
  assert.ok(zien.size > n / 2, `${zien.size} van ${n}`);
});
