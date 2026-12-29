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
  const l = await S.zoek(b, leeg, { ook: [zwak], speel: async (p, n) => p.map(v => Math.round(n * echt[v])) }), vol = S.RONDES.reduce((a, x) => a + x[1], 0);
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
  const v = C.recommend(b, leeg, { cands: 4, rnd: Sim.rng(3) }).map(x => x.v), gevraagd = [], f = S.onthoud(new Map(), async (p, n, van) => { gevraagd.push(p); return S.winst(b, leeg, p, n, van); });
  await f(v.slice(0, 3), 20, 0); assert.deepEqual(await f(v, 20, 0), S.winst(b, leeg, v, 20)); assert.deepEqual(gevraagd, [v.slice(0, 3), [v[3]]]);
  await f(v.slice(0, 1), 20, 20); assert.equal(gevraagd.length, 3, 'andere partijen zijn een nieuwe vraag');
});
test('hetzelfde bord geeft altijd dezelfde lijst', async () => { const k = () => S.zoek(b, leeg, { rondes: [[3, 10]] }); assert.deepEqual(await k(), await k()); });
