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
  function zet(s, v) {
    const S = stand(s), occ = V.occOf(S);
    if (s.klaar || !C.isFree(occ, v)) return false;
    const l = advies(s), g = l[0], i = l.findIndex(x => x.v === v); if (i < 0) return false;
    const pt = punten(l[i].p, g.p);
    let uitleg = i === 0 ? [] : V.waarom(s.b, S[s.me], g.v, v, occ);
    if (i && !uitleg.some(x => !x.startsWith('Jouw'))) uitleg = [...uitleg, S[s.me].length ? 'Het verschil zit in kleine dingen: nummers, ruimte en wat de anderen nog kunnen pakken.' : 'De beste plek laat na de zetten van de anderen een sterker tweede dorp over.'];
    s.zetten.push({ v, p: l[i].p, beste: g.v, pBeste: g.p, rang: i + 1, aantal: l.length, punten: pt, uitleg, top: l.slice(0, 3).map(x => x.v), voor: s.log.slice() });
    s.punten += pt; zetDorp(s, s.me, v); verder(s);
    return true;
  }
  const kans = s => C.win(s.b, stand(s), V.occOf(stand(s)))[s.me];
  // Een sessie is vier borden: elke plaats één keer, of vier keer dezelfde
  const sessie = plaats => plaats === undefined ? C.shuffle([0, 1, 2, 3], Math.random) : Array(4).fill(plaats);
  const M = { spel, zet, advies, punten, oordeel, sessie, stand, kans, MAX };
  if (node) module.exports = M; else root.Sessie = M;
})(typeof self !== 'undefined' ? self : this);
