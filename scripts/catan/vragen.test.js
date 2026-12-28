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
