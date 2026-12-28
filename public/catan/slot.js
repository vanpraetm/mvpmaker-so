// Pincode zoals bij Otto en Elveda: wazig glas over de pagina, gecontroleerd door /api/catan-unlock.
// catanSlot(klaar) toont het scherm opnieuw, bv. als het pasje voor de foto ontbreekt.
(function () {
  const toon = window.catanSlot = klaar => {
  if (document.getElementById('lock')) return;
  const st = document.createElement('style');
  st.textContent = '#lock{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:24px;background:light-dark(rgba(169,216,230,.6),rgba(12,42,56,.7));-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}#lock form{display:flex;flex-direction:column;align-items:center;gap:16px;background:light-dark(#fffdf4,#143a4b);border-radius:20px;padding:30px 26px;width:min(340px,100%)}#lock h2{margin:0;font-size:30px}#lock input{width:100%;text-align:center;font:700 32px "Alegreya Sans",sans-serif;letter-spacing:.5em;padding:12px 0 12px .5em;border:2px solid currentColor;border-radius:12px;background:transparent;color:inherit}#lock button{width:100%;min-height:50px}#lock p{margin:0;min-height:22px;font-weight:700}#lock.nee form{animation:nee .35s}@keyframes nee{25%,65%{transform:translateX(-8px)}45%,85%{transform:translateX(8px)}}@media(prefers-reduced-motion:reduce){#lock.nee form{animation:none}}';
  document.head.append(st);
  const L = document.createElement('div'); L.id = 'lock'; L.setAttribute('role', 'dialog'); L.setAttribute('aria-modal', 'true'); L.setAttribute('aria-labelledby', 'lockT');
  L.innerHTML = '<form autocomplete="off"><h2 id="lockT">Pincode</h2><input id="lockPin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="3" aria-label="Pincode van drie cijfers"><p id="lockErr" role="status"></p><button type="submit" class="primair">Openen</button></form>';
  document.body.append(L); document.documentElement.style.overflow = 'hidden';
  for (const x of document.body.children) if (x !== L) x.inert = true;
  const f = L.querySelector('form'), p = L.querySelector('input'), e = L.querySelector('p');
  const nee = m => { e.textContent = m; L.classList.remove('nee'); void L.offsetWidth; L.classList.add('nee'); p.value = ''; p.focus(); };
  f.addEventListener('submit', ev => {
    ev.preventDefault(); if (!/^\d{3}$/.test(p.value)) return nee('Vul 3 cijfers in.');
    fetch('/api/catan-unlock', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin: p.value }) }).then(r => r.json()).then(d => {
      if (!d || !d.ok) return nee('Deze code klopt niet.');
      try { localStorage.setItem('catan-ok', '1'); } catch (_) {} document.documentElement.style.overflow = ''; for (const x of document.body.children) x.inert = false; L.remove(); klaar?.();
    }).catch(() => nee('Er ging iets mis. Probeer opnieuw.'));
  });
  p.addEventListener('input', () => { p.value = p.value.replace(/\D/g, '').slice(0, 3); if (p.value.length === 3) f.requestSubmit(); });
  p.focus();
  };
  try { if (localStorage.getItem('catan-ok') === '1') return; } catch (_) {}
  toon();
})();
