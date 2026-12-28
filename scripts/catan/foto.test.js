/* eslint-disable @typescript-eslint/no-require-imports */
// node --test scripts/catan/foto.test.js
const test = require('node:test'), assert = require('node:assert');
const F = require('../../public/catan/foto.js'), C = require('../../public/catan/model.js');
const op = (...h) => C.verts.find(v => v.h.length === 3 && h.every(x => v.h.includes(x))).id;
// Een geldig bord zoals de fotoherkenning het teruggeeft
const soorten = 'graan wol steen hout hout wol graan hout graan hout erts woestijn wol graan steen wol erts erts steen'.split(' ');
const cijfers = [12, 9, 8, 3, 4, 4, 10, 8, 11, 6, 10, 0, 9, 2, 3, 11, 6, 5, 5];
const havens = [[0, '3:1'], [1, '3:1'], [6, 'erts'], [11, '3:1'], [15, 'wol'], [17, '3:1'], [16, 'hout'], [12, 'steen'], [3, 'graan']];
const foto = extra => ({ bord: true, tegels: soorten.map((soort, i) => ({ soort, nummer: cijfers[i] })), havens: havens.map(([tegel, soort]) => ({ tegel, soort })), dorpen: [], ...extra });

test('een goede foto wordt een bord dat het rekenmodel begrijpt', () => {
  const { b, open, telling } = F.lees(foto());
  assert.deepEqual(b.res, [3, 2, 1, 0, 0, 2, 3, 0, 3, 0, 4, 5, 2, 3, 1, 2, 4, 4, 1]);
  assert.deepEqual(b.num, cijfers); assert.deepEqual(b.ports, [5, 5, 4, 5, 2, 5, 0, 1, 3]);
  assert.equal(b.draai, false); assert.deepEqual(open, []); assert.deepEqual(telling, []);
  assert.equal(C.recommend(b, [[], [], [], []], { n: 1 }).length, 16);
});

test('geen bord op de foto geeft niets terug', () => {
  assert.equal(F.lees({ bord: false, tegels: [], havens: [], dorpen: [] }), null);
  assert.equal(F.lees(foto({ tegels: foto().tegels.slice(0, 18) })), null);
  assert.equal(F.lees(null), null);
});

test('een onleesbare tegel of een onmogelijk cijfer blijft open voor de speler', () => {
  const f = foto(); f.tegels[2].soort = 'onbekend'; f.tegels[5].nummer = 7; f.tegels[8].nummer = 0;
  assert.deepEqual(F.lees(f).open, [2, 5, 8]);
});

test('een woestijn heeft nooit een cijfer', () => {
  const f = foto(); f.tegels[11].nummer = 4;
  assert.equal(F.lees(f).b.num[11], 0);
});

test('wat niet klopt met de doos wordt gemeld', () => {
  const f = foto(); f.tegels[0].soort = 'wol'; f.tegels[0].nummer = 9;
  assert.deepEqual(F.lees(f).telling, ['4 graan verwacht, 3 gezien', '4 wol verwacht, 5 gezien', 'Nummer 9 ligt er 3 keer, verwacht 2', 'Nummer 12 ligt er 0 keer, verwacht 1'].sort());
});

test('ligt het kader een zesde slag gedraaid, dan schuiven de havens mee', () => {
  const plek = C.havens({ draai: true }).map(p => p.h);
  assert.ok([2, 7, 18].every(h => plek.includes(h)), 'havens op de andere drie hoektegels');
  const { b } = F.lees(foto({ havens: plek.map((tegel, i) => ({ tegel, soort: havens[i][1] })) }));
  assert.equal(b.draai, true); assert.deepEqual(b.ports, [5, 5, 4, 5, 2, 5, 0, 1, 3]);
  // De haven hangt aan zee, dus aan een kust met hoogstens twee tegels
  C.havens(b).forEach(p => p.v.forEach(v => { assert.ok(C.verts[v].h.length < 3); assert.notEqual(C.portOf(b, v), -1); }));
});

test('dorpen op de foto komen op de juiste hoek, dubbels en onmogelijke vallen weg', () => {
  const { dorpen } = F.lees(foto({ dorpen: [{ tegel: 9, hoek: 0, kleur: 'rood' }, { tegel: 4, hoek: 2, kleur: 'rood' }, { tegel: 9, hoek: 1, kleur: 'blauw' }, { tegel: 40, hoek: 1, kleur: 'wit' }] }));
  // Bovenhoek van de middelste tegel raakt tegels 4, 5 en 9
  assert.deepEqual(dorpen, [{ v: op(4, 5, 9), kleur: 'rood' }]);
});

test('de ronde en je plaats bepalen hoeveel dorpen er al staan', () => {
  assert.deepEqual([0, 1, 2, 3].map(ik => F.verwacht(1, 4, ik)), [0, 1, 2, 3]);
  assert.deepEqual([0, 1, 2, 3].map(ik => F.verwacht(2, 4, ik)), [7, 6, 5, 4]);
  assert.deepEqual([0, 1, 2].map(ik => F.verwacht(2, 3, ik)), [5, 4, 3]);
});

test('de dorpen worden verdeeld zoals de beurten liepen', () => {
  const vrij = [op(0, 1, 4), op(2, 5, 6), op(7, 8, 12), op(9, 10, 14), op(13, 16, 17)], d = (v, kleur, mij) => ({ v, kleur, mij });
  assert.equal(F.stand([d(vrij[0])], 1, 4, 2), null, 'een dorp te weinig');
  assert.deepEqual(F.stand([d(vrij[0]), d(vrij[1])], 1, 4, 2), [[vrij[0]], [vrij[1]], [], []]);
  // Tweede ronde als derde: speler 4 zette er al twee. De kleuren zeggen welke bij elkaar horen.
  const S = F.stand([d(vrij[0], 'wit'), d(vrij[1], 'rood'), d(vrij[2], '', true), d(vrij[3], 'wit'), d(vrij[4], 'oranje')], 2, 4, 2);
  assert.deepEqual(S, [[vrij[1]], [vrij[4]], [vrij[2]], [vrij[0], vrij[3]]]);
  assert.equal(F.stand(vrij.map(v => d(v)), 2, 4, 2), null, 'jouw eigen dorp ontbreekt');
});

test('het advies geeft drie vrije plekken, de sterkste eerst', () => {
  const { b } = F.lees(foto()), a = F.advies(b, [], 1, 4, 0);
  assert.equal(a.length, 3); assert.ok(a[0].p >= a[1].p && a[1].p >= a[2].p);
  assert.ok(a[0].straks.v >= 0 && a[0].straks.kans > 0);
  const mijn = { v: a[0].v, mij: true }, rest = [], occ = Array(54).fill(-1); occ[mijn.v] = 0;
  while (rest.length < 3) { const v = C.verts.find(x => C.isFree(occ, x.id)).id; occ[v] = 1; rest.push({ v }); }
  const t = F.advies(b, [mijn, ...rest], 2, 4, 3);
  assert.equal(t.length, 3); t.forEach(x => { assert.ok(C.isFree(occ, x.v)); assert.equal(x.straks, null); });
});
