// Bordtopologie + basisgegevens van Catan. Gedeeld door simulatie (node) en pagina (browser).
(function (root) {
  const RES = ['hout', 'steen', 'wol', 'graan', 'erts'];           // index 0..4, woestijn = 5
  const PIPS = [0, 0, 1, 2, 3, 4, 5, 0, 5, 4, 3, 2, 1];
  const hexes = [], verts = [], edges = [], vk = {}, ek = {};
  const rows = [3, 4, 5, 4, 3], S3 = Math.sqrt(3);
  rows.forEach((n, r) => { for (let i = 0; i < n; i++) hexes.push({ id: hexes.length, x: (i - (n - 1) / 2) * S3, y: (r - 2) * 1.5, v: [] }); });
  for (const h of hexes) {
    for (let k = 0; k < 6; k++) { // 0 = top, met de klok mee
      const a = (-90 + 60 * k) * Math.PI / 180, x = h.x + Math.cos(a), y = h.y + Math.sin(a), key = x.toFixed(2).replace('-0.00', '0.00') + ',' + y.toFixed(2).replace('-0.00', '0.00');
      if (!(key in vk)) { vk[key] = verts.length; verts.push({ id: verts.length, x, y, h: [], n: [], e: [] }); }
      h.v.push(vk[key]); verts[vk[key]].h.push(h.id);
    }
    h.e = [];
    for (let k = 0; k < 6; k++) { // zijde k: hoek k -> k+1 (0=NO,1=O,2=ZO,3=ZW,4=W,5=NW)
      const a = h.v[k], b = h.v[(k + 1) % 6], key = Math.min(a, b) + '-' + Math.max(a, b);
      if (!(key in ek)) { ek[key] = edges.length; edges.push({ id: edges.length, a, b }); verts[a].n.push(b); verts[b].n.push(a); verts[a].e.push(edges.length - 1); verts[b].e.push(edges.length - 1); }
      h.e.push(ek[key]);
    }
  }
  const adj = hexes.map(h => hexes.filter(o => o !== h && o.v.filter(v => h.v.includes(v)).length === 2).map(o => o.id));
  // Havenplaatsen op het standaardkader, met de klok mee vanaf linksboven: [tegel, zijde]
  const portAt = [[0, 5], [1, 0], [6, 0], [11, 1], [15, 2], [17, 2], [16, 3], [12, 4], [3, 4]].map(([h, k]) => ({ h, k, v: [hexes[h].v[k], hexes[h].v[(k + 1) % 6]] }));
  // Leg je het kader een zesde slag gedraaid (bv. omdat je van een andere kant kijkt), dan liggen de havens hier
  const draaiHex = i => { const { x, y } = hexes[i], X = x / 2 - y * S3 / 2, Y = x * S3 / 2 + y / 2; return hexes.find(h => Math.hypot(h.x - X, h.y - Y) < .01).id; };
  const portAtDraai = portAt.map(p => { const h = draaiHex(p.h), k = (hexes[p.h].v.indexOf(p.v[0]) + 1) % 6; return { h, k, v: [hexes[h].v[k], hexes[h].v[(k + 1) % 6]] }; });
  const havens = b => b.draai ? portAtDraai : portAt;
  const TILES = [0,0,0,0,1,1,1,2,2,2,2,3,3,3,3,4,4,4,5], TOKENS = [2,3,3,4,4,5,5,6,6,8,8,9,9,10,10,11,11,12];
  const PORTS = [5,5,5,5,0,1,2,3,4]; // 5 = 3:1
  function shuffle(a, rnd) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function randomBoard(rnd) {
    rnd = rnd || Math.random;
    const res = shuffle(TILES, rnd); let num;
    do { const t = shuffle(TOKENS, rnd); num = res.map(r => r === 5 ? 0 : t.pop()); }
    while (num.some((n, i) => PIPS[n] === 5 && adj[i].some(j => PIPS[num[j]] === 5)));
    return { res, num, ports: shuffle(PORTS, rnd) };
  }
  function portOf(b, v) { const i = havens(b).findIndex(p => p.v.includes(v)); return i < 0 ? -1 : b.ports[i]; }
  // Kenmerken van een set dorpen
  const FEAT = ['p_hout','p_steen','p_wol','p_graan','p_erts','soorten','getallen','haven31','haven21','bouwpaar','stadpaar','ruimte','schaars'];
  // Alles wat per bord vastligt, één keer uitgerekend: per hoekpunt de stippen, de haven en de tegels met hun grondstof.
  // Roep dit opnieuw aan als het bord wijzigt; er wordt niets onthouden.
  function prep(b) {
    const pv = new Array(54).fill(0), port = new Array(54).fill(-1), T = [0,0,0,0,0], land = verts.map(() => []);
    havens(b).forEach((p, i) => { for (const v of p.v) port[v] = b.ports[i]; });
    for (const h of hexes) { const r = b.res[h.id], s = PIPS[b.num[h.id]]; if (r < 5) T[r] += s; for (const v of h.v) { pv[v] += s; if (r < 5) land[v].push({ h: h.id, r, s, n: b.num[h.id] }); } }
    return { pv, port, T, land };
  }
  // Plekken op precies twee wegen
  const ver = verts.map(v => v.n.flatMap(w => verts[w].n.filter(x => x !== v.id)));
  // Beste vrije bouwplek op 2 wegen van elk dorp (in stippen), gemiddeld
  function room(k, vs, occ) {
    let s = 0;
    for (const v of vs) {
      let m = 0;
      zoek: for (const x of ver[v]) {
        if (k.pv[x] <= m || occ[x] >= 0 || vs.includes(x)) continue;
        for (const n of verts[x].n) if (occ[n] >= 0 || vs.includes(n)) continue zoek;
        m = k.pv[x];
      }
      s += m;
    }
    return s / vs.length;
  }
  function features(b, vs, occ, k = prep(b)) {
    const p = [0,0,0,0,0], T = k.T; let nums = 0, ports = 0, getallen = 0, soorten = 0, sch = 0, p21 = 0; // nums en ports: één bit per nummer of haven
    for (const v of vs) { for (const x of k.land[v]) { p[x.r] += x.s; nums |= 1 << x.n; } if (k.port[v] >= 0) ports |= 1 << k.port[v]; }
    for (; nums; nums &= nums - 1) getallen++;
    // Aandeel in alles wat het bord van een grondstof geeft: een stip op schaarse steen is meer waard dan op ruime wol
    for (let r = 0; r < 5; r++) { if (p[r]) soorten++; if (T[r]) sch += p[r] / T[r]; if (ports >> r & 1) p21 += p[r]; }
    return [p[0], p[1], p[2], p[3], p[4], soorten, getallen, ports >> 5 & 1, p21, Math.min(p[0], p[1]), Math.min(p[3], p[4]), room(k, vs, occ), sch];
  }
  // Gewichten uit 320.000 gesimuleerde partijen met de afgestelde bots (gen.js, fit.js), zelfde volgorde als FEAT
  const W = [0.0883, 0.0885, 0.0897, 0.1153, 0.0837, 0.2870, 0.0764, 0.1540, 0.0479, 0.0753, 0.0884, 0.1060, 1.0846];
  const STIP = (W[0] + W[1] + W[2] + W[3] + W[4]) / 5 + W[12] * 5 / 58; // wat één stip gemiddeld weegt; een bord heeft er 58
  const util = (b, vs, occ, k) => { const f = features(b, vs, occ, k); let s = 0; for (let i = 0; i < 13; i++) s += f[i] * W[i]; return s; };
  const isFree = (occ, v) => { if (occ[v] >= 0) return false; for (const n of verts[v].n) if (occ[n] >= 0) return false; return true; };
  const order = N => [...Array(N).keys(), ...[...Array(N).keys()].reverse()];
  function win(b, S, occ, k = prep(b)) { const u = S.map(s => Math.exp(util(b, s, occ, k))), z = u.reduce((a, c) => a + c, 0); return u.map(x => x / z); }
  // S: dorpen per speler (in beurtvolgorde). Speelt de rest van de plaatsing n keer uit met licht wisselende tegenstanders
  // en geeft per kandidaat de gemiddelde geschatte winkans van de speler die nu aan zet is.
  // only: reken enkel deze plekken door. c.next telt welk volgend dorp de speler zelf daarna koos.
  function recommend(b, S, opt) {
    const { cands = 16, n = 10, rnd = Math.random, only } = opt || {}, N = S.length, seq = order(N), at = S.reduce((a, s) => a + s.length, 0);
    if (at >= 2 * N) return [];
    const me = seq[at], occ0 = new Array(54).fill(-1), k = prep(b); S.forEach((s, p) => s.forEach(v => occ0[v] = p));
    const list = verts.map(v => v.id).filter(v => isFree(occ0, v) && (!only || only.includes(v)) && verts[v].h.some(h => b.res[h] < 5)).map(v => ({ v, u: util(b, [...S[me], v], occ0, k) })).sort((x, y) => y.u - x.u).slice(0, cands);
    const noise = Array.from({ length: n }, () => Array.from({ length: 54 }, () => rnd() * .5));
    for (const c of list) {
      c.p = 0; c.next = {};
      for (const z of noise) {
        const occ = occ0.slice(), T = S.map(s => s.slice()); occ[c.v] = me; T[me].push(c.v);
        for (let i = at + 1; i < seq.length; i++) {
          const p = seq[i]; let B = -1e9, bv = -1;
          for (let v = 0; v < 54; v++) if (isFree(occ, v)) { const u = util(b, [...T[p], v], occ, k) + (p === me ? 0 : z[v]); if (u > B) { B = u; bv = v; } }
          occ[bv] = p; T[p].push(bv); if (p === me) c.next[bv] = (c.next[bv] || 0) + 1;
        }
        c.p += win(b, T, occ, k)[me] / n;
      }
    }
    return list.sort((x, y) => y.p - x.p);
  }
  const M = { W, STIP, prep, util, isFree, order, win, recommend, RES, PIPS, hexes, verts, edges, adj, portAt, havens, TILES, TOKENS, PORTS, FEAT, randomBoard, features, portOf, shuffle };
  if (typeof module !== 'undefined') module.exports = M; else root.Catan = M;
})(typeof self !== 'undefined' ? self : this);
