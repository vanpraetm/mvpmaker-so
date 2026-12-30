/* eslint-disable @typescript-eslint/no-require-imports */
// Sessies: jij zet je twee startdorpen op een vrij bord, de anderen zetten rond jou. Werkt in de browser en in node (voor tests).
(function (root) {
  const node = typeof module !== 'undefined', C = node ? require('./model.js') : root.Catan, V = node ? require('./vragen.js') : root.Vragen;
  const N = 4, volgorde = C.order(N), MAX = 50;
  const stand = s => { const S = Array.from({ length: N }, () => []); s.log.forEach(z => S[z.p].push(z.v)); return S; };
  const zetDorp = (s, p, v) => { s.log.push({ p, v }); s.lijst = null; };
  // Laat de anderen zetten tot jij aan de beurt bent of tot alles staat
  function verder(s) {
    while (s.log.length < 2 * N && volgorde[s.log.length] !== s.me) { const p = volgorde[s.log.length]; zetDorp(s, p, V.tegenzet(s.b, stand(s), p)); }
    s.klaar = s.log.length === 2 * N;
    return s;
  }
  const spel = me => verder({ b: C.randomBoard(), me, log: [], zetten: [], punten: 0, klaar: false, lijst: null });
  // Alle vrije plekken voor jouw volgende dorp, beste eerst
  const advies = s => s.lijst || (s.lijst = C.recommend(s.b, stand(s), { cands: 54, n: 6 }));
  // Punten volgen het deel van de beste winkans dat je overhoudt: 96% of meer is vol, de helft of minder is 0.
  // Relatief, want na een zwak eerste dorp zijn alle winkansen klein.
  const punten = (p, beste) => Math.round(MAX * Math.min(1, Math.max(0, (p / beste - .5) / .46)));
  // Oordeel zoals bij een schaakanalyse
  const OORDEEL = [[45, 'Uitstekend', '!', '#5cc2ae'], [33, 'Goed', '✓', '#9cc98a'], [18, 'Onnauwkeurig', '?!', '#f2c94c'], [5, 'Fout', '?', '#f2994a'], [0, 'Blunder', '??', '#f0705c']];
  const oordeel = z => { const [, naam, teken, kleur] = z.rang === 1 ? [0, 'Beste zet', '★', '#7ed06a'] : OORDEEL.find(o => z.punten >= o[0]); return { naam, teken, kleur }; };
  // Wat blijft er over na een eerste dorp, bij jouw plek en bij de beste? Komt uit de uitgespeelde partijen; zonder die speelt het model de plaatsing vaker uit:
  // het meest gekozen tweede dorp, en het gemiddelde van beide dorpen samen.
  function vooruit(s, S, occ, jij, beste) {
    const echt = v => advies(s).find(x => x.v === v)?.straks, l = echt(jij) && echt(beste) ? null : C.recommend(s.b, S, { only: [jij, beste], n: 40 }), kijk = v => {
      const nx = !l ? echt(v) : Object.entries(l.find(x => x.v === v).next).map(([w, k]) => [+w, k / 40]).sort((x, y) => y[1] - x[1]);
      const gem = C.FEAT.map(() => 0); nx.forEach(([w, k]) => C.features(s.b, [v, w], occ).forEach((x, i) => gem[i] += x * k));
      return { v: nx[0][0], kans: nx[0][1], gem };
    };
    return { jij: kijk(jij), beste: kijk(beste) };
  }
  // kern: een echt verschil, dat komt vooraan in de uitleg. Anders is het een slotzin.
  function waaromStraks({ jij, beste }) {
    const F = jij.gem, G = beste.gem, W = C.W, som = x => x[0] + x[1] + x[2] + x[3] + x[4], eg = x => x[3] + x[4], r = Math.round, knelt = F[0] < F[1] ? 0 : 1;
    const zin = [
      [C.STIP, som, 'stippen', ''], [.025, eg, 'stippen op erts en graan', ' Dat betaalt steden.'], [W[5], x => x[5], 'soorten grondstoffen', ''],
      [W[6], x => x[6], 'verschillende nummers', ''],
    ].map(([w, f, naam, slot]) => [(f(G) - f(F)) * w, r(f(G)) > r(f(F)) && `Met je tweede dorp erbij geeft de beste plek ${r(f(G))} ${naam}, die van jou ${r(f(F))}.${slot}`]).concat([
      // Hout en steen: noem die van de twee waar jij het minst van hebt, want die houdt je tegen
      [(G[9] - F[9]) * W[9], r(G[9]) > r(F[9]) && `Met je tweede dorp erbij geeft de beste plek ${r(G[knelt])} ${r(G[knelt]) === 1 ? 'stip' : 'stippen'} ${C.RES[knelt]}, die van jou ${r(F[knelt])}. Zonder ${C.RES[knelt]} bouw je geen wegen of dorpen.`],
    ]).filter(x => x[1] && x[0] > .04).sort((x, y) => y[0] - x[0])[0];
    if (!zin && r(som(F)) > r(som(G))) return { zin: `Met je tweede dorp erbij kom jij gemiddeld op ${r(som(F))} stippen, de beste plek op ${r(som(G))}. Die van jou zijn minder goed verdeeld.` };
    return zin ? { zin: zin[1], kern: true } : { zin: `Met je tweede dorp erbij komen beide plekken op ongeveer ${r(som(G))} stippen. Het verschil zit in de verdeling en in de ruimte om te groeien.` };
  }
  // Neem de uitgespeelde lijst over (zie speel.js) in plaats van de schatting van het model
  const verrijk = (s, lijst) => { if (lijst) s.lijst = lijst; };
  // Als laatste telt de volgorde van je twee dorpen niet. Voor de omgekeerde volgorde is ook een uitgespeelde lijst nodig:
  // geeft de stand met enkel dorp v erop, waarna s.na[v] de lijst voor je andere dorp wordt.
  const omgekeerd = (s, v) => { const S = Array.from({ length: N }, () => []); s.zetten[0].voor.forEach(z => S[z.p].push(z.v)); S[s.me].push(v); return S; };
  function zet(s, v) {
    const S = stand(s), occ = V.occOf(S);
    if (s.klaar || !C.isFree(occ, v)) return false;
    const l = advies(s), g = l[0], i = l.findIndex(x => x.v === v); if (i < 0) return false;
    const pt = punten(l[i].p, g.p);
    let uitleg = i === 0 ? [] : V.waarom(s.b, S[s.me], g.v, v, occ);
    const straks = i && !S[s.me].length ? vooruit(s, S, occ, v, g.v) : null;
    if (straks) { const { zin, kern } = waaromStraks(straks), k = !kern ? uitleg.length : uitleg[0]?.startsWith('Jouw') ? 1 : 0; uitleg = [...uitleg.slice(0, k), zin, ...uitleg.slice(k)]; }
    else if (i && !uitleg.some(x => !x.startsWith('Jouw'))) uitleg = [...uitleg, 'Op papier schelen ze weinig, maar uitgespeeld wint de beste plek vaker. Het zit in nummers, ruimte en wat de anderen nog kunnen pakken.'];
    if (!s.zetten.length) s.eerste = l;
    s.zetten.push({ v, p: l[i].p, beste: g.v, pBeste: g.p, rang: i + 1, aantal: l.length, punten: pt, uitleg, straks, top: l.slice(0, 3).map(x => x.v), voor: s.log.slice() });
    s.punten += pt; zetDorp(s, s.me, v);
    if (!s.vast && s.zetten.length === 2 && s.me === N - 1) besteVolgorde(s);
    if (!s.vast) verder(s);
    return true;
  }
  // Als laatste zet je beide dorpen na elkaar, dus de volgorde mag niets uitmaken. Je sterkste dorp wordt eerst
  // beoordeeld en het andere als aanvulling daarop, tenzij de omgekeerde volgorde je duidelijk meer oplevert.
  function besteVolgorde(s) {
    const [a, b] = s.zetten, plek = v => s.eerste.findIndex(x => x.v === v), [sterk, zwak] = plek(a.v) <= plek(b.v) ? [a.v, b.v] : [b.v, a.v];
    const speel = (x, y) => { const t = { b: s.b, me: s.me, log: a.voor.slice(), zetten: [], punten: 0, klaar: false, lijst: s.eerste, vast: true }; zet(t, x); if (s.na?.[x]) t.lijst = s.na[x]; zet(t, y); return t; };
    const [t, om] = [speel(sterk, zwak), speel(zwak, sterk)], k = om.punten > t.punten + 5 ? om : t;
    s.zetten = k.zetten; s.punten = k.punten;
  }
  const kans = s => C.win(s.b, stand(s), V.occOf(stand(s)))[s.me];
  // Een sessie is vier borden: elke plaats één keer, of vier keer dezelfde
  const sessie = plaats => plaats === undefined ? C.shuffle([0, 1, 2, 3], Math.random) : Array(4).fill(plaats);
  const M = { spel, zet, verrijk, omgekeerd, advies, punten, oordeel, sessie, stand, kans, MAX };
  if (node) module.exports = M; else root.Sessie = M;
})(typeof self !== 'undefined' ? self : this);
