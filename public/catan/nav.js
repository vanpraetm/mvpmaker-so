// Menu van de Catan-app: zijbalk op desktop, tabbalk op gsm. CATAN_ICOON wordt ook op de pagina zelf gebruikt.
(function () {
  const I = window.CATAN_ICOON = {
    thuis: '<path d="M3 10.500 12 3l9 7.500V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1ZM9 21v-8h6v8"/>',
    sessies: '<path d="M12 2.500 20.500 7.300v9.400L12 21.500l-8.500-4.800V7.300Z"/>',
    puzzels: '<path d="M4 8h4.200a2.700 2.700 0 1 1 5.100 0H17a1 1 0 0 1 1 1v3.300a2.700 2.700 0 1 1 0 5.100V20a1 1 0 0 1-1 1h-3.700a2.700 2.700 0 1 0-5.100 0H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/>',
    tafel: '<path d="M9.500 4h5L17 7h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3Z"/><circle cx="12" cy="13" r="3.500"/>',
    tips: '<path d="M9 17v-2.500a6.500 6.500 0 1 1 6 0V17ZM10 21h4"/>',
  };
  const svg = window.catanIcoon = k => `<svg class="lijn" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
  const nav = document.createElement('nav'); nav.className = 'nav'; nav.setAttribute('aria-label', 'Hoofdmenu');
  const items = [['thuis', 'Start', '/catan#'], ['sessies', 'Sessies', '/catan#sessies'], ['puzzels', 'Puzzels', '/catan#puzzels'], ['tafel', 'Aan tafel', '/catan#tafel'], ['tips', 'Tips', '/catan#tips']];
  nav.innerHTML = '<b>Catan</b>' + items.map(([k, n, h]) => `<a href="${h}" data-nav="${k}">${svg(k)}<span>${n}</span></a>`).join('');
  document.body.prepend(nav);
  const nu = () => { const k = location.hash.slice(1) || 'thuis'; nav.querySelectorAll('a').forEach(a => a.dataset.nav === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); };
  addEventListener('hashchange', nu); nu();
})();
