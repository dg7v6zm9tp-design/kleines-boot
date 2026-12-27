'use strict';
// Zeichnet Bootsteile, Meereswesen, Angel, Händlerschiff und Regatta.
const Neu = (() => {
  const ROT = '#d62b55', kreis = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); }, voll = (g, f) => { g.fillStyle = f; g.fill(); }, ell = (g, x, y, a, b, w = 0) => { g.beginPath(); g.ellipse(x, y, a, b, w, 0, TAU); };
  const teil = (art, id) => TEILE[art].L.find(q => q.id === id) || TEILE[art].L[0];
  const glut = (f, a = .8) => { const k = document.createElement('canvas'); k.width = k.height = 128; const g = k.getContext('2d'), v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, `rgba(${f},${a})`); v.addColorStop(.3, `rgba(${f},${a * .45})`); v.addColorStop(1, `rgba(${f},0)`); g.fillStyle = v; g.fillRect(0, 0, 128, 128); return k; };
  const WARM = glut('255,206,110'), WEISS = glut('235,255,250'), leucht = (c, k, x, y, r) => c.drawImage(k, x - r, y - r, r * 2, r * 2);

  // --- Dein Boot, von oben. Der Bug zeigt nach rechts.
  function rumpf(g, l, b) { g.beginPath(); g.moveTo(l, 0); g.bezierCurveTo(l * .55, -b * 1.15, -l * .5, -b * 1.05, -l * .92, -b * .62); g.quadraticCurveTo(-l * 1.02, 0, -l * .92, b * .62); g.bezierCurveTo(-l * .5, b * 1.05, l * .55, b * 1.15, l, 0); g.closePath(); }
  function stern(g, x, y, r, n = 5, k = .45) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const w = i * Math.PI / n, q = i % 2 ? r * k : r; g.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } g.closePath(); }
  const MUSTER = {
    streifen(c, f) { c.fillStyle = f; c.fillRect(-2, -12.5, 50, 6); c.fillRect(-2, 6.5, 50, 6); },
    uni() { },
    punkte(c, f) { c.fillStyle = f; for (const [x, y] of [[4, -16], [10, -9], [4, -3], [13, 1], [5, 9], [10, 13], [3, 18], [17, -5], [18, 7]]) { kreis(c, x, y, 2.3); c.fill(); } },
    karo(c) { const F = ['#e8a33d', '#6fae7a', '#5b9ac6', '#d9728f', '#f1d9a0']; for (let i = 0; i < 6; i++) for (let k = 0; k < 9; k++) { c.fillStyle = F[(i * 2 + k * 3) % 5]; c.fillRect(-2 + i * 6, -26 + k * 6, 6, 6); } c.strokeStyle = 'rgba(80,50,40,.35)'; c.lineWidth = .7; c.setLineDash([1.5, 1.5]); c.beginPath(); for (let i = 0; i < 7; i++) { c.moveTo(-2 + i * 6, -26); c.lineTo(-2 + i * 6, 28); } for (let k = 0; k < 10; k++) { c.moveTo(-2, -26 + k * 6); c.lineTo(34, -26 + k * 6); } c.stroke(); c.setLineDash([]); },
    fisch(c) { c.strokeStyle = '#4a90a8'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 9; i++) for (let k = 0; k < 6; k++) { const x = -2 + k * 6, y = -26 + i * 6; c.moveTo(x, y); c.lineTo(x + 3, y + 4); c.lineTo(x + 6, y); } c.stroke(); },
    sonne(c) { c.fillStyle = '#ffd9a0'; c.fillRect(-2, -28, 50, 56); c.fillStyle = '#ffb347'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 44, i * .42 - .1, i * .42 + .1); c.fill(); } kreis(c, 0, 0, 9); voll(c, '#f2692e'); },
    herz(c) { c.save(); c.translate(7, 0); c.rotate(-Math.PI / 2); c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-11, -1, -6, -9, 0, -3); c.bezierCurveTo(6, -9, 11, -1, 0, 6); voll(c, ROT); c.restore(); },
    sterne(c) { c.fillStyle = '#26306e'; c.fillRect(-2, -28, 50, 56); c.fillStyle = '#ffe58c'; for (const [x, y, r] of [[5, -14, 3.2], [13, -5, 2.4], [5, 2, 2], [15, 6, 3.2], [6, 13, 2.8], [3, -6, 1.6], [3, 20, 1.6]]) { stern(c, x, y, r); c.fill(); } },
    regenbogen(c) { ['#ff6f7d', '#ffa24d', '#ffd95a', '#7ed66f', '#5fb6ff', '#b98cff'].forEach((f, i) => { c.fillStyle = f; c.fillRect(-2, -26 + i * 8.7, 50, 8.8); }); },
    karte(c) { c.fillStyle = '#f3dfb2'; c.fillRect(-2, -28, 50, 56); c.fillStyle = '#9fcfc4'; c.beginPath(); c.moveTo(-2, 8); c.quadraticCurveTo(12, 4, 20, 14); c.lineTo(20, 30); c.lineTo(-2, 30); c.fill(); c.strokeStyle = '#8a6237'; c.lineWidth = 1.4; c.setLineDash([2.5, 2]); c.beginPath(); c.moveTo(4, -18); c.quadraticCurveTo(16, -10, 6, -3); c.quadraticCurveTo(4, 2, 11, 3); c.stroke(); c.setLineDash([]); c.strokeStyle = ROT; c.lineWidth = 2; c.beginPath(); c.moveTo(9, 1); c.lineTo(14, 6); c.moveTo(14, 1); c.lineTo(9, 6); c.stroke(); }
  };
  const FIGUR = {
    keine() { },
    fisch(c) { ell(c, 34, 0, 5.5, 3.2); voll(c, '#35b0b8'); c.beginPath(); c.moveTo(30, 0); c.lineTo(26, -3.5); c.lineTo(26, 3.5); c.fill(); kreis(c, 37, -1, 1); voll(c, '#fff'); },
    moewe(c) { ell(c, 34, 0, 5, 2.8); voll(c, '#fff'); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(36, q); c.quadraticCurveTo(33, q * 8, 28, q * 9); c.quadraticCurveTo(30, q * 4, 32, q); voll(c, '#dfe8ea'); } c.beginPath(); c.moveTo(38.5, -1.2); c.lineTo(42, 0); c.lineTo(38.5, 1.2); voll(c, '#f2a531'); },
    stern(c) { stern(c, 34, 0, 6.5); voll(c, '#ffd95a'); c.strokeStyle = '#c98a12'; c.lineWidth = 1; c.stroke(); },
    krake(c) { c.strokeStyle = '#8c5fc2'; c.lineWidth = 2; c.lineCap = 'round'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(33, i); c.quadraticCurveTo(28, i * 3, 26, i * 4.5); c.stroke(); } kreis(c, 35, 0, 4.6); voll(c, '#a77bdc'); for (const q of [-1.7, 1.7]) { kreis(c, 37, q, 1.1); voll(c, '#fff'); } },
    einhorn(c) { c.beginPath(); c.moveTo(29, -2.2); c.lineTo(48, 0); c.lineTo(29, 2.2); voll(c, '#fff6df'); c.strokeStyle = '#c9a96a'; c.lineWidth = .9; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(31 + i * 3, -1.8 + i * .3); c.lineTo(32.5 + i * 3, 1.7 - i * .3); c.stroke(); } },
    krone(c) { c.beginPath(); c.moveTo(29, -5); c.lineTo(37, -6.5); c.lineTo(34, -2.6); c.lineTo(39, 0); c.lineTo(34, 2.6); c.lineTo(37, 6.5); c.lineTo(29, 5); c.closePath(); voll(c, '#ffcf3a'); c.strokeStyle = '#b87f0e'; c.lineWidth = 1; c.stroke(); kreis(c, 31.5, 0, 1.4); voll(c, ROT); },
    tasse(c) { kreis(c, 33.5, 0, 5.4); voll(c, '#fff'); kreis(c, 33.5, 0, 3.8); voll(c, '#a9662c'); c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.beginPath(); c.arc(33.5, 7, 2.6, -.4, Math.PI + .4); c.stroke(); }
  };
  const SCHMUCK = {
    kein() { },
    wimpel(c, t, f) { const w = Math.sin(t * 5) * 2.4; c.beginPath(); c.moveTo(2, -28); c.quadraticCurveTo(-8, -30 + w, -19, -26 + w * 1.6); c.quadraticCurveTo(-8, -24 + w, 2, -23); voll(c, f); c.strokeStyle = '#fff'; c.lineWidth = 1; c.stroke(); },
    blumen(c, t) { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = -18 + i * 6.4, y = s * (11 - Math.abs(i - 2.6) * .5); kreis(c, x, y, 2.9); voll(c, '#4f9a55'); kreis(c, x + Math.sin(t + i) * .4, y, 1.9); voll(c, ['#ff8fb0', '#ffd95a', '#fff', '#b98cff'][(i + (s > 0 ? 2 : 0)) % 4]); } },
    lichter(c, t) { c.strokeStyle = 'rgba(60,40,50,.6)'; c.lineWidth = .8; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(30, 0); c.quadraticCurveTo(18, s * 15, 3, s * 27); c.quadraticCurveTo(-14, s * 18, -27, 0); c.stroke(); for (let i = 1; i < 9; i++) { const q = i / 9, x = 30 - 57 * q, y = s * 27 * Math.sin(q * Math.PI) * .9, an = .55 + .45 * Math.sin(t * 2.5 + i * 1.8 + s); c.globalAlpha = an * .5; leucht(c, WARM, x, y, 8); c.globalAlpha = 1; kreis(c, x, y, 1.5); voll(c, '#fff0b0'); } } },
    girlande(c, t) { const F = ['#ff6f7d', '#ffd95a', '#5fb6ff', '#7ed66f']; for (const s of [-1, 1]) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = .8; c.beginPath(); c.moveTo(30, 0); c.lineTo(3, s * 27); c.lineTo(-27, 0); c.stroke(); for (let i = 0; i < 10; i++) { const v = i < 5, q = (i % 5 + .7) / 5.6, x = v ? 30 - 27 * q : 3 - 30 * q, y = s * (v ? 27 * q : 27 - 27 * q), w = Math.sin(t * 4 + i) * .8; c.beginPath(); c.moveTo(x - 2.2, y); c.lineTo(x + 2.2, y); c.lineTo(x + w, y + s * 4.6); voll(c, F[i % 4]); } } },
    katzenflagge(c, t) { const w = Math.sin(t * 4) * 1.6; c.strokeStyle = '#7a4a28'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-26, 0); c.lineTo(-32, -13); c.stroke(); c.save(); c.translate(-33, -14); c.beginPath(); c.moveTo(1, -7); c.quadraticCurveTo(-8, -9 + w, -18, -6 + w); c.lineTo(-17, 6 + w); c.quadraticCurveTo(-8, 4 + w, 1, 5); voll(c, '#26303c'); c.translate(-8, w * .7); kreis(c, 0, 0, 3.4); voll(c, '#ffb35a'); c.beginPath(); c.moveTo(-3.2, -1.5); c.lineTo(-2.8, -5.2); c.lineTo(-.4, -3); c.moveTo(3.2, -1.5); c.lineTo(2.8, -5.2); c.lineTo(.4, -3); c.fill(); c.fillStyle = '#26303c'; c.fillRect(-1.9, -.8, 1.2, 1.2); c.fillRect(.7, -.8, 1.2, 1.2); c.restore(); },
    ballon(c, t) { [['#ff6f7d', -8, -20], ['#ffd95a', 1, -25], ['#5fb6ff', 9, -19]].forEach(([f, x, y], i) => { const w = Math.sin(t * 1.6 + i) * 2.5; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-25, 0); c.quadraticCurveTo(-25 + x * .4, y * .5, -25 + x + w, y); c.stroke(); ell(c, -25 + x + w, y - 5, 5, 6); voll(c, f); ell(c, -26.5 + x + w, y - 7, 1.4, 2); voll(c, 'rgba(255,255,255,.65)'); }); }
  };
  // o: Kurs a, Tempo v, Katze, Otter (Liste mit wahr/falsch), Laterne, gewählte Teile
  function boot(c, t, o) {
    const F = teil('rumpf', o.teile.rumpf).f, zier = o.teile.rumpf === 'weiss' ? ROT : F[0], a = o.a || 0, kr = Math.sin(t * 1.3) * .8; c.lineJoin = 'round';
    c.save(); c.translate(6, 9); c.rotate(a); rumpf(c, 31, 14); voll(c, 'rgba(10,50,65,.3)'); c.restore();
    c.rotate(a + Math.sin(t * 1.7) * .025);
    rumpf(c, 31, 14.5); voll(c, F[1]); c.save(); c.translate(-.5, -1); rumpf(c, 29, 12.6); voll(c, F[0]); c.restore();
    rumpf(c, 26, 10); voll(c, '#fff4dc'); rumpf(c, 23, 8); voll(c, '#c98f58');
    c.strokeStyle = '#a9713f'; c.lineWidth = 1; for (const y of [-4, 0, 4]) { c.beginPath(); c.moveTo(-17, y); c.lineTo(15, y); c.stroke(); } c.fillStyle = '#8c5a30'; c.fillRect(-9, -8, 4, 16);
    FIGUR[teil('figur', o.teile.figur).id](c);
    const sch = teil('wimpel', o.teile.wimpel).id; if (sch === 'blumen') SCHMUCK.blumen(c, t);
    if (o.katze) { c.save(); c.translate(-15, 0); c.strokeStyle = '#d97b26'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3, 2); c.quadraticCurveTo(-7, 6 + Math.sin(t * 3) * 2, -3, 7); c.stroke(); ell(c, -1, 0, 5, 3.9); voll(c, '#f0963a'); kreis(c, 4, 0, 3.3); c.fill(); c.beginPath(); c.moveTo(3, -2.5); c.lineTo(4, -5.5); c.lineTo(6, -2.4); c.moveTo(3, 2.5); c.lineTo(4, 5.5); c.lineTo(6, 2.4); c.fill(); kreis(c, 6, 0, 1.2); voll(c, '#fff'); c.restore(); }
    (o.otter || []).forEach((da, i, L) => { if (!da) return; const y = (i - (L.length - 1) / 2) * 6; kreis(c, 14, y, 3); voll(c, '#6e4a34'); kreis(c, 15.5, y, 1.5); voll(c, '#d9b896'); });
    // Segel, vom Wind gebauscht
    const wb = 9 + 5 * Math.min(1, (o.v || 0) / 160) + kr; c.save(); c.translate(3, 0); c.rotate(Math.sin(a) * .32);
    c.beginPath(); c.moveTo(4, -23); c.quadraticCurveTo(8 + wb * 3, 6, 4, 29); c.quadraticCurveTo(4, 6, 4, -23); voll(c, 'rgba(60,35,30,.22)');
    c.strokeStyle = '#7a4a28'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1, -27); c.lineTo(-1, 27); c.stroke();
    c.beginPath(); c.moveTo(0, -25); c.quadraticCurveTo(wb * 3.1, 0, 0, 25); c.quadraticCurveTo(wb * .12, 0, 0, -25); c.closePath(); voll(c, '#fffdf4'); c.save(); c.clip(); MUSTER[teil('segel', o.teile.segel).id](c, zier); c.beginPath(); c.moveTo(0, -25); c.quadraticCurveTo(wb * 1.5, 0, 0, 25); voll(c, 'rgba(70,50,100,.14)'); c.restore();
    kreis(c, 0, 0, 2.8); voll(c, '#5b361c'); c.restore();
    if (sch !== 'blumen') SCHMUCK[sch](c, t, zier); if (o.nacht) { kreis(c, 27, 0, 2.6); voll(c, '#ffe58c'); }
  }

  // --- Meereswesen, von oben gesehen, nur Opa Brumm von der Seite
  function arm(c, x, y, w, l, d, ph, f, f2) { // Ein Krakenarm aus immer kleineren Kreisen
    let a = w; for (let i = 0; i < 16; i++) { const q = i / 16; a += Math.sin(ph + i * .42) * .16; x += Math.cos(a) * l / 16; y += Math.sin(a) * l / 16; kreis(c, x, y, d * (1 - q * .82)); voll(c, f); if (i % 2 && i < 13) { kreis(c, x - Math.sin(a) * d * (1 - q) * .4, y + Math.cos(a) * d * (1 - q) * .4, d * .2 * (1 - q * .7)); voll(c, f2); } }
  }
  const WESENB = {
    tintje(c, t) {
      for (let i = 0; i < 8; i++) arm(c, 0, 14, i / 8 * TAU + .2, 74 + (i % 3) * 9, 10, t * 1.5 + i * 1.3, '#c5507a', '#f3b3c8');
      ell(c, 2, -8, 32, 36); voll(c, '#a83a62'); ell(c, 0, -11, 31, 34); voll(c, '#dc6a91'); for (const [x, y, r] of [[-14, -30, 5], [4, -36, 4], [14, -24, 6], [-4, -22, 3]]) { kreis(c, x, y, r); voll(c, '#ee93b1'); }
      for (const s of [-1, 1]) { kreis(c, s * 13, 6, 9); voll(c, '#fff'); const b = Math.sin(t * .7) > .96 ? .15 : 1; ell(c, s * 13 + Math.sin(t * .8) * 2.5, 7, 4.6, 5.4 * b); voll(c, '#2a1730'); kreis(c, s * 13 + 2, 5, 1.6); voll(c, '#fff'); } c.strokeStyle = '#8a2a50'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); c.arc(0, 15, 7, .25, Math.PI - .25); c.stroke();
    },
    moos(c, t) {
      const p = Math.sin(t * 1.4) * .22; for (const [x, y, w, s] of [[44, -34, -.7 + p, 1], [44, 34, .7 - p, 1], [-42, -36, -2.3 - p, .8], [-42, 36, 2.3 + p, .8]]) { c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); ell(c, 16, 0, 27, 11); voll(c, '#6d8f52'); ell(c, 14, -2, 20, 6); voll(c, '#8fb06a'); c.restore(); }
      ell(c, 70 + Math.sin(t * .9) * 3, 0, 20, 15); voll(c, '#7ea05c'); ell(c, 68 + Math.sin(t * .9) * 3, -3, 14, 9); voll(c, '#9dbf77'); for (const s of [-1, 1]) { kreis(c, 80 + Math.sin(t * .9) * 3, s * 7, 3.6); voll(c, '#fff'); kreis(c, 81 + Math.sin(t * .9) * 3, s * 7, 2.1); voll(c, '#1f2a22'); }
      ell(c, 0, 0, 62, 51); voll(c, '#4a5a34'); ell(c, -2, -3, 58, 47); voll(c, '#7d8f4c'); c.strokeStyle = '#5c6e38'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { const w = i / 6 * TAU + .5; c.beginPath(); c.moveTo(Math.cos(w) * 22 - 2, Math.sin(w) * 18 - 3); c.lineTo(Math.cos(w) * 57 - 2, Math.sin(w) * 46 - 3); c.stroke(); } c.beginPath(); for (let i = 0; i <= 6; i++) { const w = i / 6 * TAU + .5; c.lineTo(Math.cos(w) * 23 - 2, Math.sin(w) * 19 - 3); } c.stroke();
      ell(c, -8, -8, 30, 22, .2); voll(c, '#f2d891'); ell(c, -9, -10, 25, 17, .2); voll(c, '#86c05a');
      for (const [x, y, m] of [[-24, -8, .9], [-6, -14, 1.15], [10, -4, .85]]) { c.save(); c.translate(x, y); c.scale(m, m); c.strokeStyle = '#9a6b3b'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(1, -6, 4, -14); c.stroke(); for (let i = 0; i < 7; i++) { const w = i / 7 * TAU + Math.sin(t + m * 9) * .08; c.beginPath(); c.moveTo(4, -14); c.quadraticCurveTo(4 + Math.cos(w) * 10, -14 + Math.sin(w) * 10 - 5, 4 + Math.cos(w) * 17, -14 + Math.sin(w) * 15); c.quadraticCurveTo(4 + Math.cos(w + .4) * 8, -14 + Math.sin(w + .4) * 8, 4, -14); voll(c, i % 2 ? '#2f8a55' : '#4fae66'); } c.restore(); }
    },
    zapf(c, t) {
      const f = Math.sin(t * 2) * 5; c.beginPath(); c.moveTo(-62, f * .5); c.quadraticCurveTo(-84, -26 + f, -92, -20 + f); c.quadraticCurveTo(-80, f, -92, 20 + f); c.quadraticCurveTo(-84, 26 + f, -62, f * .5); voll(c, '#6f8ba6');
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(22, s * 18); c.quadraticCurveTo(10, s * 40, -8, s * 40); c.quadraticCurveTo(-2, s * 26, 4, s * 18); voll(c, '#6f8ba6'); }
      c.beginPath(); c.moveTo(54, 0); c.bezierCurveTo(48, -28, -10, -30, -66, -4); c.lineTo(-66, 4); c.bezierCurveTo(-10, 30, 48, 28, 54, 0); voll(c, '#a9c1d3'); c.beginPath(); c.moveTo(48, -4); c.bezierCurveTo(38, -22, -10, -22, -50, -5); c.quadraticCurveTo(0, -12, 48, -4); voll(c, '#d5e4ee');
      for (const [x, y, r] of [[-30, -6, 4], [-14, 9, 5], [2, -12, 4], [14, 10, 3.5], [-42, 4, 3], [-4, 2, 3], [24, -8, 3]]) { ell(c, x, y, r * 1.3, r); voll(c, '#7f9bb5'); }
      c.beginPath(); c.moveTo(50, -4); c.lineTo(112, 0); c.lineTo(50, 4); voll(c, '#fff3d6'); c.strokeStyle = '#cda968'; c.lineWidth = 1.6; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(54 + i * 5.4, -3.4 + i * .3); c.lineTo(57 + i * 5.4, 3.2 - i * .3); c.stroke(); }
      for (const s of [-1, 1]) { kreis(c, 38, s * 13, 3.6); voll(c, '#17303f'); kreis(c, 39, s * 13 - 1, 1.2); voll(c, '#fff'); ell(c, 32, s * 17, 4, 2.4); voll(c, 'rgba(255,150,160,.6)'); }
    },
    nox(c, t) {
      const f = Math.sin(t * 1.6), s = 1 - .14 * f; c.strokeStyle = '#2a2560'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-38, 0); c.quadraticCurveTo(-74, Math.sin(t) * 12, -112, Math.sin(t - 1) * 22); c.stroke();
      const leib = () => { c.beginPath(); c.moveTo(48, -13); c.quadraticCurveTo(40, 0, 48, 13); c.bezierCurveTo(34, 34, 18, 58 * s, -20, 88 * s); c.bezierCurveTo(-14, 44, -30, 22, -46, 0); c.bezierCurveTo(-30, -22, -14, -44, -20, -88 * s); c.bezierCurveTo(18, -58 * s, 34, -34, 48, -13); }; leib(); voll(c, '#1f1b52'); c.save(); c.translate(-2, -4); leib(); voll(c, '#3b3590'); c.clip();
      c.globalAlpha = .5; ell(c, 0, -34, 40, 16, -.6); voll(c, '#6a5cc9'); ell(c, -4, 36, 34, 12, .7); voll(c, '#51489c'); c.globalAlpha = 1; for (let i = 0; i < 22; i++) { const x = ((i * 47) % 84) - 40, y = ((i * 71) % 150) - 75; c.globalAlpha = .5 + .5 * Math.sin(t * 2 + i); stern(c, x, y, 1.6 + i % 3 * 1.1, 4, .35); voll(c, i % 4 ? '#e8e4ff' : '#ffe58c'); } c.restore();
      for (const q of [-1, 1]) { c.strokeStyle = '#3b3590'; c.lineWidth = 8; c.beginPath(); c.moveTo(44, q * 12); c.quadraticCurveTo(58, q * 16, 60, q * 8); c.stroke(); kreis(c, 32, q * 19, 4.6); voll(c, '#fff'); kreis(c, 33.5, q * 19, 2.6); voll(c, '#0d0b2a'); }
    },
    fauch(c, t) {
      const P = []; for (let i = 0; i < 9; i++) P.push([28 - i * 17, Math.sin(t * 1.3 - i * .7) * (4 + i * 2.2), 25 - i * 2.1]); for (let i = 8; i >= 0; i--) { const [x, y, r] = P[i]; kreis(c, x + 2, y + 5, r); voll(c, '#e7a9bd'); } for (let i = 8; i >= 0; i--) { const [x, y, r] = P[i]; for (const [a, b] of [[-.5, -.4], [.5, -.35], [0, .35], [0, -.1]]) { kreis(c, x + a * r, y + b * r, r * .72); voll(c, '#fff4f4'); } if (i % 2) { c.beginPath(); c.moveTo(x - 6, y - r * .9); c.lineTo(x, y - r * 1.55); c.lineTo(x + 6, y - r * .9); voll(c, '#f59ab5'); } }
      const [hx, hy] = P[0]; c.save(); c.translate(hx + 24, hy); for (const q of [-1, 1]) { c.strokeStyle = '#f6c667'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, q * 14); c.quadraticCurveTo(-22, q * 26, -30, q * 20); c.stroke(); c.strokeStyle = '#f59ab5'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(24, q * 6); c.quadraticCurveTo(38, q * (18 + Math.sin(t * 2) * 4), 46, q * 12); c.stroke(); }
      ell(c, 2, 0, 27, 21); voll(c, '#fff'); ell(c, 21, 0, 13, 12); voll(c, '#ffe3ea'); for (const q of [-1, 1]) { kreis(c, 27, q * 4, 1.8); voll(c, '#d9688c'); kreis(c, 7, q * 11, 5); voll(c, '#5a3350'); kreis(c, 8.6, q * 11 - 1.4, 1.7); voll(c, '#fff'); ell(c, 12, q * 17, 5, 3); voll(c, 'rgba(255,140,165,.55)'); } c.restore();
      for (let i = 0; i < 4; i++) { const q = (t * .35 + i / 4) % 1; c.globalAlpha = 1 - q; c.strokeStyle = '#fff'; c.lineWidth = 1.6; kreis(c, hx + 58 + q * 40, hy + Math.sin(i * 5 + t) * 14 - q * 20, 3 + i % 3 * 2 + q * 4); c.stroke(); } c.globalAlpha = 1;
    },
    brumm(c, t) {
      const f = Math.sin(t * 2.4) * 6; c.beginPath(); c.moveTo(-42, 0); c.lineTo(-76, -22 + f); c.quadraticCurveTo(-66, f, -76, 24 + f); voll(c, '#1f5a5c'); c.beginPath(); c.moveTo(-14, -36); c.quadraticCurveTo(-28, -58, -44, -46); c.lineTo(-34, -24); voll(c, '#1f5a5c');
      ell(c, 0, 2, 52, 42); voll(c, '#17474c'); ell(c, 0, -2, 50, 39); voll(c, '#2f7f7c'); ell(c, -10, -16, 30, 14, -.3); voll(c, '#47a094'); for (const [x, y, r] of [[-28, 6, 4], [-20, 20, 5], [-34, -8, 3], [-6, 26, 3.4]]) { kreis(c, x, y, r); voll(c, '#226662'); }
      c.beginPath(); c.moveTo(6, 10); c.quadraticCurveTo(30, 4, 50, 8); c.quadraticCurveTo(44, 34, 20, 34); c.quadraticCurveTo(6, 26, 6, 10); voll(c, '#0c2a30'); c.fillStyle = '#fffbe6'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(11 + i * 7.6, 9 - i * .5); c.lineTo(14 + i * 7.6, 19); c.lineTo(17 + i * 7.6, 8 - i * .4); c.fill(); c.beginPath(); c.moveTo(14 + i * 6, 31); c.lineTo(17 + i * 6, 23); c.lineTo(20 + i * 6, 31); c.fill(); }
      kreis(c, 22, -10, 10); voll(c, '#fff'); kreis(c, 25, -9, 5); voll(c, '#10272b'); kreis(c, 27, -11, 1.8); voll(c, '#fff'); c.strokeStyle = '#d6e6e2'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(12, -23); c.quadraticCurveTo(22, -28, 34, -21); c.stroke(); c.save(); c.translate(-6, 16); c.rotate(.3 + f * .04); ell(c, -8, 0, 14, 8); voll(c, '#1f5a5c'); c.restore();
      c.strokeStyle = '#1f5a5c'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(8, -38); c.quadraticCurveTo(24, -80, 58, -58 + f * .4); c.stroke(); leucht(c, WARM, 60, -52 + f * .4, 44 + Math.sin(t * 3) * 3); c.fillStyle = '#4a3a2a'; c.fillRect(54, -61 + f * .4, 12, 3); c.beginPath(); c.roundRect(53, -58 + f * .4, 14, 15, 5); voll(c, '#ffe9a0');
    }
  };
  const wesen = (c, id, x, y, t, al = 1, m = 1, a = 0) => { c.save(); c.translate(x, y); if (a) c.rotate(a); c.scale(m, m); c.globalAlpha *= al; WESENB[id](c, t); c.restore(); c.globalAlpha = 1; };

  // --- Händlerschiff von Kapitänin Zimt, von oben
  function zimt(c, h, t) {
    c.save(); c.translate(h.x, h.y); c.save(); c.translate(9, 13); c.rotate(h.a); rumpf(c, 62, 25); voll(c, 'rgba(10,45,60,.3)'); c.restore(); c.rotate(h.a + Math.sin(t * 1.2) * .02); rumpf(c, 62, 26); voll(c, '#5b2e17'); c.save(); c.translate(-1, -1.5); rumpf(c, 59, 23); voll(c, '#a4562a'); c.restore(); rumpf(c, 54, 19); voll(c, '#f0c05a'); rumpf(c, 51, 17); voll(c, '#c98f58');
    c.strokeStyle = '#a9713f'; c.lineWidth = 1.2; for (const y of [-10, -5, 0, 5, 10]) { c.beginPath(); c.moveTo(-42, y); c.lineTo(34, y); c.stroke(); } for (const [x, y, f] of [[-28, -9, '#d99a4e'], [-26, 8, '#8f5a2e'], [-14, 10, '#d99a4e'], [22, -8, '#8f5a2e'], [24, 7, '#6f9c6a']]) { c.fillStyle = 'rgba(60,30,10,.35)'; c.fillRect(x - 5, y - 4, 13, 12); c.fillStyle = f; c.fillRect(x - 6, y - 6, 12, 11); }
    for (const [x, l, f] of [[18, 34, '#e8892f'], [-16, 40, '#d96a24']]) { c.strokeStyle = '#5a3418'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, -l); c.lineTo(x, l); c.stroke(); const w = 30 + Math.sin(t * 1.4 + x) * 2; c.beginPath(); c.moveTo(x + 1, -l + 2); c.quadraticCurveTo(x + w, 0, x + 1, l - 2); c.quadraticCurveTo(x + 5, 0, x + 1, -l + 2); voll(c, f); c.save(); c.clip(); c.fillStyle = '#ffd98a'; for (let k = -3; k <= 3; k++) c.fillRect(x, k * 14 - 2.5, 40, 5); c.restore(); }
    kreis(c, -44, 0, 6); voll(c, '#7b3a56'); kreis(c, -43, 0, 4.4); voll(c, '#c98a62'); kreis(c, -46, 0, 5); voll(c, '#3a1f16'); c.restore();
    c.save(); c.translate(h.x, h.y); c.strokeStyle = '#ffe07a'; c.lineWidth = 3; c.globalAlpha = .45 + .25 * Math.sin(t * 4); c.setLineDash([12, 12]); c.lineDashOffset = -t * 16; kreis(c, 0, 0, 96); c.stroke(); c.restore(); c.setLineDash([]); c.globalAlpha = 1;
  }
  function tor(c, o, t, an) { // Zwei Bojen und dazwischen ein Band
    const nx = -Math.sin(o.a), ny = Math.cos(o.a), w = Math.sin(t * 2) * 2; c.save(); c.globalAlpha = an ? 1 : .42; if (an) { c.strokeStyle = 'rgba(255,230,130,.85)'; c.lineWidth = 5; c.setLineDash([12, 10]); c.lineDashOffset = -t * 30; c.beginPath(); c.moveTo(o.x + nx * 46, o.y + ny * 46); c.lineTo(o.x - nx * 46, o.y - ny * 46); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(255,230,130,.16)'; kreis(c, o.x, o.y, 58); c.fill(); }
    for (const s of [-1, 1]) { const x = o.x + nx * 52 * s, y = o.y + ny * 52 * s + w * s; ell(c, x + 4, y + 8, 14, 6); voll(c, 'rgba(10,45,60,.3)'); ell(c, x, y + 4, 14, 8); voll(c, s > 0 ? '#a51c40' : '#1f6a45'); c.beginPath(); c.moveTo(x - 12, y + 3); c.lineTo(x - 4, y - 18); c.lineTo(x + 4, y - 18); c.lineTo(x + 12, y + 3); voll(c, s > 0 ? ROT : '#3b9a6a'); c.beginPath(); c.moveTo(x - 9, y - 4); c.lineTo(x - 7, y - 10); c.lineTo(x + 7, y - 10); c.lineTo(x + 9, y - 4); voll(c, '#fff'); c.strokeStyle = '#6d4224'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 18); c.lineTo(x, y - 36); c.stroke(); c.beginPath(); c.moveTo(x, y - 36); c.lineTo(x + 15, y - 31 + w); c.lineTo(x, y - 26); voll(c, '#ffd95a'); } c.restore();
  }

  // Unter dem Boot: große Schatten und scheue Wesen
  function unten(c, W, t, sicht, ring) {
    for (const o of W.schatten) if (sicht(o.x, o.y, 80)) { const al = Math.min(1, o.t, 18 - o.t); c.save(); c.translate(o.x, o.y); c.rotate(o.a); c.globalAlpha = al * .5; const f = Math.sin(t * 3 + o.x) * 6; c.fillStyle = '#0a2c44'; c.beginPath(); c.moveTo(44, 0); c.bezierCurveTo(30, -19, -10, -17, -32, -3); c.lineTo(-56, -15 + f); c.quadraticCurveTo(-48, f * .4, -56, 15 + f); c.lineTo(-32, 3); c.bezierCurveTo(-10, 17, 30, 19, 44, 0); c.fill(); c.beginPath(); c.moveTo(10, -13); c.lineTo(-6, -27); c.lineTo(-10, -11); c.moveTo(10, 13); c.lineTo(-6, 27); c.lineTo(-10, 11); c.fill(); c.restore(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; for (let i = 0; i < 2; i++) { const q = (t * .5 + i / 2) % 1; c.globalAlpha = al * (1 - q) * .8; kreis(c, o.x, o.y, 20 + q * 34); c.stroke(); } c.globalAlpha = 1; ring(o.x, o.y, 62, o.p); }
    if (W.wesen) { const w = W.wesen, al = Math.min(1, w.t * .8) * (1 - w.scheu * .75); ell(c, w.x + 6, w.y + 12, 92, 74); voll(c, `rgba(8,40,62,${.2 * al})`); wesen(c, w.id, w.x, w.y + Math.sin(t * 1.2) * 3, t, al); ring(w.x, w.y, 118, w.p); if (w.scheu > .05) { c.strokeStyle = 'rgba(255,217,90,.95)'; c.lineWidth = 5; c.beginPath(); c.arc(w.x, w.y, 130, -Math.PI / 2, -Math.PI / 2 + TAU * w.scheu); c.stroke(); } }
    if (W.torN) tor(c, W.torN, t, false); if (W.tor) tor(c, W.tor, t, true);
  }
  const helfer = (c, W, t) => { for (const h of W.helfer) { const al = klem(Math.min(h.t * 2.4, (3.2 - h.t) * 1.6), 0, 1); wesen(c, h.id, h.x, h.y + (1 - al) * 20, t, al, .72); } };
  // Über dem Boot
  function oben(c, W, t, sicht) {
    helfer(c, W, t); if (W.handel && sicht(W.handel.x, W.handel.y, 130)) zimt(c, W.handel, t);
    const ziel = W.tor || W.handel || W.wesen; if (ziel && !sicht(ziel.x, ziel.y, -20)) { const a = Math.atan2(ziel.y - W.b.y, ziel.x - W.b.x); c.save(); c.translate(W.b.x + Math.cos(a) * 78, W.b.y + Math.sin(a) * 78); c.rotate(a); c.globalAlpha = .75 + .2 * Math.sin(t * 5); c.beginPath(); c.moveTo(13, 0); c.lineTo(-7, -10); c.lineTo(-3, 0); c.lineTo(-7, 10); c.closePath(); c.strokeStyle = 'rgba(9,48,58,.7)'; c.lineWidth = 5; c.stroke(); voll(c, W.tor ? '#ffd95a' : W.handel ? '#ffb25a' : '#ffc0d6'); c.restore(); }
  }
  // Dichter Nebel bei der besonderen Fahrt
  function dicht(c, x, y, L, O, R, U) { const g = c.createRadialGradient(x, y, 70, x, y, 225); g.addColorStop(0, 'rgba(226,238,238,0)'); g.addColorStop(.6, 'rgba(226,238,238,.72)'); g.addColorStop(1, 'rgba(226,238,238,.985)'); c.fillStyle = g; c.fillRect(L - 9, O - 9, R - L + 18, U - O + 18); }

  // --- Angeln: Bogen mit Ziel und Zeiger, in Bildschirmpunkten
  function angel(c, W, t, x, y, B, H) {
    const A = W.angel, r = Math.min(118, B * .29), mx = klem(x, r + 40, B - r - 40), my = klem(y - 30, r + 90, H - 120), wi = q => Math.PI * (1.14 + .72 * q), ein = Math.min(1, A.t * 5);
    c.fillStyle = `rgba(6,40,56,${.42 * ein})`; c.fillRect(0, 0, B, H); c.save(); c.translate(mx, my); c.scale(.8 + .2 * ein, .8 + .2 * ein); c.lineCap = 'round';
    // Fisch im Wasser: solange er kämpft, sieht man nur seinen Umriss
    const zug = A.ok ? 1 - A.ende / .55 : 0, za = Math.sin(t * 13) * (A.ende ? 0 : 4); c.save(); c.translate(za, 34 - A.hit * 9 - zug * 50); c.rotate(-.5 - zug * .5 + Math.sin(t * 6) * .12); const g = 1 + zug * .25; c.scale(g, g); c.globalAlpha = A.fehl >= 3 ? A.ende : .9; c.fillStyle = A.ok ? A.art.c1 : '#0a2c44'; c.beginPath(); c.moveTo(44, 0); c.bezierCurveTo(26, -24, -12, -20, -30, -3); c.lineTo(-52, -17); c.quadraticCurveTo(-44, 0, -52, 17); c.lineTo(-30, 3); c.bezierCurveTo(-12, 20, 26, 24, 44, 0); c.fill(); kreis(c, 27, -5, 4); voll(c, '#fff'); kreis(c, 28, -5, 2); voll(c, '#122'); c.restore(); c.globalAlpha = 1;
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -r + 12); c.lineTo(za + 18, 16 - A.hit * 9 - zug * 50); c.stroke();
    c.strokeStyle = 'rgba(6,34,48,.85)'; c.lineWidth = 27; c.beginPath(); c.arc(0, 0, r, wi(0), wi(1)); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 17; c.beginPath(); c.arc(0, 0, r, wi(0), wi(1)); c.stroke();
    if (!A.ende) { c.lineCap = 'butt'; c.strokeStyle = '#ffd95a'; c.lineWidth = 19; c.beginPath(); c.arc(0, 0, r, wi(Math.max(0, A.ziel - A.b / 2)), wi(Math.min(1, A.ziel + A.b / 2))); c.stroke(); c.strokeStyle = '#ff9a3d'; c.beginPath(); c.arc(0, 0, r, wi(A.ziel - A.b * .2), wi(A.ziel + A.b * .2)); c.stroke(); c.lineCap = 'round'; }
    const w = wi(A.pos), blink = A.pause > 0; c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.moveTo(Math.cos(w) * (r - 19), Math.sin(w) * (r - 19)); c.lineTo(Math.cos(w) * (r + 19), Math.sin(w) * (r + 19)); c.stroke(); c.strokeStyle = blink ? '#ffd95a' : ROT; c.lineWidth = 3.6; c.stroke();
    for (let i = 0; i < 3; i++) { kreis(c, (i - 1) * 26, 88, 8.5); voll(c, i < A.hit ? '#ffd95a' : 'rgba(255,255,255,.25)'); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); } c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 17px "Alegreya Sans",sans-serif'; c.fillText(A.ok ? 'Gefangen!' : A.fehl >= 3 ? 'Entwischt' : A.fehl ? `Noch ${3 - A.fehl} ${A.fehl === 2 ? 'Versuch' : 'Versuche'}` : 'Drück im gelben Feld', 0, 120); c.restore();
  }

  // Kleine Bilder fürs Logbuch
  function bildnis(cv, was, id, teile) {
    const q = Math.min(2, devicePixelRatio || 1), B = cv.clientWidth || 160, H = cv.clientHeight || 110; cv.width = B * q; cv.height = H * q; const c = cv.getContext('2d'); c.scale(q, q); c.translate(B / 2, H / 2);
    if (was === 'boot') { const m = Math.min(B / 92, H / 78); c.scale(m, m); boot(c, 1.2, { a: 0, v: 120, katze: true, nacht: 0, teile }); } else { const m = Math.min(B / 215, H / 172) * (id === 'zapf' ? .96 : 1); c.scale(m, m); if (id === 'brumm') c.translate(4, 12); if (id === 'fauch') c.translate(26, 0); if (id === 'nox') c.translate(22, 0); if (id === 'moos') c.translate(-10, 0); if (id === 'zapf') c.translate(-10, 0); WESENB[id](c, 1.1); }
  }
  return { MUSTER, FIGUR, SCHMUCK, boot, wesen, unten, oben, helfer, dicht, angel, bildnis, glut, leucht, teil, WARM, WEISS, stern };
})();
