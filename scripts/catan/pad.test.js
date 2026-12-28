/* eslint-disable @typescript-eslint/no-require-imports */
// Draaien: node --test scripts/catan/pad.test.js
const test = require('node:test'), assert = require('node:assert');
const P = require('../../public/catan/pad.js'), V = require('../../public/catan/vragen.js');
const reeks = (...a) => a.reduce((p, g) => P.antwoord(p, 'dorp1', !!g), {});
const leeg = { les: {}, pad: {}, n: 0 }, af = { klaar: 1, l: [] };

test('het pad loopt van nummers tot startweg', () => {
  assert.deepEqual(P.STAPPEN.map(s => s.id), ['nummers', 'grondstoffen', 'dorp1', 'dorp2', 'weg']);
  assert.equal(P.volgende(leeg).id, 'nummers');
  assert.equal(P.volgende({ ...leeg, les: { nummers: 1 } }).id, 'grondstoffen');
  assert.equal(P.volgende({ ...leeg, les: { nummers: 1, grondstoffen: 1 }, pad: { dorp1: af } }).id, 'dorp2');
  assert.equal(P.volgende({ ...leeg, les: { nummers: 1, grondstoffen: 1 }, pad: { dorp1: af, dorp2: af, weg: af } }), undefined);
});
test('een bordstap is klaar bij 4 juist van je laatste 5', () => {
  assert.ok(!P.klaar({ ...leeg, pad: reeks(1, 1, 1) }, 'dorp1'));
  assert.ok(P.klaar({ ...leeg, pad: reeks(1, 1, 1, 1) }, 'dorp1'));
  assert.ok(P.klaar({ ...leeg, pad: reeks(0, 1, 1, 1, 1) }, 'dorp1'));
  assert.ok(P.klaar({ ...leeg, pad: reeks(0, 0, 0, 1, 1, 0, 1, 1) }, 'dorp1'));
  assert.ok(!P.klaar({ ...leeg, pad: reeks(1, 0, 1, 0, 1, 0, 1, 0, 1) }, 'dorp1'));
});
test('een stap die klaar is, blijft klaar na een fout', () => {
  assert.ok(P.klaar({ ...leeg, pad: reeks(1, 1, 1, 1, 0, 0, 0) }, 'dorp1'));
});
test('nog telt hoeveel je er minstens juist moet hebben', () => {
  assert.equal(P.nog({}, 'dorp1'), 4);
  assert.equal(P.nog(reeks(1, 1, 1, 0), 'dorp1'), 1);
  assert.equal(P.nog(reeks(1, 1, 0, 0), 'dorp1'), 4);
  assert.equal(P.nog(reeks(1, 1, 1, 1), 'dorp1'), 0);
});
test('wie al puzzelde krijgt het pad niet opgedrongen, wie eraan begon houdt het', () => {
  assert.ok(P.actief(leeg));
  assert.ok(!P.actief({ ...leeg, n: 10 }));
  assert.ok(P.actief({ ...leeg, n: 30, pad: reeks(0) }));
  assert.ok(!P.actief({ les: { nummers: 1, grondstoffen: 1 }, pad: { dorp1: af, dorp2: af, weg: af }, n: 3 }));
});
test('elke bordstap geeft puzzels van de juiste soort en een bestaand spelmoment', () => {
  const ids = V.MOMENTEN.map(m => m.id);
  for (const s of P.STAPPEN.filter(s => s.maak)) for (let i = 0; i < 12; i++) {
    const q = s.maak(); assert.ok(ids.includes(s.mo(q)));
    if (s.id === 'weg') assert.equal(q.t, 'weg');
    else { assert.equal(q.t, 'plek'); assert.match(q.titel, s.id === 'dorp1' ? /eerste dorp/ : /tweede dorp/); }
  }
  for (const s of P.STAPPEN.filter(s => !s.maak)) assert.ok(V.LESSEN.some(l => l.id === s.id));
});
