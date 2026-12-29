/* eslint-disable */
// Volledige Catan-partij met 4 bots: productie, struikrover, 7-regel, ontwikkelingskaarten, havens, ruilen, langste route, grootste leger.
(function (root) {
const M = typeof module !== 'undefined' ? require('./model.js') : root.Catan; const { verts, edges, hexes, PIPS } = M;
const COST = { road: [1,1,0,0,0], settle: [1,1,1,1,0], city: [0,0,0,2,3], dev: [0,0,1,1,1] };
const ev = verts.map(v => v.e.map(e => [e, edges[e].a === v.id ? edges[e].b : edges[e].a]));
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Hoe een bot zijn doelen weegt. OUD: met de hand gekozen. STIJL: afgesteld met stem.js.
const OUD = { stad: 1.3, dorp: .75, plek: .06, ver: .45, kaart: .45, ridder: .35, route: 1.7, geduld: 1.2, slot: .4, leider: .15 };
const STIJL = { ...OUD, dorp: 1.2, kaart: .72, route: 1.063, geduld: .75 };
const pv = (b, v) => verts[v].h.reduce((s, h) => s + PIPS[b.num[h]], 0);
const free = M.isFree;

// Productie van één grondstof: is de bank te klein voor iedereen, dan krijgt niemand iets, tenzij maar één speler er recht op heeft.
function deel(bank, vraag) { const n = vraag.reduce((a, x) => a + x); if (n <= bank) return vraag; return vraag.filter(x => x).length > 1 ? vraag.map(() => 0) : vraag.map(x => Math.min(x, bank)); }
// Een stand zoals speler s.p hem ziet: aantallen kaarten blijven, maar wat de anderen in de hand hebben wordt geloot.
function hussel(s, rnd) {
  const h = JSON.parse(JSON.stringify(s)), an = h.P.map((_, i) => i).filter(i => i !== h.p);
  const hand = M.shuffle(an.flatMap(i => h.P[i].hand.flatMap((n, g) => Array(n).fill(g))), rnd);
  for (const i of an) { const n = h.P[i].hand.reduce((a, x) => a + x); h.P[i].hand = [0,0,0,0,0]; for (let k = 0; k < n; k++) h.P[i].hand[hand.pop()]++; }
  const n = h.P.map(x => x.dev.length + x.fresh.length + x.vpc), dicht = h.deck.concat(an.flatMap(i => [...h.P[i].dev, ...h.P[i].fresh, ...Array(h.P[i].vpc).fill('v')]));
  for (;;) { // wie met geheime punten al aan 10 zat, had al gewonnen
    const k = M.shuffle(dicht, rnd); for (const i of an) { const z = k.splice(0, n[i]); h.P[i].dev = z.filter(x => x !== 'v'); h.P[i].fresh = []; h.P[i].vpc = z.length - h.P[i].dev.length; }
    if (an.every(i => h.pub[i] + h.P[i].vpc < 10)) { h.deck = k; return h; }
  }
}
// pickers[p](b, occ, own, rnd, seat) -> hoekpunt
function draft(b, N, pickers, rnd) {
  const occ = new Array(54).fill(-1), S = Array.from({ length: N }, () => []);
  for (const p of [...Array(N).keys(), ...[...Array(N).keys()].reverse()]) { const v = pickers[p](b, occ, S[p], rnd, p, S); occ[v] = p; S[p].push(v); }
  return S;
}
// opt.stop(info): na de worp aangeroepen; geeft hij true, dan stopt de partij en komt de stand terug.
// opt.stijl: gewichten per speler, standaard STIJL voor iedereen.
// opt.weg: { dorp: weg } legt een startweg vast.
// opt.van + opt.zet: hervat vanaf zo'n stand en speel eerst de opgelegde zet.
function play(b, S, rnd, maxT = 400, opt = {}) {
  const N = S.length, Q = opt.stijl || S.map(() => STIJL), occ = new Array(54).fill(-1), city = new Array(54).fill(0), road = new Array(72).fill(-1);
  const P = S.map(s => ({ hand: [0,0,0,0,0], dev: [], fresh: [], vpc: 0, kn: 0, st: 2, ct: 0, rd: 2, lr: 1, ratio: [4,4,4,4,4], rate: [0,0,0,0,0] }));
  const { pv: stip, port, land } = M.prep(b);
  let robber = b.res.indexOf(5), LR = -1, LA = -1;
  const bank = [19,19,19,19,19];
  const deck = M.shuffle([...Array(14).fill('k'), ...Array(5).fill('v'), 'r','r','y','y','m','m'], rnd);
  const stand = (p, t, zeven, gespeeld) => JSON.parse(JSON.stringify({ p, t, zeven, gespeeld, occ, city, road, P, robber, LR, LA, bank, deck, vp: P.map((_, i) => vp(i)), pub: P.map((_, i) => pub(i)) }));
  const vp = p => P[p].st + 2 * P[p].ct + P[p].vpc + (LR === p ? 2 : 0) + (LA === p ? 2 : 0);
  const pub = p => vp(p) - P[p].vpc;
  function setRates(p) { const r = P[p].rate = [0,0,0,0,0]; for (let v = 0; v < 54; v++) if (occ[v] === p) for (const x of land[v]) r[x.r] += x.s * (1 + city[v]) / 36 * (x.h === robber ? .5 : 1); }
  function addPort(p, v) { const q = port[v]; if (q === 5) P[p].ratio = P[p].ratio.map(x => Math.min(x, 3)); else if (q >= 0) P[p].ratio[q] = 2; }
  const give = (p, r, n) => { n = Math.min(n, bank[r]); bank[r] -= n; P[p].hand[r] += n; };
  const pay = (p, c) => { const h = P[p].hand; for (let r = 0; r < 5; r++) { h[r] -= c[r]; bank[r] += c[r]; } };
  const can = (p, c) => { const h = P[p].hand; for (let r = 0; r < 5; r++) if (h[r] < c[r]) return false; return true; };
  // bereikbare bouwplekken: BFS over vrije wegen, geeft [plek, afstand, eerste weg]
  const sd = new Int8Array(54), sf = new Int8Array(54), rij = new Int8Array(400);
  function spots(p, max = 3) {
    sd.fill(9); sf.fill(-1); let n = 0; const out = [];
    for (let e = 0; e < 72; e++) if (road[e] === p) for (let k = 0; k < 2; k++) { const v = k ? edges[e].b : edges[e].a; if (sd[v] && (occ[v] < 0 || occ[v] === p)) { sd[v] = 0; rij[n++] = v; } }
    for (let i = 0; i < n; i++) {
      const v = rij[i], d = sd[v]; if (free(occ, v)) out.push([v, d, sf[v]]); if (d >= max) continue;
      const l = ev[v]; for (let k = 0; k < l.length; k++) { const e = l[k][0], w = l[k][1]; if (road[e] < 0 && sd[w] > d + 1) { sd[w] = d + 1; sf[w] = d ? sf[v] : e; if (occ[w] < 0) rij[n++] = w; } }
    }
    return out;
  }
  const used = new Uint8Array(72); let best = 0;
  function go(p, v, n) {
    if (n > best) best = n; if (n && occ[v] >= 0 && occ[v] !== p) return;
    const l = ev[v]; for (let i = 0; i < l.length; i++) { const e = l[i][0]; if (road[e] === p && !used[e]) { used[e] = 1; go(p, l[i][1], n + 1); used[e] = 0; } }
  }
  // Langste route van p, per netwerk. Een langste route begint waar een oneven aantal eigen wegen samenkomt of waar een ander
  // de doorgang blokkeert. Is er zo geen plek, dan is het netwerk een gesloten lus en is elk begin even goed.
  // via: enkel het netwerk met deze nieuwe weg. min: een netwerk met niet meer wegen dan dit kan niets verbeteren.
  const zien = new Uint8Array(54), net = new Int8Array(54);
  function netwerk(p, v0, min) {
    let n = 1, graad = 0, begin = 0; net[0] = v0; zien[v0] = 1;
    for (let i = 0; i < n; i++) {
      const v = net[i], l = ev[v]; let g = 0;
      for (let k = 0; k < l.length; k++) if (road[l[k][0]] === p) { g++; const w = l[k][1]; if (!zien[w]) { zien[w] = 1; net[n++] = w; } }
      graad += g; if (g & 1 || (occ[v] >= 0 && occ[v] !== p)) { zien[v] = 2; begin++; }
    }
    const wegen = graad / 2; if (wegen <= min) return;
    if (!begin) { go(p, v0, 0); return; }
    for (let i = 0; i < n && best < wegen; i++) if (zien[net[i]] === 2) go(p, net[i], 0);
  }
  function longest(p, via, min = 0) {
    best = 0; zien.fill(0);
    if (via !== undefined) netwerk(p, edges[via].a, min); else for (let e = 0; e < 72; e++) if (road[e] === p && !zien[edges[e].a]) netwerk(p, edges[e].a, Math.max(min, best));
    return best;
  }
  function updLR(wie) { // wie: enkel de route van die speler kan veranderd zijn
    if (wie !== undefined) P[wie].lr = longest(wie); else for (let p = 0; p < N; p++) P[p].lr = longest(p);
    const m = Math.max(...P.map(x => x.lr));
    if (LR >= 0 && P[LR].lr === m && m >= 5) return;
    const w = P.map((x, i) => i).filter(i => P[i].lr === m); LR = m >= 5 && w.length === 1 ? w[0] : -1;
  }
  function putRoad(p, e) { road[e] = p; P[p].rd++; updLR(p); }
  function spotValue(p, v) { const r = P[p].rate; let s = 0; for (const x of land[v]) s += x.s * (r[x.r] < .06 ? 1.6 : r[x.r] < .14 ? 1.15 : .9); const q = port[v]; if (q === 5) s += 1.2; else if (q >= 0) s += r[q] * 9; return s; }
  // verwachte beurten (rondes) om kost te halen, met eigen productie + bankruil
  function eta(p, c) {
    const { hand, rate, ratio } = P[p]; let need = 0, inc = 0, sur = 0, worst = 0;
    for (let r = 0; r < 5; r++) { const s = c[r] - hand[r]; if (s > 0) { need += s; worst = Math.max(worst, s / (rate[r] + .02)); } else sur += -s / ratio[r]; inc += rate[r] / (s > 0 ? 1 : ratio[r]); }
    if (!need) return 0; const viaTrade = Math.max(0, need - sur) / (inc + .02);
    return Math.min(worst, viaTrade) / N + .15;
  }
  function goals(p) {
    const g = [], me = P[p], q = Q[p], left = 10 - vp(p);
    if (me.ct < 4 && me.st > 0) g.push({ k: 'city', c: COST.city, w: q.stad });
    if (me.st < 5) { let best = null; for (const [v, d, e] of spots(p)) { if (me.rd + d > 15) continue; const val = spotValue(p, v) / (1 + d * q.ver); if (!best || val > best.val) best = { val, v, d, e }; }
      if (best) g.push({ k: 'settle', c: [1 + best.d, 1 + best.d, 1, 1, 0], w: q.dorp + best.val * q.plek, ...best }); }
    if (deck.length) { let w = q.kaart; if (LA !== p) { const nd = Math.max(3, LA >= 0 ? P[LA].kn + 1 : 3) - me.kn - me.dev.filter(x => x === 'k').length; if (nd <= 2) w += q.ridder * (3 - nd) / 2 + .1; } g.push({ k: 'dev', c: COST.dev, w }); }
    if (LR !== p && me.rd < 15) { const nd = Math.max(5, LR >= 0 ? P[LR].lr + 1 : 5) - me.lr; if (nd <= 3 && me.rd + nd <= 15) g.push({ k: 'lr', c: [nd, nd, 0, 0, 0], w: q.route }); }
    for (const x of g) x.s = x.w / (eta(p, x.c) + (left <= 2 ? q.slot : q.geduld));
    return g.sort((x, y) => y.s - x.s);
  }
  function trade(p, c) { // eerst spelers (1:1), dan bank; true als kost haalbaar werd
    const h = P[p].hand;
    for (let it = 0; it < 6; it++) {
      if (can(p, c)) return true;
      const need = [], sur = []; // sur: grootste overschot eerst
      for (let r = 0; r < 5; r++) if (h[r] < c[r]) need.push(r); else if (h[r] > c[r]) { let i = sur.length; while (i && h[sur[i - 1]] - c[sur[i - 1]] < h[r] - c[r]) { sur[i] = sur[i - 1]; i--; } sur[i] = r; }
      let done = false;
      if (pub(p) < 8) for (const r of need) { for (const s of sur) { for (let o = 0; o < N && !done; o++) if (o !== p && P[o].hand[r] >= 2 && P[o].hand[s] === 0 && rnd() < .5) { P[o].hand[r]--; P[o].hand[s]++; h[r]++; h[s]--; done = true; } if (done) break; } if (done) break; }
      if (done) continue;
      // bankruil enkel als het doel er volledig mee lukt
      let short = 0, avail = 0; for (const r of need) short += c[r] - h[r]; for (const s of sur) avail += Math.floor((h[s] - c[s]) / P[p].ratio[s]);
      if (avail < short) return false;
      const s = sur.find(s => h[s] - c[s] >= P[p].ratio[s]), r = need.find(r => bank[r] > 0); if (s === undefined || r === undefined) return false;
      h[s] -= P[p].ratio[s]; bank[s] += P[p].ratio[s]; give(p, r, 1);
    }
    return can(p, c);
  }
  function moveRobber(p, vast) {
    let best = -1e9, bh = 0; const oud = robber, pb = P.map((_, i) => 1 + pub(i) * Q[p].leider), rijk = P.map(x => x.hand.some(n => n) ? .5 : 0);
    if (vast !== undefined) bh = vast; else for (const h of hexes) { if (h.id === robber) continue; let s = rnd() * .5; for (const v of h.v) if (occ[v] >= 0) { const w = PIPS[b.num[h.id]] * (1 + city[v]); s += occ[v] === p ? -w * 2 : w * pb[occ[v]] + rijk[occ[v]]; } if (s > best) { best = s; bh = h.id; } }
    robber = bh; const vic = [...new Set(hexes[bh].v.map(v => occ[v]).filter(o => o >= 0 && o !== p && P[o].hand.some(x => x)))].sort((x, y) => pub(y) - pub(x))[0];
    if (vic !== undefined) { const c = P[vic].hand.flatMap((n, r) => Array(n).fill(r)), r = c[rnd() * c.length | 0]; P[vic].hand[r]--; P[p].hand[r]++; }
    for (let i = 0; i < N; i++) if (hexes[bh].v.some(v => occ[v] === i) || hexes[oud]?.v.some(v => occ[v] === i)) setRates(i); // de andere opbrengsten blijven gelijk
  }
  function knight(p) { P[p].dev.splice(P[p].dev.indexOf('k'), 1); P[p].kn++; if (P[p].kn >= 3 && (LA < 0 || P[p].kn > P[LA].kn)) LA = p; moveRobber(p); }
  function sluit(p, v) { if (occ[v] >= 0 && occ[v] !== p) return false; const l = ev[v]; for (let i = 0; i < l.length; i++) if (road[l[i][0]] === p) return true; return false; }
  function lrRoad(p) { // weg die de langste route verlengt
    let top = P[p].lr, be = -1; for (let e = 0; e < 72; e++) { if (road[e] >= 0) continue; const { a, b: w } = edges[e]; if (!sluit(p, a) && !sluit(p, w)) continue; road[e] = p; const l = longest(p, e, top); road[e] = -1; if (l > top) { top = l; be = e; } } return be;
  }
  const van = opt.van;
  if (van) {
    const cp = (a, z) => { a.length = 0; a.push(...z); }; cp(occ, van.occ); cp(city, van.city); cp(road, van.road); cp(bank, van.bank); cp(deck, M.shuffle(van.deck, rnd));
    P.forEach((x, i) => Object.assign(x, JSON.parse(JSON.stringify(van.P[i])))); robber = van.robber; LR = van.LR; LA = van.LA;
  } else {
  S.forEach((s, p) => s.forEach((v, i) => { occ[v] = p; addPort(p, v); if (i === 1) for (const h of verts[v].h) if (b.res[h] < 5) give(p, b.res[h], 1); }));
  S.forEach((s, p) => s.forEach(v => { if (opt.weg?.[v] !== undefined) { road[opt.weg[v]] = p; return; } // startweg richting beste vrije plek
    let best = -1, be = ev[v].find(([e]) => road[e] < 0)[0]; for (const [e, w] of ev[v]) if (road[e] < 0) for (const [e2, x] of ev[w]) if (e2 !== e && free(occ, x) && stip[x] > best) { best = stip[x]; be = e; } road[be] = p; }));
  }
  if (!van) updLR();
  for (let p = 0; p < N; p++) setRates(p);
  for (let t = van ? van.t : 0; t < maxT; t++) {
    if (opt.kijk) opt.kijk({ t, occ, city, road, P, robber, LR, LA, bank, deck, vp: P.map((_, i) => vp(i)) });
    const p = t % N, me = P[p], her = van && t === van.t; let klaar = false, played = !!her && !!van.gespeeld;
    if (vp(p) >= 10) return { w: p, t };
    if (her) {
      const z = opt.zet;
      if (van.zeven) moveRobber(p, z.h);
      else if (z.k === 'stad') { pay(p, COST.city); city[z.v] = 1; me.st--; me.ct++; setRates(p); }
      else if (z.k === 'dorp') { pay(p, COST.settle); occ[z.v] = p; me.st++; addPort(p, z.v); setRates(p); updLR(); }
      else if (z.k === 'kaart') { pay(p, COST.dev); const c = deck.pop(); if (c === 'v') me.vpc++; else me.fresh.push(c); }
      else if (z.k === 'weg') { pay(p, COST.road); putRoad(p, z.e); }
      else klaar = true;
      if (vp(p) >= 10) return { w: p, t };
    } else {
    me.dev.push(...me.fresh); me.fresh = [];
    if (me.dev.includes('k') && (hexes[robber]?.v.some(v => occ[v] === p) || (me.kn >= 2 && LA !== p))) { knight(p); played = true; if (vp(p) >= 10) return { w: p, t }; }
    const d = 1 + (rnd() * 6 | 0) + 1 + (rnd() * 6 | 0);
    if (d === 7) {
      for (const o of P) { let n = o.hand.reduce((x, y) => x + y); if (n > 7) for (n >>= 1; n--;) { const r = o.hand.indexOf(Math.max(...o.hand)); o.hand[r]--; bank[r]++; } }
      if (opt.stop && opt.stop({ p, t, zeven: true, vp })) return { stand: stand(p, t, true, played) };
      moveRobber(p);
    } else {
      const vraag = [0,1,2,3,4].map(() => Array(N).fill(0));
      let iets = false; for (const h of hexes) if (b.num[h.id] === d && h.id !== robber) for (const v of h.v) if (occ[v] >= 0) { vraag[b.res[h.id]][occ[v]] += 1 + city[v]; iets = true; }
      if (iets) vraag.forEach((x, g) => deel(bank[g], x).forEach((n, o) => n && give(o, g, n)));
    }
    if (d !== 7 && opt.stop && opt.stop({ p, t, zeven: false, vp })) return { stand: stand(p, t, false, played) };
    }
    if (klaar) continue;
    for (let act = 0; act < 8; act++) {
      const g = goals(p); if (!g.length) break; const top = g[0];
      if (!played && me.dev.length) {
        const c = top.c, need = [0,1,2,3,4].filter(r => me.hand[r] < c[r]), sh = need.reduce((a, r) => a + c[r] - me.hand[r], 0);
        if (me.dev.includes('y') && sh > 0 && sh <= 2) { me.dev.splice(me.dev.indexOf('y'), 1); played = true; for (const r of need) give(p, r, c[r] - me.hand[r]); continue; }
        if (me.dev.includes('m') && need.length) { const r = need.sort((x, y) => P.reduce((s, o) => s + o.hand[y], 0) - P.reduce((s, o) => s + o.hand[x], 0))[0]; if (P.reduce((s, o, i) => s + (i === p ? 0 : o.hand[r]), 0) >= 3) { me.dev.splice(me.dev.indexOf('m'), 1); played = true; P.forEach((o, i) => { if (i !== p) { me.hand[r] += o.hand[r]; o.hand[r] = 0; } }); continue; } }
        if (me.dev.includes('r') && me.rd <= 13 && (top.k === 'lr' || (top.k === 'settle' && top.d > 0))) { me.dev.splice(me.dev.indexOf('r'), 1); played = true; for (let i = 0; i < 2; i++) { let e = -1; if (top.k === 'lr') e = lrRoad(p); else { const s = spots(p).filter(x => x[1] > 0).sort((x, y) => spotValue(p, y[0]) / (1 + y[1]) - spotValue(p, x[0]) / (1 + x[1]))[0]; if (s) e = s[2]; } if (e >= 0) putRoad(p, e); } if (vp(p) >= 10) return { w: p, t }; continue; }
      }
      let did = false; const full = me.hand.reduce((x, y) => x + y) > 7;
      for (const x of full ? g : g.slice(0, 2)) {
        const cost = x.k === 'lr' || (x.k === 'settle' && x.d > 0) ? COST.road : COST[x.k];
        if (x !== top && !full && x.c.some((n, r) => n && top.c[r] && me.hand[r] <= top.c[r])) continue; // niet de kaarten van het hoofddoel opbranden
        if (!(can(p, cost) || trade(p, cost))) continue;
        if (x.k === 'city') { const v = verts.map(v => v.id).filter(v => occ[v] === p && !city[v]).sort((x, y) => stip[y] - stip[x])[0]; pay(p, cost); city[v] = 1; me.st--; me.ct++; setRates(p); }
        else if (x.k === 'dev') { pay(p, cost); const c = deck.pop(); if (c === 'v') me.vpc++; else me.fresh.push(c); }
        else if (x.k === 'lr') { const e = lrRoad(p); if (e < 0) continue; pay(p, cost); putRoad(p, e); }
        else if (x.d > 0) { pay(p, cost); putRoad(p, x.e); }
        else { pay(p, cost); occ[x.v] = p; me.st++; addPort(p, x.v); setRates(p); updLR(); }
        did = true; break;
      }
      if (vp(p) >= 10) return { w: p, t }; if (!did) break;
    }
  }
  return { w: -1, t: maxT };
}
const uit = { deel, hussel, OUD, STIJL, COST, rng, draft, play, free, pv };
if (typeof module !== 'undefined') module.exports = uit; else root.CatanSim = uit;
})(typeof self !== 'undefined' ? self : this);
