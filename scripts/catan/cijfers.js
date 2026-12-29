/* eslint-disable */
// node cijfers.js <map met g*.csv>: de winstkansen die op de pagina staan (Tips, Grondstoffen). Zelfde bestanden als fit.js.
const fs = require('fs'), M = require('../../public/catan/model.js'), K = M.FEAT.length, dir = process.argv[2], T = {};
const tel = (naam, w) => { const t = T[naam] ??= [0, 0]; t[0]++; t[1] += w; };
for (let i = 1; i <= 8; i++) for (const l of fs.readFileSync(`${dir}/g${i}.csv`, 'utf8').trim().split('\n')) {
  const g = l.split(',').map(Number);
  for (let p = 0; p < 4; p++) {
    const x = g.slice(1 + p * K, 1 + p * K + K), w = +(g[0] === p), s = x[0] + x[1] + x[2] + x[3] + x[4]; // x: stippen per grondstof, soorten, nummers, 3:1, ...
    tel(`stippen ${s}`, w); tel(`nummers ${x[6]}`, w);
    if (s < 20 || s > 21) continue;
    tel('gemiddeld 20-21', w); tel(`soorten ${x[5]}`, w);
    M.RES.forEach((r, j) => { if (!x[j]) tel(`geen ${r}`, w); });
    if (x[7]) tel('3:1-haven', w);
    if (x[3] >= 4 && x[4] >= 4 && x[2] >= 2) tel('graan4 erts4 wol2', w); if (x[0] >= 4 && x[1] >= 4) { tel('hout4 steen4', w); if (!x[4]) tel('hout4 steen4 geen erts', w); }
  }
}
for (const n of Object.keys(T).sort()) if (T[n][0] > 1000) console.log(n.padEnd(34), (100 * T[n][1] / T[n][0]).toFixed(1) + '%', T[n][0]);
