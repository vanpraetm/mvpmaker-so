/* eslint-disable @typescript-eslint/no-require-imports */
// node --test scripts/catan/sessie.test.js
const test = require('node:test'), assert = require('node:assert');
const S = require('../../public/catan/sessie.js'), C = require('../../public/catan/model.js');
const dorpen = s => s.log.map(z => z.p);

test('voor jouw eerste dorp staan de dorpen van wie voor jou komt er al', () => {
  assert.deepEqual(dorpen(S.spel(0)), []);
  assert.deepEqual(dorpen(S.spel(2)), [0, 1]);
  assert.deepEqual(dorpen(S.spel(3)), [0, 1, 2]);
});

test('na jouw eerste dorp spelen de anderen tot je weer aan zet bent', () => {
  const na = { 0: [0, 1, 2, 3, 3, 2, 1], 1: [0, 1, 2, 3, 3, 2], 3: [0, 1, 2, 3] };
  for (const [ik, volgorde] of Object.entries(na)) {
    const s = S.spel(+ik); S.zet(s, S.advies(s)[4].v);
    assert.deepEqual(dorpen(s), volgorde); assert.equal(s.klaar, false);
  }
});

test('na jouw tweede dorp staan alle acht de dorpen er, volgens de afstandsregel', () => {
  for (const ik of [0, 1, 2, 3]) {
    const s = S.spel(ik); S.zet(s, S.advies(s)[0].v); S.zet(s, S.advies(s)[0].v);
    assert.equal(s.klaar, true); assert.deepEqual(dorpen(s), [0, 1, 2, 3, 3, 2, 1, 0]);
    const v = s.log.map(z => z.v); assert.equal(new Set(v).size, 8);
    for (const a of v) for (const n of C.verts[a].n) assert.ok(!v.includes(n));
  }
});

test('een bezette plek of een plek naast een dorp wordt geweigerd', () => {
  const s = S.spel(1), bezet = s.log[0].v;
  assert.equal(S.zet(s, bezet), false); assert.equal(S.zet(s, C.verts[bezet].n[0]), false);
  assert.equal(s.log.length, 1); assert.equal(s.zetten.length, 0);
});

test('punten tellen hoeveel van de best mogelijke winkans je overhoudt', () => {
  assert.equal(S.punten(.30, .30), 50); assert.equal(S.punten(.29, .30), 50);
  assert.equal(S.punten(.219, .30), 25); assert.equal(S.punten(.15, .30), 0); assert.equal(S.punten(.02, .30), 0);
});

test('na een zwak eerste dorp blijft een matig tweede dorp matig', () => {
  assert.equal(S.punten(.02, .04), 0); assert.equal(S.punten(.04, .04), 50);
});

test('feedback per dorp: beste plek, rang, punten en een reden', () => {
  const s = S.spel(0), l = S.advies(s); S.zet(s, l[0].v);
  assert.equal(s.zetten[0].punten, 50); assert.equal(s.zetten[0].rang, 1);
  const m = S.advies(s), slecht = m[m.length - 1]; S.zet(s, slecht.v);
  const z = s.zetten[1];
  assert.equal(z.v, slecht.v); assert.equal(z.beste, m[0].v); assert.equal(z.rang, m.length); assert.equal(z.punten, 0);
  assert.ok(z.uitleg.length > 0 && z.uitleg.every(x => typeof x === 'string' && !/undefined|NaN/.test(x)));
  assert.equal(s.punten, 50);
});

test('een sessie laat je op elke plaats een keer beginnen, telkens op een nieuw bord', () => {
  const r = S.sessie(); assert.deepEqual([...r].sort(), [0, 1, 2, 3]);
  assert.deepEqual(S.sessie(2), [2, 2, 2, 2]);
  assert.notDeepEqual(S.spel(0).b, S.spel(0).b);
});

test('elke zet krijgt een oordeel, van beste zet tot blunder', () => {
  const n = (p, r) => S.oordeel({ punten: p, rang: r }).naam;
  assert.equal(n(50, 1), 'Beste zet'); assert.equal(n(50, 2), 'Uitstekend'); assert.equal(n(38, 3), 'Goed');
  assert.equal(n(25, 7), 'Onnauwkeurig'); assert.equal(n(10, 15), 'Fout'); assert.equal(n(0, 40), 'Blunder');
});
