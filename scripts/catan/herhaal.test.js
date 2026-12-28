/* eslint-disable @typescript-eslint/no-require-imports */
// Draaien: node --test scripts/catan/herhaal.test.js
const test = require('node:test'), assert = require('node:assert');
const H = require('../../public/catan/herhaal.js'), V = require('../../public/catan/vragen.js');
V.laad(require('../../public/catan/zetten.json'));
const maak = id => V.MOMENTEN.find(m => m.id === id).maak();

test('een fout komt terug na 1, 3 en 7 dagen en is dan geleerd', () => {
  let l = H.bij([], { id: 'a', mo: 'weg' }, 100);
  assert.equal(H.vandaag(l, 100).length, 0);
  assert.equal(H.vandaag(l, 101).length, 1);
  l = H.antwoord(l, 'a', true, 101);
  assert.equal(H.vandaag(l, 103).length, 0);
  assert.equal(H.vandaag(l, 104).length, 1);
  l = H.antwoord(l, 'a', true, 104);
  assert.equal(H.vandaag(l, 110).length, 0);
  assert.equal(H.vandaag(l, 111).length, 1);
  assert.deepEqual(H.antwoord(l, 'a', true, 111), []);
});
test('opnieuw fout begint weer bij morgen, ook als je dagen overslaat', () => {
  let l = H.antwoord(H.bij([], { id: 'a' }, 100), 'a', true, 101);
  l = H.antwoord(l, 'a', false, 120);
  assert.equal(H.vandaag(l, 120).length, 0);
  assert.equal(H.vandaag(l, 121).length, 1);
  l = H.antwoord(l, 'a', true, 121);
  assert.equal(H.vandaag(l, 123).length, 0);
});
test('dezelfde puzzel staat er maar één keer in en de lijst blijft beperkt', () => {
  assert.equal(H.bij(H.bij([], { id: 'a' }, 1), { id: 'a' }, 5).length, 1);
  let l = []; for (let i = 0; i < 100; i++) l = H.bij(l, { id: 'p' + i }, i);
  assert.equal(l.length, H.MAX);
  assert.ok(l.some(x => x.id === 'p99'));
});
test('dagnummer springt om op middernacht lokale tijd', () => {
  assert.equal(H.dagnr(new Date(2026, 11, 29, 0, 1)) - H.dagnr(new Date(2026, 11, 28, 23, 59)), 1);
  assert.equal(H.dagnr(new Date(2026, 2, 30, 0, 30)) - H.dagnr(new Date(2026, 2, 28, 23, 30)), 2);
});
test('elke soort puzzel is na bewaren en heropenen dezelfde', () => {
  for (const id of ['eerste', 'laatste', 'weg', 'halfweg', 'rover', 'eind', 'zelf']) {
    const q = maak(id), d = JSON.parse(JSON.stringify(V.pak(q))), r = V.heropen(d);
    assert.equal(r.titel, q.titel, id); assert.deepEqual(r.b, q.b, id); assert.equal(r.me, q.me, id);
    assert.equal(V.sleutel(r), V.sleutel(q), id);
    if (id === 'zelf') {
      const slecht = q.lijst[q.lijst.length - 1].v;
      assert.ok(r.juist(q.lijst[0].v)); assert.equal(r.juist(slecht), q.juist(slecht));
      assert.deepEqual(r.uitleg(slecht), q.uitleg(slecht));
    } else { assert.equal(r.goed, q.goed, id); q.opts.forEach((_, i) => assert.deepEqual(r.uitleg(i), q.uitleg(i), id)); }
  }
  const a = maak('eerste'); assert.equal(V.sleutel(V.schud(a)), V.sleutel(a));
});
