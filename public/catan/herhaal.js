/* eslint-disable @typescript-eslint/no-require-imports */
// Fout gemaakte puzzels komen terug na 1, 3 en 7 dagen. Drie keer juist: geleerd. Werkt in de browser en in node.
(function (root) {
  const STAP = [1, 3, 7], MAX = 60;
  // Dagnummer in lokale tijd, los van zomer- en wintertijd
  const dagnr = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  // Vol? Dan vallen de oudste weg.
  const kort = l => l.length <= MAX ? l : l.slice().sort((a, b) => a.op - b.op).slice(l.length - MAX);
  const bij = (l, x, dag) => kort([...l.filter(y => y.id !== x.id), { ...x, stap: 0, op: dag + STAP[0] }]);
  const vandaag = (l, dag) => l.filter(x => x.op <= dag).sort((a, b) => a.op - b.op);
  function antwoord(l, id, goed, dag) {
    return l.flatMap(x => {
      if (x.id !== id) return [x];
      const stap = goed ? x.stap + 1 : 0;
      return stap >= STAP.length ? [] : [{ ...x, stap, op: dag + STAP[stap] }];
    });
  }
  const H = { STAP, MAX, dagnr, bij, vandaag, antwoord };
  if (typeof module !== 'undefined') module.exports = H; else root.Herhaal = H;
})(typeof self !== 'undefined' ? self : this);
