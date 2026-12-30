/* eslint-disable */
// node plekken.js <seed> <seconden> [zelf|weg] -> JSON-regels met startpuzzels voor public/catan/plekken.json
// Het model stelt een puzzel voor, de bots spelen elke optie uit. Hij blijft enkel over als het antwoord ook uitgespeeld
// duidelijk wint, ook tegen bots met een andere speelstijl. De uitleg uit het model klopt dan met wat er gebeurt.
const Sim = require('../../public/catan/sim.js');
const [, , seed, sec, soort] = process.argv, r = Sim.rng(+seed * 32452843), eind = Date.now() + sec * 1000; Math.random = r; // voor vragen.js laadt, zodat een seed altijd dezelfde puzzels geeft
const V = require('../../public/catan/vragen.js'), S = require('../../public/catan/speel.js');
const { OUD, STIJL } = Sim, ANDERS = [OUD, { ...STIJL, kaart: STIJL.kaart * 1.5, route: STIJL.route * 1.4 }, { ...STIJL, dorp: STIJL.dorp * 1.4, stad: STIJL.stad * 1.3, kaart: STIJL.kaart * .7 }];
const ronde = q => q.S[q.me].length + 1, rond = x => +x.toFixed(3);
(async () => {
  while (Date.now() < eind) {
    if (soort === 'zelf') {
      const q = V.maakZelf(), l = await S.zoek(q.b, q.S, { rondes: q.S[q.me].length ? [[16, 150], [8, 250], [5, 800]] : [[16, 200, 10], [8, 600, 8], [5, 800, 3], [5, 800, 1]] });
      if (l[0].p - l[4].p < .03) continue; // anders is bijna alles goed
      console.log(JSON.stringify({ b: q.b, S: q.S, me: q.me, r: ronde(q), l: l.map(x => ({ v: x.v, p: rond(x.p) })) })); continue;
    }
    if (soort === 'weg') { // de uitleg telt stippen, dus enkel puzzels waar de kant met de meeste stippen ook uitgespeeld wint
      const q = V.maakWeg(), g = q.goed, S4 = q.S, speel = (n, van, st) => q.opts.map(x => { let w = 0; for (let i = van; i < van + n; i++) if (Sim.play(q.b, S4, Sim.rng(i * 7919 + 1), 400, { weg: { [q.van]: x.e }, ...(st ? { stijl: S4.map((_, p) => p === q.me ? STIJL : st) } : {}) }).w === q.me) w++; return w; });
      const beter = (w, n, d) => w.every((x, i) => i === g || (w[g] - x) / n >= d);
      if (!beter(speel(200, 0), 200, .01)) { console.error('x model'); continue; }
      const w = speel(2000, 1000); if (!beter(w, 2000, .025)) { console.error('x klein'); continue; }
      if (ANDERS.some(st => !beter(speel(500, 5000, st), 500, 0))) { console.error('x stijl'); continue; }
      console.log(JSON.stringify({ b: q.b, S: S4, me: q.me, van: q.van, z: q.opts.map((x, i) => ({ ...x, p: rond(w[i] / 2000) })) })); continue;
    }
    const q = V.maakPlek(r() < .5 ? 1 : 2, r() * 4 | 0), v = q.opts.map(x => x.v), g = q.goed, ok = (w, n, d) => w.every((x, i) => i === g || (w[g] - x) / n >= d);
    if (v.some((_, i) => i !== g && !q.uitleg(i).some(x => !x.startsWith('Jouw')))) continue; // zonder reden valt er niets te leren
    // Een eerste dorp telt met het tweede dorp dat er het best bij past, niet met wat het model toevallig kiest
    const na = q.S[q.me].length ? undefined : S.vervolg(q.b, q.S, v, undefined, 20000);
    if (!ok(S.winst(q.b, q.S, v, 150, 0, undefined, na), 150, .02)) { console.error('x model'); continue; }
    const w = S.winst(q.b, q.S, v, 1200, 1000, undefined, na); if (!ok(w, 1200, .05)) { console.error('x klein'); continue; }
    if (ANDERS.some(st => !ok(S.winst(q.b, q.S, v, 400, 5000, st, na), 400, .02))) { console.error('x stijl'); continue; }
    console.log(JSON.stringify({ b: q.b, S: q.S, me: q.me, r: ronde(q), z: v.map((x, i) => ({ v: x, p: rond(w[i] / 1200) })) }));
  }
})();
