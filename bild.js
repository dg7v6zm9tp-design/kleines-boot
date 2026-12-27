'use strict';
// Zeichnet die Ausfahrt. Licht kommt immer von links oben, Schatten fallen nach rechts unten.
const Bild = (() => {
  const cv = document.getElementById('see'), c = cv.getContext('2d');
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let B = 0, H = 0, dpr = 1, T = 0, masz = 1, fein = 1, takt = 17, taktN = 0;
  // Ruckelt es länger, wird etwas gröber gezeichnet (höchstens zweimal, nie unter 1 Bildpunkt je Pixel)
  function messen(ms) { if (ms > 120) return; takt += (ms - takt) * .03; if (++taktN > 150 && takt > 27 && fein > .6 && dpr > 1.05) { fein = Math.max(fein * .75, 1 / Math.min(2, devicePixelRatio || 1)); taktN = 0; takt = 17; groesse(); } }
  const kam = { x: 0, y: 60, ax: 0, ay: 0 };
  const FARB = [
    { tief: '#2a9393', hell: '#3aa9a4', flach: '#86d6c2', schaum: '#d8f6ea', sand: '#f3d892', sand2: '#d9b566', gras: '#7cb553', gras2: '#5b9642', baum: '#3f7d3c', baum2: '#5a9a48' },
    { tief: '#1ba3ad', hell: '#30bcbf', flach: '#97ecd6', schaum: '#e2fff4', sand: '#fbe3b0', sand2: '#e6bd84', gras: '#8dc85e', gras2: '#64a748', baum: '#2f8a55', baum2: '#4fae66' },
    { tief: '#2f6f94', hell: '#3f86aa', flach: '#93c9d8', schaum: '#e6f6fa', sand: '#d9dfe0', sand2: '#aab8bf', gras: '#f4f8f8', gras2: '#cfdde2', baum: '#3a6b63', baum2: '#5c8f82' },
    { tief: '#4b51a3', hell: '#6066bb', flach: '#a7a5e6', schaum: '#eceaff', sand: '#f0d3dd', sand2: '#cda5bd', gras: '#8f86cf', gras2: '#6e66b3', baum: '#51489c', baum2: '#7b70c6' },
    { tief: '#e08fa4', hell: '#eaa5b0', flach: '#ffdccf', schaum: '#fffaf2', sand: '#fff3da', sand2: '#e6bfa6', gras: '#b9dc92', gras2: '#8fc07a', baum: '#d9688c', baum2: '#f49ab6' }
  ];
  const ROT = '#d62b55', HOLZ = '#a8693a';

  function groesse() {
    dpr = Math.min(2, devicePixelRatio || 1) * fein; B = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(B * dpr); cv.height = Math.round(H * dpr);
  }
  function rohling(w, h, f, q = 3) { const k = document.createElement('canvas'); k.width = w * q; k.height = h * q; const g = k.getContext('2d'); g.scale(q, q); g.translate(w / 2, h / 2); g.lineJoin = g.lineCap = 'round'; f(g); return { k, w, h }; }
  const setz = (s, x, y, m = 1) => c.drawImage(s.k, x - s.w * m / 2, y - s.h * m / 2, s.w * m, s.h * m);
  const kreis = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
  const kasten = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  function streu(n) { let a = n * 7919 + 13; return () => (a = (a * 16807) % 2147483647) / 2147483647; }

  // --- Wasser: eine Kachel mit kurzen Wellenstrichen, zweimal versetzt gezeichnet
  const KA = 420;
  function kachel(farbe, n, saat) {
    return rohling(KA, KA, g => {
      const r = streu(saat); g.strokeStyle = farbe;
      for (let i = 0; i < n; i++) {
        const x = r() * KA - KA / 2, y = r() * KA - KA / 2, l = 9 + r() * 20, h = 2 + r() * 3.5; g.lineWidth = 1.2 + r() * 1.6; g.globalAlpha = .35 + r() * .65;
        for (const ox of [-KA, 0, KA]) for (const oy of [-KA, 0, KA]) { g.beginPath(); g.moveTo(x + ox - l, y + oy); g.quadraticCurveTo(x + ox - l / 2, y + oy - h * 2, x + ox, y + oy); g.quadraticCurveTo(x + ox + l / 2, y + oy + h, x + ox + l, y + oy); g.stroke(); }
      }
    }, 2);
  }
  // Im weiten Meer gehen die Farben der Gegenden weich ineinander über
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), MIX = {}; function mische(a, b, m) { m = Math.round(m * 24) / 24; const k = a + '_' + b + '_' + m; if (!MIX[k]) { MIX[k] = {}; for (const f in FARB[a]) { const x = rgb(FARB[a][f]), y = rgb(FARB[b][f]); MIX[k][f] = '#' + x.map((v, i) => Math.round(v + (y[i] - v) * m).toString(16).padStart(2, '0')).join(''); } } return MIX[k]; }
  const WELLE = FARB.map((f, i) => [kachel(f.hell, 60, 3 + i), kachel(f.flach, 26, 40 + i)]);
  const FLECK = FARB.map(f => rohling(300, 300, g => { const v = g.createRadialGradient(0, 0, 10, 0, 0, 150); v.addColorStop(0, f.hell); v.addColorStop(1, f.hell + '00'); g.fillStyle = v; g.fillRect(-150, -150, 300, 300); }, 1));
  const schein = (farbe, a) => rohling(200, 200, g => { const v = g.createRadialGradient(0, 0, 0, 0, 0, 100); v.addColorStop(0, `rgba(${farbe},${a})`); v.addColorStop(.35, `rgba(${farbe},${a * .45})`); v.addColorStop(1, `rgba(${farbe},0)`); g.fillStyle = v; g.fillRect(-100, -100, 200, 200); }, 1);
  const WARM = schein('255,196,96', .75), STERNL = schein('190,205,255', .8), GOLDL = schein('255,226,120', .9), PLANK = schein('110,255,225', .55);

  // --- Fundsachen
  const WAREB = [
    rohling(44, 30, g => { g.rotate(.2); kasten(g, -16, -5, 32, 9, 2.5); g.fillStyle = '#8a5229'; g.fill(); kasten(g, -16, -6, 32, 7.5, 2.5); g.fillStyle = '#c38a53'; g.fill(); g.strokeStyle = '#a06a38'; g.lineWidth = 1; g.beginPath(); g.moveTo(-11, -3); g.lineTo(3, -3); g.moveTo(-3, -.5); g.lineTo(11, -.5); g.stroke(); kreis(g, 12.5, -2.5, 1.1); g.fillStyle = '#70421f'; g.fill(); }),
    rohling(40, 40, g => { g.rotate(-.14); kasten(g, -12, -12, 24, 24, 2.5); g.fillStyle = '#8b5427'; g.fill(); kasten(g, -12, -13, 24, 21, 2.5); g.fillStyle = '#d29a58'; g.fill(); g.strokeStyle = '#a56d35'; g.lineWidth = 2.2; g.strokeRect(-9.5, -10.5, 19, 16); g.beginPath(); g.moveTo(-9, 5); g.lineTo(9, -10); g.stroke(); g.fillStyle = '#ecc083'; g.fillRect(-11, -12.4, 22, 1.5); }),
    rohling(44, 40, g => { g.rotate(.28); kasten(g, -15, -9, 30, 20, 7); g.fillStyle = '#6d3f22'; g.fill(); kasten(g, -15, -10.5, 30, 19, 7); g.fillStyle = '#a9622f'; g.fill(); kasten(g, -14, -9.5, 28, 6, 4); g.fillStyle = '#c98047'; g.fill(); g.fillStyle = '#4f5b62'; g.fillRect(-9.5, -10.5, 3.2, 19); g.fillRect(6.3, -10.5, 3.2, 19); kreis(g, 0, -1, 2); g.fillStyle = '#5b3218'; g.fill(); }),
    rohling(48, 42, g => { g.rotate(-.08); kasten(g, -16, -8, 32, 21, 3); g.fillStyle = '#6b3320'; g.fill(); kasten(g, -16, -13, 32, 13, 6); g.fillStyle = '#a34a2d'; g.fill(); g.fillStyle = '#f0bf45'; g.fillRect(-16, -2, 32, 3); g.fillRect(-12, -13, 3.5, 25); g.fillRect(8.5, -13, 3.5, 25); kasten(g, -4, -4, 8, 9, 2); g.fillStyle = '#ffe08a'; g.fill(); kreis(g, 0, .5, 1.5); g.fillStyle = '#6b3320'; g.fill(); }),
    rohling(56, 56, g => { g.rotate(-.35); g.beginPath(); g.moveTo(-20, 4); g.quadraticCurveTo(-6, -4, 2, -12); g.quadraticCurveTo(8, -21, 17, -15); g.quadraticCurveTo(24, -9, 14, -7); g.quadraticCurveTo(12, 6, 0, 12); g.quadraticCurveTo(-12, 16, -20, 4); g.fillStyle = '#c98a1b'; g.fill(); g.beginPath(); g.moveTo(-18, 3); g.quadraticCurveTo(-5, -5, 3, -13); g.quadraticCurveTo(8, -20, 15, -15); g.quadraticCurveTo(10, -9, 9, -3); g.quadraticCurveTo(4, 6, -6, 7); g.quadraticCurveTo(-14, 8, -18, 3); g.fillStyle = '#ffd75c'; g.fill(); g.strokeStyle = '#b87812'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-10, 5); g.quadraticCurveTo(-2, 3, 3, -4); g.moveTo(-5, 8); g.quadraticCurveTo(3, 5, 6, -1); g.stroke(); kreis(g, 12, -14, 1.5); g.fillStyle = '#7a4a08'; g.fill(); })
  ];
  const BERN = [0, 1].map(e => rohling(30, 34, g => { g.beginPath(); g.moveTo(0, -11); g.bezierCurveTo(8, -5, 10, 3, 6, 8); g.bezierCurveTo(2, 12, -7, 12, -9, 5); g.bezierCurveTo(-11, -2, -5, -6, 0, -11); g.fillStyle = '#c4680a'; g.fill(); g.beginPath(); g.moveTo(-1, -9); g.bezierCurveTo(6, -4, 7, 2, 4, 5); g.bezierCurveTo(0, 8, -6, 7, -7, 3); g.bezierCurveTo(-8, -2, -4, -5, -1, -9); g.fillStyle = '#ffae2e'; g.fill(); g.strokeStyle = '#ffe9a8'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-4, 1); g.quadraticCurveTo(-4, -3, -1, -6); g.stroke(); }));
  const POST = rohling(34, 48, g => { g.rotate(.5); kasten(g, -7, -7, 14, 25, 5); g.fillStyle = '#5aa67c'; g.fill(); kasten(g, -3, -17, 6, 12, 2); g.fill(); kasten(g, -3.5, -20, 7, 5, 1.5); g.fillStyle = '#b77a45'; g.fill(); kasten(g, -4, -3, 8, 16, 1.5); g.fillStyle = '#fff6dc'; g.fill(); g.fillStyle = ROT; g.fillRect(-4, 3, 8, 2.4); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-5.5, -4, 1.8, 16); });
  const FISCHF = ['#1d6f7c', '#1f5b8f', '#23427f', '#8a5aa8', '#e0a92c'];
  const FISCHB = FISCHF.map((f, i) => rohling(60, 44, g => {
    const m = [1, 1.25, 1.6, 1.5, 1.7][i]; g.scale(m, m); g.fillStyle = f;
    if (i === 3) { kreis(g, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-3, -5); g.lineTo(-6, -11); g.lineTo(1, -6); g.moveTo(-3, 5); g.lineTo(-6, 11); g.lineTo(1, 6); g.fill(); g.fillStyle = '#e9d3f5'; kreis(g, 3, -1.5, 1.4); g.fill(); }
    else if (i === 4) { g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(0, -11, -6, -1); g.lineTo(-16, 0); g.lineTo(-6, 1); g.quadraticCurveTo(0, 11, 8, 0); g.fill(); g.fillStyle = '#fff2bd'; for (const [x, y] of [[1, -3], [1, 3], [-2, 0]]) { kreis(g, x, y, 1); g.fill(); } }
    else { g.beginPath(); g.ellipse(0, 0, 8.5, 3.4, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-7, 0); g.lineTo(-13, -4); g.lineTo(-11.5, 0); g.lineTo(-13, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(1, -1.2, 5.5, 1, 0, 0, TAU); g.fill(); }
  }));
  const PERLE = [['#f6e3ee', '#fff', '#c594b5'], ['#40304f', '#a58cc4', '#1f1530']].map(f => rohling(20, 20, g => { kreis(g, 0, 0, 7); g.fillStyle = f[2]; g.fill(); kreis(g, -.6, -.8, 6); g.fillStyle = f[0]; g.fill(); kreis(g, -2.4, -2.6, 2); g.fillStyle = f[1]; g.fill(); }));
  const sternPfad = (g, r) => { g.beginPath(); for (let i = 0; i < 8; i++) { const w = i * TAU / 8, q = i % 2 ? r * .34 : r; g.lineTo(Math.cos(w) * q, Math.sin(w) * q); } g.closePath(); };
  const STERN = [rohling(30, 30, g => { sternPfad(g, 11); g.fillStyle = '#fff'; g.fill(); }), rohling(56, 56, g => { sternPfad(g, 24); g.fillStyle = '#ffe07a'; g.fill(); sternPfad(g, 13); g.fillStyle = '#fff'; g.fill(); })];

  // --- Inseln
  function kontur(r, saat, ausb) { const z = streu(saat), a = z() * TAU, b = z() * TAU, e = z() * TAU; return (g, d) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60 * TAU, q = (r + d) * (1 + ausb * (.6 * Math.sin(2 * t + a) + .5 * Math.sin(3 * t + b) + .3 * Math.sin(5 * t + e))); g.lineTo(Math.cos(t) * q, Math.sin(t) * q * .94); } g.closePath(); }; }
  const schatten = 'rgba(20,50,60,.25)';
  function haus(g, x, y, m, dach) { g.save(); g.translate(x, y); g.scale(m, m); g.fillStyle = schatten; g.beginPath(); g.moveTo(-9, 8); g.lineTo(9, 8); g.lineTo(20, 13); g.lineTo(4, 13); g.fill(); g.fillStyle = '#fff8ea'; g.fillRect(-9, -4, 18, 12); g.fillStyle = '#e3d3bd'; g.fillRect(4, -4, 5, 12); g.fillStyle = dach; g.beginPath(); g.moveTo(-12, -3); g.lineTo(-6, -13); g.lineTo(6, -13); g.lineTo(12, -3); g.fill(); g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.moveTo(4, -3); g.lineTo(6, -13); g.lineTo(12, -3); g.fill(); g.fillStyle = '#4b6b78'; g.fillRect(-6, 0, 4, 4); g.fillStyle = '#7b4a2b'; g.fillRect(0, 1, 4, 7); g.restore(); }
  function baum(g, x, y, m, F, art) {
    g.save(); g.translate(x, y); g.scale(m, m); g.fillStyle = schatten; g.beginPath(); g.ellipse(6, 4, 11, 4.5, .2, 0, TAU); g.fill();
    if (art === 'palme') { g.strokeStyle = '#a9743f'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 3); g.quadraticCurveTo(1, -8, 5, -15); g.stroke(); for (let i = 0; i < 7; i++) { const w = i / 7 * TAU; g.fillStyle = i % 2 ? F.baum : F.baum2; g.save(); g.translate(5, -15); g.rotate(w); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8, -5, 14, 1); g.quadraticCurveTo(7, 1, 0, 0); g.fill(); g.restore(); } }
    else if (art === 'tanne') { g.fillStyle = '#6b4a30'; g.fillRect(-1.5, 0, 3, 5); for (let i = 0; i < 3; i++) { g.fillStyle = F.baum; g.beginPath(); g.moveTo(-9 + i * 2, 1 - i * 6); g.lineTo(0, -11 - i * 6); g.lineTo(9 - i * 2, 1 - i * 6); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-4 + i, -5 - i * 6); g.lineTo(0, -11 - i * 6); g.lineTo(3, -7 - i * 6); g.fill(); } }
    else { g.fillStyle = '#7a4f2e'; g.fillRect(-1.5, -2, 3, 6); kreis(g, 0, -9, 9); g.fillStyle = F.baum; g.fill(); kreis(g, -2.500, -11.500, 6); g.fillStyle = F.baum2; g.fill(); }
    g.restore();
  }
  function turm(g, x, y, m) { g.save(); g.translate(x, y); g.scale(m, m); g.fillStyle = schatten; g.beginPath(); g.moveTo(-7, 0); g.lineTo(7, 2); g.lineTo(34, 14); g.lineTo(26, 17); g.fill(); g.beginPath(); g.moveTo(-8, 1); g.lineTo(-5, -38); g.lineTo(5, -38); g.lineTo(8, 1); g.closePath(); g.save(); g.clip(); g.fillStyle = '#fffaf0'; g.fillRect(-9, -40, 18, 44); g.fillStyle = ROT; g.fillRect(-9, -30, 18, 9); g.fillRect(-9, -11, 18, 9); g.fillStyle = 'rgba(40,30,60,.16)'; g.fillRect(2, -40, 8, 44); g.restore(); g.fillStyle = '#3a4a55'; g.fillRect(-7.5, -40.500, 15, 3); g.fillStyle = '#ffe58c'; g.fillRect(-4, -48, 8, 8); g.strokeStyle = '#3a4a55'; g.lineWidth = 1.2; g.strokeRect(-4, -48, 8, 8); g.fillStyle = ROT; g.beginPath(); g.moveTo(-6.5, -47.500); g.quadraticCurveTo(0, -57, 6.5, -47.500); g.fill(); g.restore(); }
  function insel(i, see, sa, bau, W0) {
    if (i.fern || i.eigen) { // Fremde Inseln im weiten Meer und deine eigene
      const F = FARB[i.fern ? i.zone % 5 : 0], I = W0.eigen, form = i.fern ? Insel.fernForm(i) : (g, d) => Insel.umriss(g, I, d, i.r), w = (i.r + 74) * 2, s = rohling(w, w + 60, g => { if (i.fern) { Insel.fernGrund(g, i, F); return; } g.fillStyle = F.flach; g.globalAlpha = .28; form(g, 48); g.fill(); g.globalAlpha = .5; form(g, 27); g.fill(); g.globalAlpha = 1; Insel.aufSee(g, I, i.r); }, 2); s.form = form; return s;
    }
    const kleid = i.hafen ? W0.hafen : '', F = kleid === 'winter' ? Zusatz.farben(FARB[see], 0, 3) : Zusatz.farben(FARB[see], see, sa), r = i.r, form = kontur(r, 5 + i.art * 3 + see * 17, i.hafen ? .05 : .1), W = (r + 74) * 2, z = streu(i.art * 31 + see);
    const bA = kleid === 'winter' ? 'tanne' : see === 1 ? 'palme' : see === 2 || (sa === 3 && see === 0) ? 'tanne' : 'laub', k = r / 86;
    const s = rohling(W, W + 60, g => {
      g.fillStyle = F.flach; g.globalAlpha = .28; form(g, 48); g.fill(); g.globalAlpha = .5; form(g, 27); g.fill(); g.globalAlpha = 1;
      if (see === 1) for (let k = 0; k < 9; k++) { const w = z() * TAU, d = r + 22 + z() * 22; g.fillStyle = ['#ff8f8f', '#ffb27a', '#e77fc0'][k % 3]; g.globalAlpha = .8; for (let q = 0; q < 4; q++) { kreis(g, Math.cos(w) * d + z() * 11, Math.sin(w) * d + z() * 11, 3 + z() * 3); g.fill(); } g.globalAlpha = 1; }
      g.save(); g.translate(5, 8); g.fillStyle = 'rgba(15,60,75,.28)'; form(g, 3); g.fill(); g.restore();
      form(g, 0); g.fillStyle = F.sand2; g.fill(); g.save(); g.translate(-1.5, -4); form(g, -2); g.fillStyle = F.sand; g.fill();
      form(g, -15); g.fillStyle = F.gras2; g.fill(); g.translate(-1, -3); form(g, -17); g.fillStyle = F.gras; g.fill(); g.restore();
      if (i.hafen) {
        g.fillStyle = schatten; g.fillRect(-7, r - 12, 26, 44); g.fillStyle = '#8d5a33'; g.fillRect(-11, r - 18, 22, 48); g.fillStyle = '#c08a57'; for (let k = 0; k < 8; k++) g.fillRect(-11, r - 18 + k * 6, 22, 4.6); g.fillStyle = '#6d4224'; for (const [a, b] of [[-13, r + 2], [9, r + 2], [-13, r + 25], [9, r + 25]]) g.fillRect(a, b, 4, 9);
        const L = [[-14, () => turm(g, -34 * k, -14 * k, 1.35 + .13 * (bau.linse || 0))], [-34, () => baum(g, 48 * k, -34 * k, 1.1, F, bA)], [-52, () => baum(g, 12 * k, -46 * k, 1, F, bA)], [-26, () => haus(g, 14 * k, -26 * k, 1.25, '#3f7fa6')], [-4, () => haus(g, 44 * k, -6 * k, 1.25, ROT)], [12, () => haus(g, 14 * k, 10 * k, 1.35, '#e0893a')], [34, () => haus(g, -24 * k, 34 * k, 1.2, '#4f9a72')]];
        if (!bau.markt) L.push([28, () => baum(g, 42 * k, 28 * k, .95, F, bA)]); for (const [id, y] of [['juwel', -62], ['gast', -53], ['stube', -17], ['werk', 17], ['halle', 21], ['baeck', 43], ['markt', 44]]) L.push([y, () => Zusatz.hafenHaus(g, id, r, bau[id])]);
        if (W0.bankHaus) L.push([6, () => Bank.haus(g, r)]); L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); if (kleid) Feste.hafen(g, kleid, k, r);
      } else if (i.art === 1) { baum(g, -20, -10, 1.15, F, bA); baum(g, 6, -20, 1.3, F, bA); baum(g, 20, 4, 1.05, F, bA); baum(g, -8, 12, 1.2, F, bA); }
      else if (i.art === 2) { for (const [x, y, m] of [[-10, 4, 16], [10, -4, 19], [2, 14, 11]]) { g.fillStyle = '#77858c'; g.beginPath(); g.moveTo(x - m, y + 4); g.lineTo(x - m * .5, y - m); g.lineTo(x + m * .4, y - m * 1.1); g.lineTo(x + m, y + 4); g.fill(); g.fillStyle = '#a9b6ba'; g.beginPath(); g.moveTo(x - m, y + 4); g.lineTo(x - m * .5, y - m); g.lineTo(x + m * .1, y - m * .5); g.lineTo(x - m * .1, y + 4); g.fill(); } baum(g, -20, 18, .8, F, bA); }
      else if (i.art === 3) { haus(g, -18, -10, 1.2, ROT); haus(g, 14, -20, 1.1, '#3f7fa6'); haus(g, 12, 10, 1.25, '#e0893a'); baum(g, -12, 22, 1, F, bA); baum(g, 36, -8, .9, F, bA); }
      else if (i.art === 4) { for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#e8c555' : '#d3a93c'; g.fillRect(-26 + k * 8, 2 + k, 7, 19); } g.fillStyle = schatten; g.beginPath(); g.ellipse(20, 6, 16, 5, .2, 0, TAU); g.fill(); g.fillStyle = '#fff8ea'; g.beginPath(); g.moveTo(3, 5); g.lineTo(6, -22); g.lineTo(18, -22); g.lineTo(21, 5); g.fill(); g.fillStyle = '#6d4a86'; g.beginPath(); g.moveTo(3, -21); g.lineTo(12, -32); g.lineTo(21, -21); g.fill(); }
      else { baum(g, -26, -8, 1, F, bA); for (const [x, y] of [[0, -8], [18, 6], [-6, 14], [10, 22], [22, -16]]) { g.fillStyle = schatten; g.beginPath(); g.ellipse(x + 2, y + 5, 8, 3, 0, 0, TAU); g.fill(); g.fillStyle = '#fffdf6'; for (const [a, b] of [[-4, 0], [0, -2], [4, 0], [0, 2]]) { kreis(g, x + a, y + b, 4); g.fill(); } kreis(g, x + 7, y - 1, 2.6); g.fillStyle = '#4a4450'; g.fill(); } }
    }, 2);
    s.form = form; return s;
  }
  let IB = new Map(), IBk = '';

  // --- Boot mit Segel, Katze und Laterne
  function rumpf(g, l, b) { g.beginPath(); g.moveTo(l, 0); g.bezierCurveTo(l * .55, -b * 1.15, -l * .5, -b * 1.05, -l * .92, -b * .62); g.quadraticCurveTo(-l * 1.02, 0, -l * .92, b * .62); g.bezierCurveTo(-l * .5, b * 1.05, l * .55, b * 1.15, l, 0); g.closePath(); }
  function boot(W) { const b = W.b; c.save(); c.translate(b.x, b.y); Neu.boot(c, T, { a: b.a, v: b.v, katze: W.s.fl.katze, otter: W.otter.map(o => !o.ziel), nacht: W.s.nacht, teile: W.teile }); c.restore(); }
  function moewe(m, t) { const fl = Math.sin(t * 9 + m.i * 2); c.save(); c.translate(m.x + 14, m.y + 22); c.rotate(m.a); c.globalAlpha = .18; c.fillStyle = '#0c3b48'; c.beginPath(); c.ellipse(0, 0, 4, 10, 0, 0, TAU); c.fill(); c.restore(); c.save(); c.translate(m.x, m.y - 8); c.rotate(m.a); for (const q of [-1, 1]) { c.save(); c.scale(1, q * (.72 + .28 * fl)); c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(5, 9, -2, 18); c.quadraticCurveTo(-2, 8, -4, 0); c.closePath(); c.fillStyle = '#eef4f5'; c.fill(); c.beginPath(); c.moveTo(1, 12); c.lineTo(-2, 18); c.lineTo(-1.500, 11); c.fillStyle = '#4c5a62'; c.fill(); c.restore(); } c.beginPath(); c.ellipse(0, 0, 7.500, 3, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(7, -1.200); c.lineTo(11, 0); c.lineTo(7, 1.200); c.fillStyle = '#f2a531'; c.fill(); if (m.z) { } c.restore(); }
  function walB(w) {
    c.save(); c.translate(w.x, w.y); c.rotate(w.a); const f = Math.sin(T * 1.6), al = Math.min(1, w.t); c.globalAlpha = .85 * al;
    c.fillStyle = 'rgba(10,45,70,.28)'; c.beginPath(); c.ellipse(4, 12, 80, 32, 0, 0, TAU); c.fill();
    c.fillStyle = '#28567c'; c.beginPath(); c.moveTo(78, 0); c.bezierCurveTo(70, -34, 5, -38, -50, -9); c.lineTo(-88, f * 5 - 4); c.lineTo(-88, f * 5 + 4); c.lineTo(-50, 9); c.bezierCurveTo(5, 38, 70, 34, 78, 0); c.fill();
    c.beginPath(); c.moveTo(-82, f * 5); c.quadraticCurveTo(-98, -30 + f * 5, -112, -28 + f * 7); c.quadraticCurveTo(-100, f * 6, -112, 28 + f * 7); c.quadraticCurveTo(-98, 30 + f * 5, -82, f * 5); c.fill();
    for (const q of [-1, 1]) { c.beginPath(); c.moveTo(30, q * 22); c.quadraticCurveTo(14, q * (46 + f * 3), -8, q * 48); c.quadraticCurveTo(0, q * 34, 8, q * 24); c.fill(); }
    c.fillStyle = '#3b7099'; c.beginPath(); c.ellipse(20, -6, 44, 12, -.05, 0, TAU); c.fill(); c.fillStyle = '#17395a'; c.beginPath(); c.ellipse(24, 0, 5, 2, 0, 0, TAU); c.fill(); kreis(c, 60, -17, 2.600); c.fill(); kreis(c, 60, 17, 2.600); c.fill(); c.restore(); c.globalAlpha = 1;
    ring(w.x, w.y, 104, w.p);
  }
  function ring(x, y, r, p) { if (p <= 0) return; c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.3)'; kreis(c, x, y, r); c.stroke(); c.strokeStyle = '#fff'; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, p)); c.stroke(); }

  // --- Lebendige Kleinigkeiten
  let gischt = [], flug = [], text = [], funken = [], spur = 0, ohren = [];
  function leer() { gischt = []; flug = []; text = []; funken = []; summe = {}; }
  const spritz = (x, y, n, f, v = 90, r = 3) => { n = Math.ceil(n * FU[zahlen]); if (ruhig) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.4 + Math.random() * .8); funken.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, t: 0, d: .5 + Math.random() * .5, r: r * (.5 + Math.random()), f }); } };
  let zahlen = 'summe', summe = {}; const FL = { alle: 80, summe: 34, aus: 22 }, FU = { alle: 1, summe: .6, aus: .45 }, INSELP = new Path2D(ICON.insel), RP = Object.fromEntries(RES.map(r => [r, new Path2D(ICON[r])]));
  const PF = { w: '#fff', f: '#c9ecff', p: '#ffd9f1', a: '#ffd27a', s: '#e0dcff', l: '#fff0b8' };
  function ereignis(W, e) {
    if (e.t === 'fund') {
      if (W.ritt && W.ritt.id === 'tag') { spritz(e.x, e.y, 5, '#ffffff', 80, 2.6); } const nurBild = W.ritt && W.ritt.id === 'tag', bi = e.art === 'ware' || e.art === 'moewe' ? WAREB[e.k] : e.art === 'fisch' ? FISCHB[e.k] : e.art === 'perle' ? PERLE[e.k] : e.art === 'bern' ? BERN[0] : e.art === 'stern' ? STERN[e.k] : null;
      if (bi && flug.length < FL[zahlen]) flug.push({ x: e.x, y: e.y, t: 0, b: bi });
      if (nurBild) return; if (zahlen === 'summe') { const q = summe[e.res] || (summe[e.res] = { n: 0, t: 9, p: 0, a: 0 }); if (q.t > 1.2 || q.a > 1.7) q.n = q.a = 0; q.n += e.n; q.t = 0; q.p = Math.max(q.p, e.gl || !['ware', 'moewe', 'fisch'].includes(e.art) ? 1 : .4); }
      else if (zahlen === 'alle' && text.length < 34) text.push({ x: e.x + (Math.random() - .5) * 14, y: e.y - 14, t: 0, s: '+' + zahl(e.n), f: PF[e.res], g: e.gl || e.art === 'wal' || ['gabe', 'post', 'schatz', 'paket', 'bild', 'kuerbis', 'scholle', 'angel', 'wesen', 'gross', 'edda', 'assel', 'laterne'].includes(e.art) });
      spritz(e.x, e.y, e.gl ? 10 : 4, e.gl ? '#ffe07a' : '#ffffff', 70, 2.4);
    } else if (e.t === 'tauch' || e.t === 'oben') leer();
    else if (e.t === 'bluete') { if (e.z > 0) text.push({ x: e.x, y: e.y - 40, t: -.15, s: `+${zahl(e.z)} s`, f: '#ffc0d6', g: 1 }); spritz(e.x, e.y, 10, '#ffb0cc', 110, 4); }
    else if (e.t === 'knack') spritz(e.x, e.y, e.hin ? 26 : 9, '#e8f9ff', e.hin ? 190 : 100, 5);
    else if (e.t === 'schatz') spritz(e.x || W.tauch.x, e.y || W.tauch.y, 34, '#ffe07a', 170, 4);
    else if (e.t === 'bild') for (const o of e.st) spritz(o.x, o.y, 12, '#ffe9a0', 130, 3.5);
    else if (e.t === 'auftrag' || e.t === 'fest') for (const f of ['#ffe07a', '#ff8fb0', '#8fe0d8']) spritz(W.tauch ? W.tauch.x : W.b.x, W.tauch ? W.tauch.y : W.b.y, e.t === 'fest' ? 24 : 9, f, 200, 4);
    else if (e.t === 'sack') { spritz(e.x, e.y, 11, '#ffcf4a', 140, 3.5); text.push({ x: e.x, y: e.y - 26, t: -.2, s: 'Dividende +10 %', f: '#ffe07a', g: 1 }); }
    else if (e.t === 'festding') spritz(e.x, e.y, 9, '#ffe07a', 130, 3.5);
    else if (e.t === 'festgabe') { for (const f of ['#ffe07a', '#ff8fb0']) spritz(e.x, e.y, 8, f, 150, 3.5); text = text.filter(q => !q.fest); text.push({ x: e.x, y: e.y - 34, t: -.2, s: `${e.n} von ${FESTVOLL}`, f: '#fff', g: 1, fest: 1 }); }
    else if (e.t === 'festrar') for (const f of ['#ffe07a', '#ff8fb0', '#8fe0d8']) spritz(e.x, e.y, 14, f, 210, 4.5);
    else if (e.t === 'fontaene') { spritz(e.x, e.y, 50, '#eaffff', 230, 5); spritz(e.x, e.y, 26, '#9fe3ee', 150, 6); }
    else if (e.t === 'gabe') spritz(e.x, e.y - 20, 22, '#ffe07a', 150, 3.5);
    else if (e.t === 'farben') { for (const f of ['#ff6f7d', '#ffc857', '#7ed66f', '#5fb6ff', '#b98cff']) spritz(W.b.x, W.b.y, 9, f, 190, 4); }
    else if (e.t === 'tor') { spritz(e.x, e.y, 16, '#ffe07a', 190, 4); spritz(e.x, e.y, 8, '#ff8fb0', 150, 4); }
    else if (e.t === 'herz') for (const f of ['#ff8fb0', '#ffc0d6', '#ffe07a']) spritz(e.x, e.y, 16, f, 190, 5);
    else if (e.t === 'angel') { spritz(W.b.x, W.b.y, e.pracht ? 40 : 18, '#eaffff', 190, 4); if (e.pracht) spritz(W.b.x, W.b.y, 26, '#ffe07a', 220, 4); }
    else if (e.t === 'medaille') for (const f of ['#ffe07a', '#fff', '#ff8fb0']) spritz(W.tauch ? W.tauch.x : W.b.x, W.tauch ? W.tauch.y : W.b.y, 16, f, 230, 4);
    else if (e.t === 'greif' || e.t === 'echo') spritz(e.x, e.y, e.t === 'echo' ? 7 : 16, '#ffe9a0', 130, 3.5);
    else if (e.t === 'lampe') spritz(e.x, e.y - 56, 16, '#ffe07a', 130, 3.5);
    else if (e.t === 'strom') { text.push({ x: W.b.x, y: W.b.y - 44, t: -.3, s: `+${zahl(e.z)} s Strom`, f: '#ffd98a', g: 1 }); spritz(W.b.x, W.b.y, 18, '#ffc98a', 130, 4); }
    else if (e.t === 'edda') for (const f of ['#ffe07a', '#ff8fb0', '#8fe0d8']) spritz(W.tief.haus.x, W.tief.haus.y - 80, 20, f, 230, 4);
    else if (e.t === 'boe') spritz(W.b.x, W.b.y, 16, '#ffffff', 140, 4);
  }

  let tk = { m: 1, L: 0, O: 0 };
  function effekte(dt, tx, ty, m, opt = {}) {
    // Fundstücke fliegen ins Boot
    for (const f of flug) { f.t += dt * 4; const q = f.t * f.t; c.globalAlpha = Math.max(0, 1 - q * .4); setz(f.b, f.x + (tx - f.x) * q, f.y + (ty - f.y) * q - Math.sin(f.t * Math.PI) * 18, Math.max(.2, 1.15 - q * .75)); } flug = flug.filter(f => f.t < 1); c.globalAlpha = 1;
    for (const f of funken) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .95; f.vy *= .95; const q = 1 - f.t / f.d; if (q > 0) { c.globalAlpha = q; c.fillStyle = f.f; kreis(c, f.x, f.y, f.r * (.4 + q * .6)); c.fill(); } } funken = funken.filter(f => f.t < f.d); c.globalAlpha = 1;
    c.textAlign = 'center'; c.lineJoin = 'round'; for (const t of text) { t.t += dt; const q = t.t / .95; if (q > 1) continue; const g = (t.g ? 23 : 16) / Math.min(1.3, Math.max(.85, m)); c.font = `800 ${g}px "Alegreya Sans",sans-serif`; c.globalAlpha = Math.min(1, (1 - q) * 2.500); c.lineWidth = 4; c.strokeStyle = 'rgba(9,48,58,.75)'; c.strokeText(t.s, t.x, t.y - q * 34); c.fillStyle = t.g ? '#ffe07a' : t.f; c.fillText(t.s, t.x, t.y - q * 34); } text = text.filter(t => t.t < .95); c.globalAlpha = 1;
    if (zahlen === 'summe' && !opt.still) { // Je Vorrat eine Zeile über dem Boot, die weiterzählt
      const h = 23 / Math.min(1.3, Math.max(.8, m)), L = RES.filter(r => summe[r] && summe[r].t < 1.9); c.textAlign = 'left'; L.forEach((r, i) => { const q = summe[r]; q.t += dt; q.a += dt; q.p = Math.max(0, q.p - dt * 5); const s = '+' + zahl(q.n), y = ty - 50 / Math.max(.8, m) - (L.length - 1 - i) * h * 1.02, g = h * (.78 + q.p * .2); c.globalAlpha = klem((1.9 - q.t) * 2.5, 0, 1); c.font = `800 ${g}px "Alegreya Sans",sans-serif`; const b = c.measureText(s).width, x = tx - b / 2 + h * .45; c.lineWidth = g * .24; c.strokeStyle = 'rgba(9,48,58,.72)'; c.strokeText(s, x, y); c.fillStyle = '#fff'; c.fillText(s, x, y); kreis(c, x - h * .6, y - h * .28, h * .44); c.fill(); c.save(); c.translate(x - h * .6 - h * .33, y - h * .28 - h * .33); c.scale(h * .66 / 24, h * .66 / 24); c.strokeStyle = RESF[r]; c.lineWidth = 2.6; c.stroke(RP[r]); c.restore(); }); c.globalAlpha = 1; c.textAlign = 'center';
    }
  }
  function zeichne(W, dt, opt = {}) {
    T += dt; const s = W.s, b = W.b, X = W.weit, za = X ? X.zone % 5 : 0, zb = (za + 1) % 5, F = X && X.mix > 0 ? mische(za, zb, X.mix) : FARB[W.seeNr], tagF = Math.min(1, W.t / W.tag);
    if (W.tauch) { const D = W.tauch; tk = Zusatz.tauchen(c, W, dt, T, B, H, dpr); effekte(dt, D.x, D.y, tk.m); return; }
    if (W.tief) { tk = Grund.zeichne(c, W, dt, T, B, H, dpr, ring, FISCHB, WAREB, setz); effekte(dt, b.x, b.y, tk.m); return; }
    const flaeche = 5.2e5 * (1 + .3 * klem((s.fahrt - 125) / 220, 0, 1)); masz = Math.sqrt(B * H / flaeche); masz = klem(masz, .62, 2.2);
    const vx = Math.cos(b.a) * b.v * .22, vy = Math.sin(b.a) * b.v * .22, e = Math.min(1, dt * 3.2);
    const zx = opt.titel ? 0 : b.x + vx, zy = opt.titel ? opt.titel / masz : b.y + vy + Math.min(64, H * .055) / masz; if (opt.sofort) { kam.x = zx; kam.y = zy; } else { kam.x += (zx - kam.x) * e; kam.y += (zy - kam.y) * e; }
    const L = kam.x - B / 2 / masz, O = kam.y - H / 2 / masz, R = kam.x + B / 2 / masz, U = kam.y + H / 2 / masz, sicht = (x, y, r) => x > L - r && x < R + r && y > O - r && y < U + r;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = F.tief; c.fillRect(0, 0, B, H);
    c.setTransform(dpr * masz, 0, 0, dpr * masz, dpr * (B / 2 - kam.x * masz), dpr * (H / 2 - kam.y * masz));
    const z = streu(W.seeNr + 5); c.globalAlpha = .75; for (let i = 0; i < 16; i++) { const a = z() * TAU, d = Math.sqrt(z()) * 900, m = 1.3 + z() * 1.8; let x = Math.cos(a) * d, y = Math.sin(a) * d; if (X) { const um = (v, k) => ((v - k + 1100) % 2200 + 2200) % 2200 - 1100 + k; x = um(x, kam.x); y = um(y, kam.y); } if (sicht(x, y, 150 * m)) setz(FLECK[W.seeNr], x, y, m); } c.globalAlpha = 1;
    const abend = klem((tagF - .6) / .4, 0, 1) * (1 - (s.nacht ? klem((W.t - W.tag) / 3, 0, 1) : 0));
    if (abend > 0) { const v = c.createLinearGradient(L, O, R, U); v.addColorStop(0, '#ffb067'); v.addColorStop(.38, '#e87a78'); v.addColorStop(.72, '#9d5a93'); v.addColorStop(1, '#584a96'); c.globalAlpha = abend * .92; c.fillStyle = v; c.fillRect(L - 9, O - 9, R - L + 18, U - O + 18); c.globalAlpha = 1; }
    for (const [wn, wa] of X && X.mix > 0 ? [[za, 1 - X.mix], [zb, X.mix]] : [[W.seeNr, 1]]) WELLE[wn].forEach((k, i) => { const ox = Math.sin(T * .35 + i * 2) * 12 + T * (i ? 5 : -4), oy = Math.cos(T * .3 + i) * 7 + T * (i ? 3 : 4); c.globalAlpha = wa * (i ? .38 + .12 * Math.sin(T * .8) + abend * .15 : .8 * (1 - abend * .8)); for (let x = Math.floor((L - ox) / KA) * KA + ox; x < R; x += KA) for (let y = Math.floor((O - oy) / KA) * KA + oy; y < U; y += KA) c.drawImage(k.k, x, y, KA, KA); }); c.globalAlpha = 1;

    // Strömungen
    for (const q of W.strom) {
      const pf = o => { c.beginPath(); for (let i = 0; i <= 90; i++) { const t = i / 90 * TAU, r = stromR(q, t) + o; c.lineTo(q.cx + Math.cos(t) * r, q.cy + Math.sin(t) * r); } c.closePath(); };
      pf(0); c.strokeStyle = F.flach; c.globalAlpha = .24; c.lineWidth = 104; c.stroke(); c.globalAlpha = .75; c.strokeStyle = F.schaum; c.lineCap = 'round';
      for (const [o, d, l] of [[-34, 0, 3], [0, 60, 4], [34, 110, 3]]) { pf(o); c.setLineDash([46, 118]); c.lineDashOffset = -q.d * T * 70 + d; c.lineWidth = l; c.stroke(); } c.setLineDash([]); c.globalAlpha = 1;
    }
    // Muschelbänke
    for (const k of W.bank) if (k.rest > 0 && sicht(k.x, k.y, 60)) {
      c.globalAlpha = Math.min(1, k.alt); c.fillStyle = 'rgba(12,50,70,.3)'; c.beginPath(); c.ellipse(k.x, k.y, 44, 30, 0, 0, TAU); c.fill();
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 1, x = k.x + Math.cos(a) * 25, y = k.y + Math.sin(a) * 15, v = i < k.rest; c.fillStyle = v ? '#8d5b86' : '#57718a'; c.beginPath(); c.ellipse(x, y + 1.500, 9.500, 7, 0, 0, TAU); c.fill(); c.fillStyle = v ? '#eac2dd' : '#7f97a8'; c.beginPath(); c.ellipse(x, y, 8, 5, 0, 0, TAU); c.fill(); if (v) setz(PERLE[0], x, y - 1, .62); }
      if (!ruhig) for (let i = 0; i < 3; i++) { const q = (T * .5 + i / 3) % 1; c.strokeStyle = `rgba(255,255,255,${.6 * (1 - q)})`; c.lineWidth = 1.500; kreis(c, k.x + Math.sin(i * 9 + k.x) * 22, k.y - q * 28, 2 + q * 3); c.stroke(); } c.globalAlpha = 1;
    }
    // Fischschwärme
    for (const f of W.schwarm) if (sicht(f.x, f.y, 70)) {
      c.globalAlpha = Math.min(.95, f.alt); const n = Math.min(9, f.n + 2); c.fillStyle = 'rgba(12,50,70,.16)'; kreis(c, f.x, f.y, 40); c.fill();
      for (let i = 0; i < n; i++) { const w = T * (.9 + .1 * (i % 3)) + i / n * TAU, r = 14 + (i * 7) % 19, x = f.x + Math.cos(w) * r, y = f.y + Math.sin(w) * r * .8; c.save(); c.translate(x, y); c.rotate(Math.atan2(Math.cos(w) * .8, -Math.sin(w)) + Math.sin(T * 7 + i) * .16); setz(FISCHB[f.k], 0, 0, .95); c.restore(); }
      ring(f.x, f.y, 48, f.p); c.globalAlpha = 1;
    }
    if (W.wal) walB(W.wal);
    for (const q of W.strudel) if (sicht(q.x, q.y, 180)) { const al = Math.min(1, q.t, 9 - q.t); c.strokeStyle = F.schaum; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { c.globalAlpha = al * (.55 - i * .1); c.lineWidth = 4 - i * .6; c.beginPath(); for (let k = 0; k <= 20; k++) { const r = 14 + i * 9 + k * 3.600, w = i * TAU / 4 + k * .13 - T * 2; c.lineTo(q.x + Math.cos(w) * r, q.y + Math.sin(w) * r * .9); } c.stroke(); } c.globalAlpha = 1; }

    Zusatz.unten(c, W, T, F, sicht, ring); Neu.unten(c, W, T, sicht, ring); Feste.unten(c, W, T, sicht); Bank.unten(c, W, T, sicht);
    // Kielwasser
    spur += dt * Math.min(260, b.v); if (spur > 5 && b.v > 14) { spur = 0; for (const q of [-1, 1]) gischt.push({ x: b.x - Math.cos(b.a) * 24 - Math.sin(b.a) * 8 * q, y: b.y - Math.sin(b.a) * 24 + Math.cos(b.a) * 8 * q, vx: -Math.sin(b.a) * 17 * q, vy: Math.cos(b.a) * 17 * q, t: Math.random() * .25, r: .6 + Math.random() * 1.1 }); }
    const leucht = W.nacht && s.fl.plankton; for (const g of gischt) { g.t += dt; g.x += g.vx * dt; g.y += g.vy * dt; const q = 1 - g.t / 1.7; if (q <= 0) continue; c.fillStyle = leucht ? '#7dffe2' : F.schaum; c.globalAlpha = q * (leucht ? .7 : .36); kreis(c, g.x, g.y, (2 + g.t * 5) * g.r); c.fill(); } gischt = gischt.filter(g => g.t < 1.7); c.globalAlpha = 1;

    // Inseln
    const see0 = X ? 0 : W.seeNr, key = [see0, W.saison, s.hafenR, W.eigenNr || 0, W.hafen, W.bankHaus, JSON.stringify(W.bau || 0)].join(); if (key !== IBk || IB.size > 50) { IBk = key; IB.clear(); }
    W.inseln.forEach((i, n) => {
      if (!sicht(i.x, i.y, i.r + 80)) return; const id = i.fern ? i.id : i.eigen ? 'eigen' : i.art; let m = IB.get(id); if (!m) IB.set(id, m = insel(i, see0, W.saison, W.bau || {}, W)); setz(m, i.x, i.y);
      c.save(); c.translate(i.x, i.y); const q = (T * .22 + n * .3) % 1; c.strokeStyle = F.schaum; c.lineWidth = 3; c.globalAlpha = Math.sin(q * Math.PI) * .8; m.form(c, 20 - q * 16); c.stroke(); c.globalAlpha = 1;
      if (i.art === 4) { c.translate(12, -20); c.rotate(T * .7); for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); c.fillStyle = '#fffaf0'; c.fillRect(1, -2, 21, 6); c.strokeStyle = '#8a6a4a'; c.lineWidth = 1.500; c.beginPath(); c.moveTo(0, 0); c.lineTo(22, 0); c.stroke(); } }
      c.restore();
      const nam = i.eigen ? W.eigen.name : i.fern && X.da.has(i.id) ? i.name : ''; if (nam) { c.font = 'italic 700 17px "Alegreya Sans",sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(9,48,58,.55)'; c.strokeText(nam, i.x, i.y + i.r + 30); c.fillStyle = '#fff'; c.fillText(nam, i.x, i.y + i.r + 30); }
      if (i.eigen) return;
      if (!i.hafen) { // Fahne weht, wenn ein Geschenk bereitliegt
        const x = i.x + i.r * .55, y = i.y + i.r * .62, da = i.warte <= 0; c.strokeStyle = '#6d4224'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 38); c.stroke();
        if (da) { const w = Math.sin(T * 5) * 3; c.fillStyle = ROT; c.beginPath(); c.moveTo(x, y - 38); c.quadraticCurveTo(x + 12, y - 42 + w, x + 25, y - 35 + w); c.quadraticCurveTo(x + 14, y - 30 - w * .5, x + 25, y - 22 + w); c.quadraticCurveTo(x + 12, y - 25 - w, x, y - 20); c.fill(); c.strokeStyle = '#fff'; c.globalAlpha = .35 + .3 * Math.sin(T * 3); c.lineWidth = 3; c.setLineDash([10, 12]); c.lineDashOffset = -T * 12; kreis(c, i.x, i.y, i.r + 40); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
      } else if (s.fl.glocke && W.tag + s.nacht - W.t < 12) { c.strokeStyle = '#ffe07a'; c.lineWidth = 4; c.globalAlpha = .5 + .4 * Math.sin(T * 5); c.setLineDash([16, 14]); c.lineDashOffset = -T * 20; kreis(c, 0, 0, s.hafenR + 129); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    }); Bank.kahn(c, W, T, sicht);
    // Treibgut
    for (const o of W.ware) if (sicht(o.x, o.y, 24)) { const auf = Math.min(1, o.alt * 2.500), w = Math.sin(T * 1.8 + o.d); c.strokeStyle = 'rgba(255,255,255,.32)'; c.lineWidth = 1.600; c.beginPath(); c.ellipse(o.x, o.y + 6, 17 + w * 2, 8 + w, 0, 0, TAU); c.stroke(); c.fillStyle = 'rgba(10,50,65,.22)'; c.beginPath(); c.ellipse(o.x + 3, o.y + 7, 14 * auf, 6 * auf, 0, 0, TAU); c.fill(); c.save(); c.translate(o.x, o.y + w * 1.5); c.rotate(Math.sin(T * .9 + o.d) * .16 + (o.k === 0 ? o.d : 0)); setz(WAREB[o.k], 0, 0, auf * (1.3 - .3 * auf)); c.restore(); }
    for (const o of W.bern) if (o.weg <= 0 && sicht(o.x, o.y, 20)) { const w = Math.sin(T * 2 + o.d); c.fillStyle = 'rgba(255,190,70,.3)'; kreis(c, o.x, o.y, 15 + w * 2); c.fill(); c.save(); c.translate(o.x, o.y + w); c.rotate(w * .3); setz(BERN[0], 0, 0, 1.050); c.restore(); }
    if (W.post) { const p = W.post, w = Math.sin(T * 2); c.fillStyle = 'rgba(255,255,255,.22)'; kreis(c, p.x, p.y, 27 + w * 4); c.fill(); c.save(); c.translate(p.x, p.y + w * 2); c.rotate(w * .2); setz(POST, 0, 0, 1.250); c.restore(); }
    // Otter, Delfine, Beiboote
    for (const o of W.otter) if (o.ziel) { const k = o.ziel, x = k.x + (o.i - 1) * 24, y = k.y + 4; c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; kreis(c, x, y, 8 + o.t * 16); c.globalAlpha = 1 - o.t; c.stroke(); c.globalAlpha = 1; if (o.t < .25 || o.t > .85) { kreis(c, x, y, 6.500); c.fillStyle = '#6e4a34'; c.fill(); kreis(c, x + 1, y + 1.500, 3.200); c.fillStyle = '#d9b896'; c.fill(); kreis(c, x - 4, y - 5, 2); c.fillStyle = '#6e4a34'; c.fill(); kreis(c, x + 4, y - 5, 2); c.fill(); } }
    for (let i = 0; i < s.delf; i++) { const se = i % 2 ? 1 : -1, v = 30 + (i >> 1) * 34, ph = T * 2.2 + i * 1.7, sp = Math.max(0, Math.sin(ph)), x = b.x - Math.sin(b.a) * 46 * se + Math.cos(b.a) * (20 - v * .7 + Math.sin(ph * .5) * 14), y = b.y + Math.cos(b.a) * 46 * se + Math.sin(b.a) * (20 - v * .7 + Math.sin(ph * .5) * 14); c.save(); c.translate(x, y - sp * 10); c.rotate(b.a); c.globalAlpha = .55 + sp * .45; c.fillStyle = '#4d7f9e'; c.beginPath(); c.moveTo(20, 0); c.bezierCurveTo(12, -7, -4, -6, -14, 0); c.bezierCurveTo(-4, 6, 12, 7, 20, 0); c.fill(); c.beginPath(); c.moveTo(-12, 0); c.lineTo(-21, -6); c.lineTo(-18, 0); c.lineTo(-21, 6); c.fill(); c.fillStyle = '#a9cfdd'; c.beginPath(); c.ellipse(3, 0, 9, 1.700, 0, 0, TAU); c.fill(); c.restore(); if (Math.cos(ph) < 0 && sp > .02 && sp < .12) spritz(x, y, 3, '#fff', 50, 2); }
    let lx = b.x, ly = b.y; for (const q of W.bei) { c.strokeStyle = 'rgba(255,244,220,.7)'; c.lineWidth = 1.500; c.beginPath(); c.moveTo(lx, ly); c.lineTo(q.x, q.y); c.stroke(); lx = q.x; ly = q.y; } for (const q of W.bei) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); rumpf(c, 16, 8.500); c.fillStyle = '#2d6f86'; c.fill(); rumpf(c, 13, 6); c.fillStyle = '#e8b878'; c.fill(); c.fillStyle = '#8c5a30'; c.fillRect(-2, -5, 3, 10); c.restore(); }
    boot(W);
    if (opt.reich) { c.strokeStyle = '#fff'; c.globalAlpha = .2; c.lineWidth = 2; kreis(c, b.x, b.y, W.rad || s.rad); c.stroke(); c.globalAlpha = 1; }
    if (W.bogen && sicht(W.bogen.x, W.bogen.y, 120)) { const q = W.bogen, al = Math.min(1, q.t, 18 - q.t); ['#ff6f7d', '#ffa24d', '#ffd95a', '#7ed66f', '#5fb6ff', '#b98cff'].forEach((f, i) => { c.strokeStyle = f; c.globalAlpha = .78 * al; c.lineWidth = 7.500; c.lineCap = 'butt'; c.beginPath(); c.arc(q.x, q.y + 22, 82 - i * 7, Math.PI, 0); c.stroke(); }); c.globalAlpha = .3 * al; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(q.x, q.y + 24, 88, 16, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    for (const m of W.moewe) if (sicht(m.x, m.y, 40)) moewe(m, T);
    Zusatz.oben(c, W, T, W.crew, sicht); Neu.oben(c, W, T, sicht); Feste.oben(c, W, T, sicht); if (W.ritt && (W.ritt.id === 'nebel' || W.ritt.nebel)) Neu.dicht(c, b.x, b.y, L, O, R, U);

    // Nebelrand
    c.fillStyle = W.nacht ? '#8f9cc9' : '#eef9f6';
    if (!X && Math.hypot(kam.x, kam.y) + Math.hypot(B, H) / 2 / masz > W.R - 40) for (const [d, a, n] of [[64, .3, 34], [120, .45, 30], [185, .75, 26]]) { // Wolkenkante aus einem Stück, damit sich nichts überlagert
      c.globalAlpha = a; c.beginPath(); c.arc(0, 0, W.R + 1600, 0, TAU); c.arc(0, 0, W.R + d, TAU, 0, true); c.closePath(); c.fill();
      c.save(); c.beginPath(); c.arc(0, 0, W.R + d + .5, 0, TAU); c.clip(); c.beginPath(); for (let k = 0; k < n; k++) { const w = k / n * TAU + T * .004 * (d % 7 - 3), r = W.R + d + 26, q = 84 + Math.sin(k * 5 + d) * 22 + Math.sin(T * .5 + k) * 4, x = Math.cos(w) * r, y = Math.sin(w) * r; c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); } c.fill(); c.restore();
    } c.globalAlpha = 1;

    // Licht: Morgen, Goldene Stunde, Nacht
    const fl = (r, g, bl, a) => { c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = `rgba(${r},${g},${bl},${a})`; c.fillRect(0, 0, B, H); c.restore(); };
    if (tagF < .25) fl(255, 226, 170, .16 * (1 - tagF / .25)); if (W.regen > 0) fl(70, 95, 130, .22 * Math.min(1, W.regen));
    const ab = klem((tagF - .62) / .38, 0, 1), nt = s.nacht ? klem((W.t - W.tag) / 3, 0, 1) : 0; if (ab > 0) fl(255, 120, 70, .13 * ab * (1 - nt));
    if (nt > 0) {
      const q = s.rad * 1.9 + 130, v = c.createRadialGradient(b.x, b.y, 20, b.x, b.y, q); v.addColorStop(0, `rgba(16,22,74,${.08 * nt})`); v.addColorStop(1, `rgba(16,20,70,${.66 * nt})`); c.fillStyle = v; c.fillRect(L - 9, O - 9, R - L + 18, U - O + 18);
      c.globalAlpha = .55 * nt; setz(WARM, b.x + Math.cos(b.a) * 26, b.y + Math.sin(b.a) * 26, 1.7); c.globalAlpha = nt;
      const w = T * .5, hk = s.hafenR / 86, lx = -34 * hk, ly = -14 * hk - 60 - 6 * ((W.bau || {}).linse || 0); c.fillStyle = 'rgba(255,235,160,.16)'; for (const o of [0, Math.PI]) { c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + Math.cos(w + o - .13) * 620, ly + Math.sin(w + o - .13) * 620); c.lineTo(lx + Math.cos(w + o + .13) * 620, ly + Math.sin(w + o + .13) * 620); c.fill(); } setz(GOLDL, lx, ly, .7);
      for (const [x, y] of [[13, -24], [43, -4], [11, 12], [-24, 36]]) setz(WARM, x * hk, y * hk, .28); Zusatz.nachts(c, W, T); Feste.nachts(c, W, T, (x, y, r) => setz(WARM, x, y, r)); for (const i of W.inseln) if (sicht(i.x, i.y, 160)) { if (i.fern) for (const [x, y, r] of Insel.FGLUT[i.fern] || []) setz(WARM, i.x + x * i.r / 72, i.y + y * i.r / 72, r); else if (i.eigen) { const k = i.r / Insel.RAND, L2 = W.eigen.gl || (W.eigen.gl = Insel.glut(W.eigen).slice(0, 60)); for (const [x, y, r] of L2) setz(WARM, i.x + x * k, i.y + y * k, r * .34); } } for (const i of W.inseln) if (i.art === 3) for (const [x, y] of [[-21, -8], [11, -18], [9, 12]]) setz(WARM, i.x + x, i.y + y, .26);
      if (leucht) for (let i = 0; i < gischt.length; i += 3) { const g = gischt[i]; c.globalAlpha = (1 - g.t / 1.7) * .8; setz(PLANK, g.x, g.y, .32); } c.globalAlpha = 1;
      if (W.seeNr === 2 || s.fl.polar) for (let i = 0; i < 3; i++) { c.globalAlpha = .1 * nt; c.fillStyle = ['#6dffc4', '#66d3ff', '#c58bff'][i]; c.beginPath(); for (let k = 0; k <= 20; k++) c.lineTo(L + (R - L) * k / 20, O + (U - O) * (.12 + i * .15) + Math.sin(k * .5 + T * .5 + i * 2) * 34); for (let k = 20; k >= 0; k--) c.lineTo(L + (R - L) * k / 20, O + (U - O) * (.26 + i * .15) + Math.sin(k * .4 + T * .4 + i) * 42); c.fill(); } c.globalAlpha = 1;
      for (const q of W.sterne) {
        if (!sicht(q.x, q.y, 80)) continue; const gr = q.v > 1; if (q.t < 0) { const p = 1 + q.t / 1.3; c.strokeStyle = '#ffe07a'; c.lineWidth = 3; c.globalAlpha = .4 + p * .5; kreis(c, q.x, q.y, 40 - 22 * p); c.stroke(); const d = (1 - p) * 420; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(q.x + d * .6, q.y - d); c.lineTo(q.x + d * .6 + 46, q.y - d - 76); c.stroke(); setz(STERN[1], q.x + d * .6, q.y - d, .7); c.globalAlpha = 1; continue; }
        const al = Math.min(1, q.t * 3, (7 - q.t) * 1.5), pu = 1 + .16 * Math.sin(T * 4 + q.x); c.globalAlpha = al; setz(gr ? GOLDL : STERNL, q.x, q.y, (gr ? .62 : .36) * pu); setz(STERN[gr ? 1 : 0], q.x, q.y, pu * (gr ? .9 : 1)); c.globalAlpha = 1;
      }
    }
    effekte(dt, b.x, b.y, masz, { still: !!W.angel });
    if (W.regen > 0 && !ruhig) { c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.strokeStyle = 'rgba(225,242,255,.5)'; c.lineWidth = 1.500; c.beginPath(); for (let i = 0; i < 70; i++) { const x = (i * 137.5 + T * -160) % (B + 60), y = (i * 251 + T * 900 + i * i * 7) % (H + 40); const X = x < 0 ? x + B + 60 : x; c.moveTo(X, y); c.lineTo(X - 5, y + 20); } c.stroke(); c.restore(); }
    c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0); if (!ruhig) Zusatz.wetter(c, W, T, B, H); if (W.angel) { const [x, y] = schirm(W.angel.x, W.angel.y); Neu.angel(c, W, T, x, y, B, H); }
    if (X) { let q = null, d = 1e9; for (const i of W.inseln) if (i.fern && !X.da.has(i.id)) { const e = Math.hypot(i.x - b.x, i.y - b.y); if (e < d) { d = e; q = i; } } if (q && !sicht(q.x, q.y, -20)) { const [bx, by] = schirm(b.x, b.y), w = Math.atan2(q.y - b.y, q.x - b.x), cx = Math.cos(w), sy = Math.sin(w), k = Math.min(((cx > 0 ? B - 34 : 34) - bx) / (cx || 1e-6), ((sy > 0 ? H - 226 : 130) - by) / (sy || 1e-6)), x = bx + cx * k; let y = by + sy * k; if (x < 160) y = Math.max(y, 270); if (x > B - 190) y = Math.max(y, 190); c.translate(x, y); c.fillStyle = 'rgba(7,58,68,.72)'; kreis(c, 0, 0, 21); c.fill(); c.save(); c.rotate(w); c.fillStyle = '#ffd95a'; c.beginPath(); c.moveTo(30 + Math.sin(T * 4) * 2, 0); c.lineTo(20, -8); c.lineTo(20, 8); c.fill(); c.restore(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.lineCap = c.lineJoin = 'round'; c.translate(-12, -12); c.stroke(INSELP); } }
    c.restore();
  }
  const schirm = (x, y) => [B / 2 + (x - kam.x) * masz, H / 2 + (y - kam.y) * masz];
  addEventListener('resize', groesse); groesse();
  const ich = W => W.tauch ? [(W.tauch.x - tk.L) * tk.m, (W.tauch.y - tk.O) * tk.m] : W.tief ? [(W.b.x - tk.L) * tk.m, (W.b.y - tk.O) * tk.m] : schirm(W.b.x, W.b.y);
  const aqua = (dt, ein) => { T += dt; Aqua.zeichne(c, dt, T, B, H, dpr, ein); };
  return { zeichne, aqua, insel(dt, o) { T += dt; Insel.zeichne(c, dt, T, B, H, dpr, o); }, set zahlen(z) { zahlen = FL[z] ? z : 'summe'; text = []; summe = {}; }, get zahlen() { return zahlen; }, get summe() { return summe; }, ereignis, schirm, ich, messen, groesse, leer, kam, get masz() { return masz; }, WAREB };
})();
