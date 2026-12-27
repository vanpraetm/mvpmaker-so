/* eslint-disable */
// node bundel.js <bestanden van puzzels.js...> > ../../public/catan/zetten.json
const fs = require('fs'), zien = new Set(), uit = [];
for (const f of process.argv.slice(2)) for (const l of fs.readFileSync(f, 'utf8').split('\n')) if (l.endsWith('}') && !zien.has(l)) { zien.add(l); uit.push(JSON.parse(l)); }
console.log(JSON.stringify(uit));
