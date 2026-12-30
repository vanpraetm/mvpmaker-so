/* eslint-disable @typescript-eslint/no-require-imports */
// Aan tafel: van wat /api/catan-foto op de foto ziet naar een bord, en van bord en ronde naar advies.
// Werkt in de browser en in node (voor tests).
(function (root) {
  const node = typeof module !== 'undefined', C = node ? require('./model.js') : root.Catan;
  const SOORT = [...C.RES, 'woestijn'], tel = (a, x) => a.filter(y => y === x).length;
  const open = b => b.res.flatMap((r, i) => r < 0 || (r < 5 && !b.num[i]) ? [i] : []);
  // Vergelijk met wat er in de doos van het basisspel zit
  const telling = b => [
    ...SOORT.map((s, r) => [tel(C.TILES, r), tel(b.res, r), (v, n) => `${v} ${s} verwacht, ${n} gezien`]),
    ...[2, 3, 4, 5, 6, 8, 9, 10, 11, 12].map(x => [tel(C.TOKENS, x), tel(b.num, x), (v, n) => `Nummer ${x} ligt er ${n} keer, verwacht ${v}`]),
  ].filter(([v, n]) => v !== n).map(([v, n, zin]) => zin(v, n)).sort();
  // De twee manieren om het kader te leggen hebben havens op andere hoektegels. Neem de manier die het best past.
  function haven(lijst) {
    const past = draai => C.havens({ draai }).filter(p => lijst.some(x => x.tegel === p.h)).length, draai = past(true) > past(false);
    const rest = C.PORTS.slice(), ports = C.havens({ draai }).map(p => {
      const x = lijst.find(y => y.tegel === p.h), q = x ? (x.soort === '3:1' ? 5 : C.RES.indexOf(x.soort)) : -1;
      if (rest.includes(q)) rest.splice(rest.indexOf(q), 1);
      return q;
    });
    return { draai, ports: ports.map(q => q < 0 ? rest.shift() ?? 5 : q) };
  }
  function lees(r) {
    if (!r?.bord || r.tegels?.length !== 19) return null;
    const res = r.tegels.map(t => SOORT.indexOf(t.soort)), num = r.tegels.map((t, i) => res[i] !== 5 && C.TOKENS.includes(t.nummer) ? t.nummer : 0);
    const b = { res, num, ...haven(r.havens || []) }, occ = Array(54).fill(-1), dorpen = [];
    for (const d of r.dorpen || []) { const v = C.hexes[d.tegel]?.v[d.hoek]; if (v !== undefined && C.isFree(occ, v)) { occ[v] = 0; dorpen.push({ v, kleur: d.kleur || '' }); } }
    return { b, dorpen, open: open(b), telling: telling(b) };
  }
  const verwacht = (ronde, N, ik) => ronde === 1 ? ik : 2 * N - 1 - ik;
  // Dorpen per speler in beurtvolgorde, of null zolang het aantal niet klopt met de ronde
  function stand(dorpen, ronde, N, ik) {
    const mij = dorpen.filter(d => d.mij), rest = dorpen.filter(d => !d.mij), S = Array.from({ length: N }, () => []);
    if (dorpen.length !== verwacht(ronde, N, ik) || mij.length !== ronde - 1) return null;
    S[ik] = mij.map(d => d.v);
    // Wie na jou komt zette in ronde twee al twee dorpen. Zelfde kleur hoort samen; zonder kleur is de verdeling willekeurig.
    const twee = ronde === 2 ? N - 1 - ik : 0, paren = [], over = rest.slice();
    for (const d of rest) { if (paren.length === twee) break; const m = d.kleur && over.includes(d) && over.find(x => x !== d && x.kleur === d.kleur); if (m) { paren.push([d.v, m.v]); over.splice(over.indexOf(d), 1); over.splice(over.indexOf(m), 1); } }
    while (paren.length < twee) paren.push(over.splice(0, 2).map(d => d.v));
    for (let p = 0; p < N; p++) if (p !== ik) { if (ronde === 2 && p > ik) S[p] = paren.shift(); else if (over.length) S[p] = [over.shift().v]; }
    return S;
  }
  // lijst: de uitgespeelde plekken uit speel.js, beste eerst. Zonder lijst blijft het bij de schatting van het model.
  function advies(b, dorpen, ronde, N, ik, lijst) {
    const S = stand(dorpen, ronde, N, ik); if (!S) return null;
    const n = 40, occ = Array(54).fill(-1); S.forEach((s, p) => s.forEach(v => occ[v] = p));
    const top = lijst && lijst.slice(0, 3), l = C.recommend(b, S, top ? { only: top.map(x => x.v), n } : { cands: 16, n });
    return (top ? top.map(x => ({ ...l.find(y => y.v === x.v), p: x.p, echt: x.straks })) : l.slice(0, 3)).map(x => {
      const st = x.echt ? x.echt[0] : Object.entries(x.next).map(([v, k]) => [+v, k / n]).sort((a, c) => c[1] - a[1])[0], f = C.features(b, [...S[ik], x.v], occ);
      return { v: x.v, p: x.p, straks: st ? { v: st[0], kans: st[1] } : null, stippen: f[0] + f[1] + f[2] + f[3] + f[4], soorten: f[5] };
    });
  }
  const M = { SOORT, lees, open, telling, verwacht, stand, advies };
  if (node) module.exports = M; else root.Foto = M;
})(typeof self !== 'undefined' ? self : this);
