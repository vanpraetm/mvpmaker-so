// Menu van de Catan-app: zijbalk op desktop, tabbalk op gsm. CATAN_ICOON wordt ook op de pagina zelf gebruikt.
(function () {
  const I = window.CATAN_ICOON = {
    thuis: '<path d="M2.500 11.500 12 3l9.500 8.500-1.800 2L12 6.600l-7.700 6.900Z" fill="#8dbbff"/><path d="M5 13v8h14v-8l-7-6.200Z" fill="#3f86ea"/><path d="M10 21v-5.500h4V21Z" fill="#0e191e"/>',
    sessies: '<path d="M12 2.5 21 7.7v8.6l-9 5.2-9-5.2V7.7Z" fill="#5fb0cd"/><path d="M12 7.5 16.6 10.200v5.100L12 18l-4.600-2.700v-5.100Z" fill="#f1dfae"/>',
    puzzels: '<path d="M4 8h4.200a2.700 2.700 0 1 1 5.100 0H17a1 1 0 0 1 1 1v3.300a2.700 2.700 0 1 1 0 5.100V20a1 1 0 0 1-1 1h-3.700a2.700 2.700 0 1 0-5.100 0H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" fill="#ef8344"/>',
    tafel: '<path d="M8.500 4.500h7l1.700 2.700H21a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8.200a1 1 0 0 1 1-1h3.800Z" fill="#7ed06a"/><path d="M12 8.700 16.200 11v4.800L12 18.200l-4.200-2.400V11Z" fill="#0e191e"/><path d="M12 11 14.200 12.200v2.500L12 15.900l-2.200-1.200v-2.500Z" fill="#f3f1e8"/>',
    tips: '<path d="M12 2a7 7 0 0 0-4 12.700V17h8v-2.300A7 7 0 0 0 12 2Z" fill="#f0b92e"/><path d="M8.500 18.500h7V20h-7ZM10 21h4v1.300h-4Z" fill="#b4c3c8"/>',
  };
  const svg = window.catanIcoon = (k, extra) => `<svg viewBox="0 0 24 24" aria-hidden="true" ${extra || ''}>${I[k]}</svg>`;
  const nav = document.createElement('nav'); nav.className = 'nav'; nav.setAttribute('aria-label', 'Hoofdmenu');
  const items = [['thuis', 'Start', '/catan#'], ['sessies', 'Sessies', '/catan#sessies'], ['puzzels', 'Puzzels', '/catan#puzzels'], ['tafel', 'Aan tafel', '/catan#tafel'], ['tips', 'Tips', '/catan#tips']];
  nav.innerHTML = '<b>Catan</b>' + items.map(([k, n, h]) => `<a href="${h}" data-nav="${k}">${svg(k)}<span>${n}</span></a>`).join('');
  document.body.prepend(nav);
  const nu = () => { const k = location.hash.slice(1) || 'thuis'; nav.querySelectorAll('a').forEach(a => a.dataset.nav === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); };
  addEventListener('hashchange', nu); nu();
})();
