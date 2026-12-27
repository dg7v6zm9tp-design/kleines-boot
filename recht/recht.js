// Setzt die Angaben aus angaben.json in die rechtlichen Seiten ein und sagt deutlich, was noch fehlt.
(async () => {
  const NAMEN = { name: 'Name', strasse: 'Straße', plz_ort: 'Postleitzahl und Ort', land: 'Land', email: 'E-Mail' };
  let A = {}; try { A = await (await fetch('angaben.json', { cache: 'no-cache' })).json(); } catch { }
  const w = k => String(A[k] || '').trim();
  for (const e of document.querySelectorAll('[data-a]')) {
    const k = e.dataset.a, t = w(k);
    if (k === 'email' && t) { const a = document.createElement('a'); a.href = 'mailto:' + t; a.textContent = t; e.replaceChildren(a); }
    else e.textContent = t || (NAMEN[k] ? `[${NAMEN[k]} fehlt]` : '');
  }
  for (const e of document.querySelectorAll('[data-wenn]')) e.hidden = !w(e.dataset.wenn);
  const L = Object.keys(NAMEN).filter(k => !w(k)).map(k => NAMEN[k]);
  if (L.length) { const p = document.createElement('p'); p.className = 'fehlt'; p.textContent = `Diese Seite ist noch nicht fertig. Es fehlt: ${L.join(', ')}.`; document.querySelector('h1').after(p); }
})();
