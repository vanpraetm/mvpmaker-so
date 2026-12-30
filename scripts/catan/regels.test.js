/* eslint-disable @typescript-eslint/no-require-imports */
// Draaien: node --test scripts/catan/regels.test.js
const test = require('node:test'), assert = require('node:assert');
const G = require('./regels.js'), C = require('../../public/catan/model.js');
// Het voorbeeld uit Tips & Tricks
const b = { res: [0,3,1, 5,2,4,2, 4,0,1,2,4, 2,3,3,0, 0,3,1], num: [6,11,6, 0,4,5,10, 5,12,2,3,8, 4,9,8,11, 3,9,10], ports: [5,1,4,2,3,0,5,5,5] };
const occ = Array(54).fill(-1); [[8], [43, 2], [38, 24], [18, 41]].forEach((s, p) => s.forEach(v => occ[v] = p));

test('dorp 2: het voorbeeld uit de tips klopt', () => {
  assert.deepEqual([31, 25].map(v => [G.punten2(b, occ, 8, v), G.vrij(b, occ, v)]), [[10, 1], [12, 5]]);
  assert.equal(G.dorp2(b, occ, 8), 25);
});
test('dorp 1: drie grondstoffen winnen het van één stip meer', () => {
  const leeg = Array(54).fill(-1), v = G.dorp1(b, leeg), L = C.verts[v].h, st = L.reduce((a, h) => a + C.PIPS[b.num[h]], 0);
  assert.equal(new Set(L.map(h => b.res[h])).size, 3);
  for (const x of C.verts) assert.ok(x.h.reduce((a, h) => a + C.PIPS[b.num[h]], 0) <= st + 2);
});
test('de regels winnen vaker dan enkel stippen tellen', () => { const m = G.meet(250); assert.ok(m.regels.kans > m.stippen.kans, JSON.stringify(m)); });
test('dorp 2: graan, steen en erts die je mist tellen 3, hout en wol 2', () => {
  // Eerste dorp op enkel wol 4. Hout 12, steen 2 en graan 9 geeft 6 stippen + 2 + 3 + 3; erts 5, hout 12 en wol 4 geeft 8 stippen + 3 + 2.
  assert.equal(G.punten2(b, occ, 40, 29), 14); assert.equal(G.punten2(b, occ, 40, 25), 13);
});
