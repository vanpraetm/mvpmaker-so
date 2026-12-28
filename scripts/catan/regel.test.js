/* eslint-disable @typescript-eslint/no-require-imports */
// Draaien: node --test scripts/catan/regel.test.js
const test = require('node:test'), assert = require('node:assert');
const V = require('../../public/catan/vragen.js'), C = require('../../public/catan/model.js'), Z = require('../../public/catan/zetten.json');
V.laad(Z);
const maak = id => V.MOMENTEN.find(m => m.id === id).maak(), eind = s => Math.max(...s.vp) >= 7;
const zet = ({ b, s, z }) => ({ t: 'zet', b, s, me: s.p, opts: z, goed: z.reduce((g, x, i) => x.p > z[g].p ? i : g, 0) });
const vraag = (goed, fout, s = {}) => ({ t: 'zet', b: Z[0].b, me: 0, s: { ...Z[0].s, p: 0, vp: [4, 4, 4, 4], kn: [0, 0, 0, 0], dev: [], LA: -1, ...s }, opts: [{ k: goed, v: 2 }, { k: fout, v: 4 }], goed: 0 });

test('elke foute keuze krijgt precies één korte regel', () => {
  for (const q of Z.map(zet)) q.opts.forEach((_, i) => { if (i !== q.goed) { const r = V.regel(q, i); assert.ok(r.length > 20 && r.length < 125, r); } });
  for (const id of ['eerste', 'midden', 'laatste', 'weg']) for (let n = 0; n < 6; n++) { const q = maak(id); q.opts.forEach((_, i) => { if (i !== q.goed) assert.ok(V.regel(q, i).length > 20); }); }
  const q = maak('zelf'); assert.ok(V.regel(q, q.lijst[q.lijst.length - 1].v).length > 20);
});
test('de regel past bij de fout', () => {
  assert.match(V.regel(vraag('kaart', 'wacht'), 1), /Bewaren is zelden/);
  assert.match(V.regel(vraag('kaart', 'weg', { vp: [4, 8, 4, 4] }), 1), /eindspel/);
  assert.doesNotMatch(V.regel(vraag('kaart', 'weg'), 1), /eindspel/);
  assert.match(V.regel(vraag('kaart', 'dorp', { kn: [2, 0, 0, 0] }), 1), /twee ridders/);
  assert.match(V.regel(vraag('wacht', 'weg'), 1), /uitzondering/i);
});
test('struikrover: "wie voorstaat" komt alleen als jouw tegel die speler mist', () => {
  let n = 0;
  for (const x of Z.filter(q => q.z[0].k === 'rover')) {
    const q = zet(x), an = [0, 1, 2, 3].filter(p => p !== q.me), top = Math.max(...an.map(p => q.s.vp[p]));
    const raakt = o => C.hexes[o.h].v.some(v => an.includes(q.s.occ[v]) && q.s.vp[q.s.occ[v]] === top);
    q.opts.forEach((o, i) => { if (i !== q.goed && /^Zet de struikrover op wie voorstaat/.test(V.regel(q, i))) { n++; assert.ok(raakt(q.opts[q.goed]) && !raakt(o)); } });
  }
  assert.ok(n > 10);
});
test('na bewaren en heropenen blijft de regel dezelfde', () => {
  for (const id of ['eerste', 'laatste', 'weg', 'halfweg', 'rover', 'zelf']) { const q = maak(id), r = V.heropen(JSON.parse(JSON.stringify(V.pak(q)))), k = id === 'zelf' ? q.lijst[q.lijst.length - 1].v : (q.goed + 1) % q.opts.length; assert.equal(V.regel(r, k), V.regel(q, k)); }
});
test('de puzzelbank steunt de vuistregels', () => {
  const duel = (a, c, f = () => true) => { let w = 0, l = 0; for (const x of Z.filter(q => f(q.s))) { const g = x.z.reduce((m, y) => y.p > m.p ? y : m); for (const y of x.z) if (y !== g) { if (a(g.k) && c(y.k)) w++; if (c(g.k) && a(y.k)) l++; } } return w / (w + l); };
  assert.ok(duel(k => k !== 'wacht', k => k === 'wacht') > .9, 'kopen boven bewaren');
  assert.ok(duel(k => k === 'kaart', k => k === 'weg', eind) > .65, 'eindspel: kaart boven weg');
});
