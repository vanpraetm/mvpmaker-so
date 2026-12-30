/* eslint-disable @typescript-eslint/no-require-imports */
// node --test scripts/catan/sessie.test.js
const test = require('node:test'), assert = require('node:assert');
const S = require('../../public/catan/sessie.js'), C = require('../../public/catan/model.js'), Speel = require('../../public/catan/speel.js');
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

// Bord uit een echte sessie: jij bent derde, de beste plek pakt beide vrije steentegels en laat een beter tweede dorp over
// Het model schat hout 8, graan 11, wol 9 hoger in. Uitgespeeld wint steen 3, wol 11, steen 5:
// vandaar kan je nog naar erts 5, steen 5 met haven, terwijl een dorp op steen 3, erts 5, steen 5 die plek zelf blokkeert.
const voorbeeld = async () => {
  const b = { res: [3,2,1, 0,0,2,3, 0,3,0,4,5, 2,3,1,2, 4,4,1], num: [12,9,8, 3,4,4,10, 8,11,6,10,0, 9,2,3,11, 6,5,5], ports: [5,5,4,5,2,5,0,1,3] };
  const op = (...h) => C.verts.find(v => v.h.length === 3 && h.every(x => v.h.includes(x))).id;
  const S0 = [[op(13, 16, 17)], [op(2, 5, 6)], [], []];
  const lijst = await Speel.zoek(b, S0);
  return { op, s: { b, me: 2, log: [{ p: 0, v: S0[0][0] }, { p: 1, v: S0[1][0] }], zetten: [], punten: 0, klaar: false, lijst } };
};
test('na een zwakker eerste dorp zie je welk tweede dorp je mag verwachten, bij jou en bij de beste plek', async () => {
  const { op, s } = await voorbeeld();
  S.zet(s, op(9, 10, 14));
  const z = s.zetten[0];
  assert.equal(z.beste, op(14, 15, 18));
  assert.equal(z.straks.beste.v, op(4, 8, 9)); // hout 4, graan 11, hout 6
  assert.ok(z.straks.beste.kans > .6 && z.straks.beste.kans <= 1);
  assert.ok(C.isFree(Array.from({ length: 54 }, (_, v) => [op(13, 16, 17), op(2, 5, 6), op(9, 10, 14)].includes(v) ? 0 : -1), z.straks.jij.v));
  assert.ok(z.uitleg.length > 0 && z.uitleg.every(x => !x.includes('laat na de zetten van de anderen')));
  assert.ok(z.uitleg.some(x => /\d/.test(x)), z.uitleg.join(' | '));
});
test('bij de beste zet en bij het tweede dorp is er geen verwachting', async () => {
  const { op, s } = await voorbeeld();
  S.zet(s, op(14, 15, 18));
  assert.equal(s.zetten[0].straks, null);
  const l = S.advies(s); S.zet(s, l[l.length - 1].v);
  assert.equal(s.zetten[1].straks, null);
});

test('als vierde zet je twee dorpen na elkaar en telt de volgorde niet', () => {
  const basis = S.spel(3), kopie = () => ({ ...basis, log: basis.log.slice(), zetten: [], lijst: null });
  const l = S.advies(basis), goed = l[0].v, slecht = l[l.length - 1].v;
  const a = kopie(), b = kopie();
  S.zet(a, slecht); S.zet(a, goed); S.zet(b, goed); S.zet(b, slecht);
  // Je sterkste dorp wordt eerst beoordeeld, het andere als aanvulling daarop
  assert.equal(a.zetten[0].v, goed); assert.equal(a.zetten[1].v, slecht);
  assert.ok(a.zetten[0].punten >= 45, `kreeg ${a.zetten[0].punten}`);
  assert.ok(Math.abs(a.punten - b.punten) <= 8, `${a.punten} tegen ${b.punten}`);
  assert.equal(a.punten, a.zetten[0].punten + a.zetten[1].punten);
  // Het bord zelf houdt de dorpen waar jij ze zette
  assert.deepEqual(a.log.filter(z => z.p === 3).map(z => z.v), [slecht, goed]);
});
test('bij een eerste dorp staat de reden met je tweede dorp erbij voorop, met de grondstof die knelt', () => {
  const b = { res: [2,1,2, 3,3,3,0, 2,1,0,4,1, 4,2,3,0, 5,0,4], num: [6,12,3, 3,9,9,4, 6,11,10,5,8, 11,8,2,4, 0,5,10], ports: [0,5,1,5,5,2,3,5,4] };
  const h = (...x) => C.verts.find(v => v.h.length === 3 && x.every(y => v.h.includes(y))).id, jij = h(0, 1, 4), best = h(14, 17, 18), ander = h(3, 7, 8);
  const s = { b, me: 3, zetten: [], punten: 0, klaar: false, log: [h(5, 6, 10), h(10, 11, 15), h(8, 9, 13)].map((v, p) => ({ p, v })), lijst: [{ v: best, p: .351, straks: [[ander, 1]] }, { v: jij, p: .188, straks: [[best, 1]] }] };
  S.zet(s, jij); const u = s.zetten[0].uitleg;
  assert.equal(u[0], 'Jouw plek heeft meer stippen (10 tegen 8), maar stippen zijn niet alles.');
  assert.equal(u[1], 'Met je tweede dorp erbij geeft de beste plek 2 stippen steen, die van jou 1. Zonder steen bouw je geen wegen of dorpen.', u.join(' | '));
});
