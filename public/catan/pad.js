/* eslint-disable @typescript-eslint/no-require-imports */
// Leerpad voor beginners: vijf stappen in vaste volgorde. Werkt in de browser en in node.
(function (root) {
  const V = typeof module !== 'undefined' ? require('./vragen.js') : root.Vragen;
  const NODIG = 4, VAN = 5; // een bordstap is klaar bij 4 juist van je laatste 5 nieuwe puzzels
  const plaats = q => q.me === 0 ? 'eerste' : q.me === 3 ? 'laatste' : 'midden', me = () => Math.random() * 4 | 0;
  const les = id => { const { naam, wat } = V.LESSEN.find(l => l.id === id); return { id, naam, wat }; };
  const STAPPEN = [
    les('nummers'), les('grondstoffen'),
    { id: 'dorp1', naam: 'Eerste dorp', wat: 'Waar begin je?', maak: () => V.plek(1, me()), mo: plaats },
    { id: 'dorp2', naam: 'Tweede dorp', wat: 'Wat mist je eerste dorp nog?', maak: () => V.plek(2, me()), mo: plaats },
    { id: 'weg', naam: 'Startweg', wat: 'Welke kant ga je op?', maak: V.weg, mo: () => 'weg' },
  ];
  const vol = l => l.slice(-VAN).filter(Boolean).length >= NODIG;
  function antwoord(pad, id, goed) {
    const x = pad[id] || { l: [] }, l = [...x.l, goed ? 1 : 0].slice(-VAN);
    return { ...pad, [id]: { l, klaar: x.klaar || vol(l) ? 1 : 0 } };
  }
  // Hoeveel je er nog minstens juist moet hebben
  function nog(pad, id) {
    const x = pad[id] || { l: [] }; if (x.klaar) return 0;
    let n = 0; const l = [...x.l]; while (!vol(l)) { l.push(1); n++; } return n;
  }
  const klaar = (st, id) => !!(st.les[id] || st.pad[id]?.klaar);
  const volgende = st => STAPPEN.find(s => !klaar(st, s.id));
  // Wie al puzzelde zonder het pad, krijgt het niet als eerste te zien
  const actief = st => !!volgende(st) && (st.n < 10 || Object.keys(st.pad).length > 0);
  const P = { STAPPEN, NODIG, VAN, antwoord, nog, klaar, volgende, actief };
  if (typeof module !== 'undefined') module.exports = P; else root.Pad = P;
})(typeof self !== 'undefined' ? self : this);
