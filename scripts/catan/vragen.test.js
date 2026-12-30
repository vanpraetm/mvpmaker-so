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
// Een bord uit een echte sessie: het tweede dorp (steen 2, wol 3, graan 8) zat ingesloten, maar de uitleg zei niet hoe erg.
const INGESLOTEN = { b: { res: [0,3,1, 5,2,4,2, 4,0,1,2,4, 2,3,3,0, 0,3,1], num: [6,11,6, 0,4,5,10, 5,12,2,3,8, 4,9,8,11, 3,9,10], ports: [5,1,4,2,3,0,5,5,5] }, S: [[8], [43, 2], [38, 24], [18, 41]] };
test('bij je tweede dorp zegt de uitleg hoeveel vrije bouwplekken er op twee wegen liggen', () => {
  const { b, S } = INGESLOTEN, occ = V.occOf(S);
  assert.ok(V.waarom(b, S[0], 29, 31, occ).includes('Meer plaats om te groeien: 3 vrije bouwplekken op twee wegen, tegen 1.'));
  // Wie juist antwoordt ziet dezelfde zin, dus 'jouw plek' mag er niet in staan
  assert.ok(V.waarom(b, S[0], 29, 31, occ).every(x => !/jouw/i.test(x) || x.startsWith('Jouw')));
  assert.ok(!V.waarom(b, S[0], 31, 29, occ).some(x => x.startsWith('Meer plaats')), 'minder plekken is nooit meer plaats');
});
test('bij je eerste dorp noemt de uitleg geen aantal, want daar voorspelt het de winst niet', () => {
  const C = require('../../public/catan/model.js'), { b } = INGESLOTEN, occ = Array(54).fill(-1);
  for (let g = 0; g < 54; g++) for (let f = 0; f < 54; f++) if (g !== f) assert.ok(!V.waarom(b, [], g, f, occ).some(x => x.startsWith('Meer plaats')), `${C.verts[g].id} tegen ${f}`);
});
// Nog een bord uit een echte sessie: geen hout, en de uitleg zei enkel dat hout en steen beter samen passen.
test('bij je tweede dorp zegt de uitleg welke grondstof je nog mist', () => {
  const b = { res: [1,0,4, 5,1,2,0, 2,4,3,3,2, 4,2,0,3, 1,3,0], num: [6,9,11, 0,10,2,5, 3,6,4,4,8, 12,5,11,3, 8,10,9], ports: [5,5,5,4,2,1,3,5,0] }, occ = V.occOf([[29], [42], [24, 14], [2, 44]]);
  const r = V.waarom(b, [42], 13, 25, occ);
  assert.ok(r.includes('Je hebt nog geen hout. De beste plek geeft het wel.'), r.join(' | '));
  assert.ok(!r.some(x => x.startsWith('Hout en steen passen')));
});
test('de uitleg noemt een grondstof enkel als je ze echt mist', () => {
  const C = require('../../public/catan/model.js'), bank = require('../../public/catan/plekken.json').filter(q => q.r === 2 && q.z);
  let n = 0;
  for (const q of bank) {
    const own = q.S[q.me], occ = V.occOf(q.S), g = q.z.reduce((a, x) => x.p > a.p ? x : a), geeft = vs => new Set(vs.flatMap(v => C.verts[v].h.map(h => C.RES[q.b.res[h]])));
    for (const x of q.z) for (const zin of V.waarom(q.b, own, g.v, x.v, occ)) {
      const m = zin.match(/^Je hebt nog geen (.+)\. De beste plek geeft (het|die|ze) wel\.$/); if (!m) continue; n++;
      const l = m[1].split(/, | en /); assert.equal(m[2], l.length > 1 ? 'ze' : l[0] === 'wol' ? 'die' : 'het');
      for (const r of l) { assert.ok(!geeft([...own, x.v]).has(r)); assert.ok(geeft([g.v]).has(r)); }
    }
  }
  assert.ok(n > 20, `${n} keer`);
});
// Bord uit een echte sessie als vierde: je zet je tweede dorp voor de anderen dat doen, en zij bouwen je daarna in.
const LAATST = { b: { res: [2,1,2, 3,3,3,0, 2,1,0,4,1, 4,2,3,0, 5,0,4], num: [6,12,3, 3,9,9,4, 6,11,10,5,8, 11,8,2,4, 0,5,10], ports: [0,5,1,5,5,2,3,5,4] }, h: (...h) => require('../../public/catan/model.js').verts.find(v => v.h.length === 3 && h.every(x => v.h.includes(x))).id };
LAATST.S = [[LAATST.h(5, 6, 10)], [LAATST.h(10, 11, 15)], [LAATST.h(8, 9, 13)]];
test('ruimte telt wat er overblijft nadat iedereen gezet heeft', () => {
  const { b, h, S } = LAATST, own = [h(0, 1, 4)], occ = V.occOf([...S, own]), r = V.waarom(b, own, h(14, 17, 18), h(9, 10, 14), occ);
  assert.ok(r.includes('Meer plaats om te groeien: als iedereen gezet heeft, zijn er nog 4 vrije bouwplekken op twee wegen, tegen 2.'), r.join(' | '));
  assert.deepEqual(r, V.waarom(b, own, h(14, 17, 18), h(9, 10, 14), occ), 'dezelfde stand geeft altijd dezelfde uitleg');
});
test('de zin over schaarste klopt voor wie juist en voor wie fout koos', () => {
  const { b, h, S } = LAATST, r = V.waarom(b, [], h(14, 17, 18), h(0, 1, 4), V.occOf([...S, []]));
  assert.ok(r.includes('Erts is schaars op dit bord: samen 9 stippen. De beste plek geeft er 3, de andere 0.'), r.join(' | '));
});
// Bord uit een echte sessie: graan 8, graan 10 en hout 4 won 23%, maar 47% als niemand de beste plek nam. De uitleg zei enkel "12 tegen 11 stippen".
const GEPAKT = { b: { res: [0,5,2, 3,3,4,1, 2,4,4,0,1, 1,3,0,2, 3,0,2], num: [4,0,2, 10,11,11,6, 8,3,3,9,12, 5,8,5,9, 10,4,6], ports: [4,2,5,5,0,5,5,1,3] } };
GEPAKT.S = [[LAATST.h(9, 13, 14)], [LAATST.h(8, 12, 13)], [LAATST.h(5, 6, 10)], [LAATST.h(14, 17, 18), LAATST.h(3, 7, 8)]];
const PAKZIN = 'Laat je de beste plek liggen, dan bouwt een ander daar, vlak naast jou.';
test('de uitleg waarschuwt als een ander de beste plek naast jou pakt', () => {
  const { b, S } = GEPAKT, h = LAATST.h, r = V.waarom(b, S[2], h(10, 14, 15), h(13, 16, 17), V.occOf(S));
  assert.ok(r.includes(PAKZIN), r.join(' | '));
});
test('geen waarschuwing als na jou niemand meer zet, of als je eigen keuze die plek al blokkeert', () => {
  const C = require('../../public/catan/model.js'), { b, S } = INGESLOTEN; assert.ok(!V.waarom(b, S[0], 29, 31, V.occOf(S)).includes(PAKZIN));
  const g = LAATST.h(10, 14, 15); for (const f of C.verts[g].n) if (C.isFree(V.occOf(GEPAKT.S), f)) assert.ok(!V.waarom(GEPAKT.b, GEPAKT.S[2], g, f, V.occOf(GEPAKT.S)).includes(PAKZIN));
});
