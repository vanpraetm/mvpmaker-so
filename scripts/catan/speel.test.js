/* eslint-disable @typescript-eslint/no-require-imports */
// Draaien: node --test scripts/catan/speel.test.js
const test = require('node:test'), assert = require('node:assert');
const S = require('../../public/catan/speel.js'), C = require('../../public/catan/model.js'), Sim = require('../../public/catan/sim.js');
const r = Sim.rng(21), b = C.randomBoard(r), leeg = [[], [], [], []];

test('uitspelen geeft altijd hetzelfde, ook verdeeld over workers', () => {
  const v = C.recommend(b, leeg, { cands: 3, rnd: r }).map(x => x.v), heel = S.winst(b, leeg, v, 80), a = S.winst(b, leeg, v, 30), z = S.winst(b, leeg, v, 50, 30);
  assert.deepEqual(heel, S.winst(b, leeg, v, 80)); assert.deepEqual(heel, a.map((x, i) => x + z[i]));
});
test('vul zet alle dorpen volgens de afstandsregel en laat staan wat er stond', () => {
  const T = S.vul(b, [[5], [30], [], []], 2, r), v = T.flat();
  assert.equal(v.length, 8); assert.ok(T.every(s => s.length === 2)); assert.equal(T[0][0], 5); assert.equal(T[1][0], 30);
  for (const x of v) for (const n of C.verts[x].n) assert.ok(!v.includes(n));
});
test('zoek houdt de sterkste over en speelt gevraagde plekken even lang uit', async () => {
  const echt = {}, vrij = C.recommend(b, leeg, { cands: 54, rnd: r }), zwak = vrij[vrij.length - 1].v; vrij.forEach((x, i) => echt[x.v] = i === 4 ? .5 : .3 - i * .005);
  const l = await S.zoek(b, leeg, { ook: [zwak], speel: async (p, n) => p.map(v => ({ w: Math.round(n * echt[v]) })) }), vol = S.DIEP.reduce((a, x) => a + x[1], 0);
  assert.ok(echt[l[0].v] >= .28); assert.equal(l[0].n, vol); assert.equal(l.find(x => x.v === zwak).n, vol);
  assert.ok(l.findIndex(x => x.v === zwak) > 8, 'een zwakke eigen plek mag niet stijgen omdat ze langer uitgespeeld is');
  assert.equal(new Set(l.map(x => x.v)).size, vrij.length); l.forEach((x, i) => { if (i) assert.ok(x.p <= l[i - 1].p); });
});
test('zoek stopt netjes als het uitspelen gestopt wordt', async () => assert.equal(await S.zoek(b, leeg, { speel: async () => null }), null));
test('werkt met drie spelers en op een bord zonder woestijn', async () => {
  const c = { ...b, res: b.res.map(x => x === 5 ? 0 : x), num: b.num.map(x => x || 4) };
  assert.ok((await S.zoek(c, [[], [], []], { rondes: [[3, 20]] }))[0].p > 0);
});
test('op een echt bord vindt uitspelen de plek met ruimte die het model mist', async () => {
  const e = { res: [3,2,1, 0,0,2,3, 0,3,0,4,5, 2,3,1,2, 4,4,1], num: [12,9,8, 3,4,4,10, 8,11,6,10,0, 9,2,3,11, 6,5,5], ports: [5,5,4,5,2,5,0,1,3] };
  const op = (...h) => C.verts.find(v => v.h.length === 3 && h.every(x => v.h.includes(x))).id;
  assert.equal((await S.zoek(e, [[op(13, 16, 17)], [op(2, 5, 6)], [], []]))[0].v, op(14, 15, 18));
});
test('onthoud speelt enkel nieuwe plekken en geeft dezelfde uitslag', async () => {
  const v = C.recommend(b, leeg, { cands: 4, rnd: Sim.rng(3) }).map(x => x.v), gevraagd = [], f = S.onthoud(new Map(), async (p, n, van) => { gevraagd.push(p); return S.tel(b, leeg, p, n, van); });
  await f(v.slice(0, 3), 20, 0); assert.deepEqual(await f(v, 20, 0), S.tel(b, leeg, v, 20)); assert.deepEqual(gevraagd, [v.slice(0, 3), [v[3]]]);
  await f(v.slice(0, 1), 20, 20); assert.equal(gevraagd.length, 3, 'andere partijen zijn een nieuwe vraag');
});
test('hetzelfde bord geeft altijd dezelfde lijst', async () => { const k = () => S.zoek(b, leeg, { rondes: [[3, 10]] }); assert.deepEqual(await k(), await k()); });
// Drie borden uit een echte sessie. De app liet je tweede dorp door een vuistregel kiezen en keurde zo goede eerste dorpen af.
// echt: winkans met het beste tweede dorp erbij, apart gemeten met 3.000 partijen op andere dobbelstenen.
const op = (...h) => C.verts.find(v => v.h.length === 3 && h.every(x => v.h.includes(x))).id;
const ECHT = [
  { naam: 'steen 9, erts 5, graan 8', echt: .39, punten: [33, 50], jij: op(14, 15, 18), S: leeg, b: { res: [4,0,2, 3,5,2,1, 3,2,1,2,4, 3,0,1,4, 0,0,3], num: [3,9,11, 5,0,8,4, 6,4,10,2,6, 10,11,9,5, 3,12,8], ports: [1,5,3,4,0,2,5,5,5] } },
  { naam: 'erts 5, hout 5, graan 6', echt: .335, punten: [30, 50], jij: op(5, 6, 10), S: leeg, b: { res: [4,2,2, 3,0,4,0, 3,2,3,3,1, 2,5,1,0, 0,1,4], num: [9,10,8, 8,2,5,5, 11,11,9,6,4, 3,0,10,12, 3,6,4], ports: [2,5,5,5,4,0,5,3,1] } },
  { naam: 'erts 9, steen 6, wol 3', echt: .19, punten: [5, 25], jij: op(1, 4, 5), S: [[op(0, 3, 4)], [op(6, 10, 11)], [op(5, 9, 10)], []], b: { res: [0,4,1, 4,1,2,0, 2,2,4,3,3, 2,1,0,3, 0,5,3], num: [4,9,8, 10,6,3,5, 8,11,10,5,4, 3,6,2,12, 11,0,9], ports: [1,3,5,5,5,5,0,2,4] } },
];
const { punten } = require('../../public/catan/sessie.js');
for (const { naam, echt, punten: [min, max], jij, S: stand, b: bord } of ECHT) test(`een eerste dorp telt met een goed tweede dorp erbij: ${naam}`, { concurrency: true }, async () => {
  const l = await S.zoek(bord, stand, { ook: [jij] }), x = l.find(y => y.v === jij), pt = punten(x.p, l[0].p);
  assert.ok(x.vol && Math.abs(x.straks.reduce((a, y) => a + y[1], 0) - 1) < 1e-9 && x.straks.every(([w]) => w !== jij));
  assert.ok(Math.abs(x.p - echt) < .06, `${x.p} in plaats van ${echt}`); assert.ok(pt >= min && pt <= max, `${pt} punten`);
});
