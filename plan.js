'use strict';
// Die Seekarte als Skillbaum: Lage der Knoten, Zeichnen, Verschieben, Zoomen, Auswählen.
const Plan = (() => {
  const cv = document.getElementById('plan'), c = cv.getContext('2d'), P = {};
  const LI = [0, 1, 2, 3].map(k => KARTE.filter(n => n.k === k));
  for (const K of LI.slice(1)) { // Strahlenförmiger Baum mit leichtem Drall, danach auseinandergeschoben
    const blatt = n => n.kinder.length ? n.kinder.reduce((a, k) => a + blatt(k), 0) + .4 : 1;
    let z = 4711; const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
    const setze = (n, a, b, t) => { const w = (a + b) / 2 + t * .075, d = t * 106 + (t ? (r() - .5) * 26 : 0); P[n.id] = { x: Math.cos(w) * d, y: Math.sin(w) * d, w }; let g = a; const s = n.kinder.reduce((q, k) => q + blatt(k), 0); for (const k of n.kinder) { const e = g + (b - a) * blatt(k) / s; setze(k, g, e, t + 1); g = e; } };
    setze(K[0], -Math.PI * .95, Math.PI * 1.05, 0);
    const L = K.map(n => P[n.id]), S = L.map(p => ({ ...p }));
    for (let i = 0; i < 260; i++) {
      for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { let dx = L[b].x - L[a].x, dy = L[b].y - L[a].y; const d = Math.hypot(dx, dy) || 1; if (d < 98) { const k = (98 - d) / d * .25; dx *= k; dy *= k; if (a) { L[a].x -= dx; L[a].y -= dy; } L[b].x += dx; L[b].y += dy; } }
      K.forEach((n, j) => { if (!j) return; const p = L[j], q = P[n.von], dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1, k = (d - 108) / d * .12; p.x -= dx * k; p.y -= dy * k; p.x += (S[j].x - p.x) * .012; p.y += (S[j].y - p.y) * .012; });
    }
  }
  const GR = LI.map(L => L.reduce((g, n) => { const p = P[n.id]; return [Math.min(g[0], p.x), Math.min(g[1], p.y), Math.max(g[2], p.x), Math.max(g[3], p.y)]; }, [0, 0, 0, 0]));
  let nr = 1, K = LI[1], G = GR[1], flutT = 0;
  const RM = Object.fromEntries(REGION.map(r => { const L = KARTE.filter(n => n.reg === r); let x = 0, y = 0; for (const n of L) { x += P[n.id].x / L.length; y += P[n.id].y / L.length; } return [r, { x, y, L }]; }));
  const IP = Object.fromEntries(Object.entries(ICON).map(([k, d]) => [k, new Path2D(d)]));
  const kam = { x: 0, y: 0, z: 1 }, ziel = { x: 0, y: 0, z: 0 }, auf = {};
  let B = 0, H = 0, dpr = 1, T = 0, S = null, wahlId = null, onWahl = () => {}, an = false, schiff = { x: 0, y: 0, a: 0, weg: [] }, frei = new Set(), zug = null;
  const ROT = '#d62b55', FARBEN = [null, ['#0c5662', '#fcfdf6', '#0b3a44', ['#14707a', '#2f97a0', '#78c9c8', '#c4e9e4'], '#8fc4c4'], ['#4f2d5e', '#fffaf1', '#43214f', ['#6d3f7a', '#a55f95', '#e795ab', '#ffd6c9'], '#c9a3c9'], ['#0a2a3a', '#ecfff7', '#08303a', ['#0e4a58', '#12736f', '#2fb39a', '#a6f3d3'], '#6fa9a6']];
  let [TEAL, PAPIER, TINTE, BAND, RUHIG] = FARBEN[1];
  const st = id => S.lv[id] || 0, offen = n => !n.von || st(n.von) > 0;
  function groesse() { dpr = Math.min(2, devicePixelRatio || 1); B = cv.clientWidth; H = cv.clientHeight; if (!B) return; cv.width = Math.round(B * dpr); cv.height = Math.round(H * dpr); }
  const minZ = () => Math.min(.5, Math.min((B >= 900 ? B - 300 : B) / (G[2] - G[0] + 200), (H - 66) / (G[3] - G[1] + 200)));
  const zu = (x, y, z) => { ziel.x = x; ziel.y = y; if (z) ziel.z = z; };
  const saat = n => { let a = 7; for (const q of n.id) a = (a * 31 + q.charCodeAt(0)) % 99991; return a; };

  function weg(a, b) { const kette = i => { const o = []; for (let n = KN[i]; n; n = KN[n.von]) o.push(n.id); return o; }; const x = kette(a), y = kette(b), g = x.find(i => y.includes(i)); return [...x.slice(0, x.indexOf(g) + 1), ...y.slice(0, y.indexOf(g)).reverse()]; }
  function gekauft(id, von) { if (!(id in auf)) auf[id] = 0; schiff.weg = weg(von || id, id).map(i => P[i]).slice(1); }

  function land(n, p, r) { let a = saat(n); const q = () => (a = (a * 16807 + 11) % 2147483647) / 2147483647, f1 = q() * TAU, f2 = q() * TAU, R = 30 + q() * 10; c.beginPath(); for (let i = 0; i <= 36; i++) { const t = i / 36 * TAU, d = (R + r) * (1 + .16 * Math.sin(2 * t + f1) + .1 * Math.sin(3 * t + f2) + .05 * Math.sin(7 * t)); c.lineTo(p.x + Math.cos(t) * d, p.y + Math.sin(t) * d * .92); } c.closePath(); }
  function zeichne(dt) {
    if (!B) groesse(); if (!B || !S) return; T += dt;
    const e = Math.min(1, dt * 6); if (ziel.z) { kam.x += (ziel.x - kam.x) * e; kam.y += (ziel.y - kam.y) * e; kam.z += (ziel.z - kam.z) * e; }
    const z = kam.z, L = kam.x - B / 2 / z, O = kam.y - H / 2 / z, R = kam.x + B / 2 / z, U = kam.y + H / 2 / z, sicht = (p, r) => p.x > L - r && p.x < R + r && p.y > O - r && p.y < U + r;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = TEAL; c.fillRect(0, 0, B, H); c.setTransform(dpr * z, 0, 0, dpr * z, dpr * (B / 2 - kam.x * z), dpr * (H / 2 - kam.y * z)); c.lineCap = c.lineJoin = 'round';
    // Gradnetz und unerforschte Punkte
    c.strokeStyle = 'rgba(190,236,232,.1)'; c.lineWidth = 1 / z; c.beginPath(); for (let x = Math.floor(L / 160) * 160; x < R; x += 160) { c.moveTo(x, O); c.lineTo(x, U); } for (let y = Math.floor(O / 160) * 160; y < U; y += 160) { c.moveTo(L, y); c.lineTo(R, y); } c.stroke();
    const eig = K.filter(n => st(n.id) > 0), sehen = K.filter(n => !st(n.id) && offen(n)), fern = K.filter(n => !st(n.id) && !offen(n));
    c.strokeStyle = 'rgba(190,236,232,.3)'; c.lineWidth = 1.5; c.beginPath(); for (const n of fern) { const a = P[n.id], b = P[n.von]; c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); } c.stroke();
    for (const n of fern) { const p = P[n.id]; if (!sicht(p, 20)) continue; const nah = !KN[n.von].von || st(KN[n.von].von) > 0; c.fillStyle = nah ? 'rgba(206,243,239,.8)' : 'rgba(150,212,209,.55)'; c.beginPath(); c.arc(p.x, p.y, n.fl ? 9 : 6, 0, TAU); c.fill(); }
    // Erforschtes Gebiet: Tiefenlinien entstehen aus übereinandergelegten Kreisen
    for (const n of eig) { if (!(n.id in auf)) auf[n.id] = 1; if (auf[n.id] < 1) auf[n.id] = Math.min(1, auf[n.id] + dt * 1.5); }
    const KR = []; for (const n of eig) { const p = P[n.id], q = 1 - (1 - auf[n.id]) ** 3, a = saat(n); KR.push([p.x, p.y, (74 + a % 17) * q]); KR.push([p.x + (a % 41) - 20, p.y + (a % 37) - 18, (66 + a % 23) * q]); if (n.von) { const v = P[n.von]; KR.push([(p.x + v.x) / 2, (p.y + v.y) / 2, 62 * q]); } }
    for (const [d, f] of [[30, BAND[0]], [20, BAND[1]], [10, BAND[2]], [0, BAND[3]], [-15, PAPIER]]) { c.fillStyle = f; c.beginPath(); for (const [x, y, r] of KR) { const q = r + d * Math.min(1, r / 40); if (q > 0 && x > L - 130 && x < R + 130 && y > O - 130 && y < U + 130) { c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); } } c.fill(); }
    // Tiefenangaben
    if (z > .45) { c.font = '500 11px "Alegreya Sans",sans-serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(12,86,98,.5)'; for (const n of eig) { if (auf[n.id] < 1) continue; const p = P[n.id], a = saat(n); if (!sicht(p, 60)) continue; for (let i = 0; i < 1; i++) { const w = a * (i + 1) * 1.7; c.fillText(3 + (a * (i + 3)) % 87, p.x + Math.cos(w) * 47, p.y + Math.sin(w) * 45 + 4); } } }
    for (const n of eig) if (n.fl || !n.von) { const p = P[n.id]; if (!sicht(p, 60)) continue; const q = auf[n.id]; c.globalAlpha = q; land(n, p, 8); c.fillStyle = '#9ad6cf'; c.fill(); land(n, p, 0); c.fillStyle = '#f5da92'; c.fill(); c.strokeStyle = '#9a7434'; c.lineWidth = 1.4; c.stroke(); land(n, p, -9); c.strokeStyle = 'rgba(154,116,52,.4)'; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1; }
    // Kompassrose
    { const x = -4, y = 6; c.strokeStyle = ROT; c.globalAlpha = .4; c.lineWidth = 1; for (const r of [58, 62]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); } c.beginPath(); for (let i = 0; i < 36; i++) { const w = i / 36 * TAU, r = i % 9 ? 66 : 74; c.moveTo(x + Math.cos(w) * 62, y + Math.sin(w) * 62); c.lineTo(x + Math.cos(w) * r, y + Math.sin(w) * r); } c.stroke(); c.globalAlpha = 1; }
    // Routen
    c.strokeStyle = ROT; c.lineWidth = 2.6; c.setLineDash([9, 7]); c.beginPath(); for (const n of eig) if (n.von) { const a = P[n.von], b = P[n.id], q = auf[n.id]; c.moveTo(a.x, a.y); c.lineTo(a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q); } c.stroke();
    c.strokeStyle = 'rgba(236,255,251,.8)'; c.lineWidth = 2; c.setLineDash([3, 8]); c.beginPath(); for (const n of sehen) { const a = P[n.von], b = P[n.id]; c.moveTo(a.x + (b.x - a.x) * .24, a.y + (b.y - a.y) * .24); c.lineTo(b.x, b.y); } c.stroke(); c.setLineDash([]);
    // Knoten
    const kl = z < .34; for (const n of [...eig, ...sehen]) {
      const p = P[n.id]; if (!sicht(p, 50)) continue; const l = st(n.id), voll = l >= n.max, kann = frei.has(n.id), r = (n.fl || !n.von ? 25 : 19) * (kl ? 1.25 : 1);
      if (kann) { const w = (T * .8 + saat(n) % 9 / 9) % 1; c.strokeStyle = l ? ROT : '#ffd95a'; c.globalAlpha = 1 - w; c.lineWidth = 3.5; c.beginPath(); c.arc(p.x, p.y, r + 3 + w * 13, 0, TAU); c.stroke(); c.globalAlpha = 1; }
      c.fillStyle = 'rgba(5,40,48,.28)'; c.beginPath(); c.arc(p.x + 2, p.y + 4, r, 0, TAU); c.fill();
      c.fillStyle = voll ? TINTE : l ? '#fff' : kann ? '#ffd95a' : RUHIG; c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fill();
      if (!voll && n.max > 1 && l) { c.strokeStyle = '#c9e2df'; c.lineWidth = 4; c.beginPath(); c.arc(p.x, p.y, r - 2, 0, TAU); c.stroke(); c.strokeStyle = ROT; c.beginPath(); c.arc(p.x, p.y, r - 2, -Math.PI / 2, -Math.PI / 2 + TAU * l / n.max); c.stroke(); }
      if (!kl) { c.save(); const k = n.fl || !n.von ? 1.18 : .9; c.translate(p.x - 12 * k, p.y - 12 * k); c.scale(k, k); c.strokeStyle = voll ? '#ffe9a6' : TINTE; c.lineWidth = 1.9; c.stroke(IP[n.icon]); c.restore(); }
      if (n.id === wahlId) { c.strokeStyle = l ? ROT : '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, r + 6, 0, TAU); c.stroke(); }
      if (z > .72 && !voll) { c.font = '700 13px "Alegreya Sans",sans-serif'; c.lineWidth = 4; const wo = n.name.split(' '); const zl = []; for (const w of wo) { const i = zl.length - 1; if (i >= 0 && (zl[i] + ' ' + w).length < 14) zl[i] += ' ' + w; else zl.push(w); } zl.forEach((t, i) => { const y = p.y + r + 15 + i * 13; c.strokeStyle = l ? PAPIER : TEAL; c.strokeText(t, p.x, y); c.fillStyle = l ? TINTE : '#f1fffb'; c.fillText(t, p.x, y); }); }
    }
    // Gebietsnamen
    c.textAlign = 'center'; for (const r of REGION) { const m = RM[r]; if (m.L[0].k !== nr) continue; const k = m.L.filter(n => st(n.id) > 0).length; if (!k) continue; const a = klem((.62 - z) * 6, 0, 1); if (!a) continue; c.globalAlpha = a; c.font = `italic 700 ${Math.min(74, 21 / z)}px "Alegreya Sans",sans-serif`; c.lineWidth = 7 / z; c.strokeStyle = k > m.L.length * .5 ? 'rgba(252,250,246,.9)' : TEAL; c.strokeText(r, m.x, m.y); c.fillStyle = k > m.L.length * .5 ? TINTE : '#f4fffb'; c.fillText(r, m.x, m.y); c.globalAlpha = 1; }
    // Das Boot fährt zum neuesten Skill
    if (schiff.weg.length) { const q = schiff.weg[0], dx = q.x - schiff.x, dy = q.y - schiff.y, d = Math.hypot(dx, dy), v = Math.max(300, schiff.weg.length * 230) * dt; schiff.a = dx < 0 ? -1 : 1; if (d <= v) { schiff.x = q.x; schiff.y = q.y; schiff.weg.shift(); } else { schiff.x += dx / d * v; schiff.y += dy / d * v; } }
    c.save(); c.translate(schiff.x + 21 * (schiff.weg.length ? 0 : 1), schiff.y - 27 * (schiff.weg.length ? .4 : 1) + Math.sin(T * 2) * 1.5); const k = Math.max(1, .52 / z); c.scale(k * (schiff.a || 1), k); c.rotate(Math.sin(T * 1.6) * .06); c.fillStyle = '#fff'; c.strokeStyle = TINTE; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -22); c.quadraticCurveTo(16, -10, 13, 0); c.lineTo(0, 0); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-3, -17); c.lineTo(-3, 0); c.lineTo(-12, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = S.teile ? Neu.teil('rumpf', S.teile.rumpf).f[0] : ROT; c.beginPath(); c.moveTo(-17, 2); c.lineTo(18, 2); c.quadraticCurveTo(14, 12, 7, 12); c.lineTo(-9, 12); c.quadraticCurveTo(-14, 11, -17, 2); c.fill(); c.stroke(); c.restore();
    if (flutT > 0) { // Die Flut steigt über die Karte und zieht sich wieder zurück
      flutT -= dt; const h = Math.sin(klem(1 - flutT / 3, 0, 1) * Math.PI) * 1.12 * H; c.setTransform(dpr, 0, 0, dpr, 0, 0); for (const [o, f] of [[26, 'rgba(196,233,228,.75)'], [8, 'rgba(255,255,255,.9)'], [0, 'rgba(47,151,160,.9)']]) { c.fillStyle = f; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= B + 20; x += 16) c.lineTo(x, H - h - o + Math.sin(x * .013 + T * 3) * 13 + Math.sin(x * .031 - T * 2) * 6); c.lineTo(B, H); c.fill(); }
    }
  }

  // --- Bedienung
  const F = new Map(); let bew = 0, abst = 0;
  const welt = (x, y) => [kam.x + (x - B / 2) / kam.z, kam.y + (y - H / 2) / kam.z];
  function zoomAn(x, y, f) { const [a, b] = welt(x, y); kam.z = klem(kam.z * f, minZ(), 1.9); kam.x = a - (x - B / 2) / kam.z; kam.y = b - (y - H / 2) / kam.z; grenze(); ziel.z = 0; }
  function grenze() { kam.x = klem(kam.x, G[0] - 60, G[2] + 60); kam.y = klem(kam.y, G[1] - 60, G[3] + 60); }
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); F.set(e.pointerId, pos(e)); if (F.size === 1) bew = 0; if (F.size === 2) { const [a, b] = [...F.values()]; abst = Math.hypot(a[0] - b[0], a[1] - b[1]); bew = 99; } });
  cv.addEventListener('pointermove', e => {
    const p = pos(e); if (!F.has(e.pointerId)) { cv.style.cursor = treffer(p) ? 'pointer' : 'grab'; return; }
    const v = F.get(e.pointerId); F.set(e.pointerId, p); if (F.size === 1) { bew += Math.hypot(p[0] - v[0], p[1] - v[1]); if (bew > 7) { kam.x -= (p[0] - v[0]) / kam.z; kam.y -= (p[1] - v[1]) / kam.z; grenze(); ziel.z = 0; } }
    else { const [a, b] = [...F.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (abst > 0 && d > 0) zoomAn((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / abst); abst = d; }
  });
  function treffer(p) { if (!S) return null; const [x, y] = welt(...p); let b = null, bd = Math.max(30, 26 / kam.z); for (const n of K) { if (!st(n.id) && !offen(n)) continue; const q = P[n.id], d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; b = n.id; } } return b; }
  const los = e => { const p = pos(e); if (e.type === 'pointerup' && F.size === 1 && bew < 8) { const t = treffer(p); onWahl(t, t && t === wahlId); } F.delete(e.pointerId); };
  cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);
  cv.addEventListener('wheel', e => { e.preventDefault(); zoomAn(...pos(e), Math.exp(-klem(e.deltaY, -120, 120) * .0022)); }, { passive: false });
  addEventListener('resize', groesse);
  function pfeil(dx, dy) { const a = P[wahlId || K[0].id]; let b = null, bd = 1e9; for (const n of K) { if (n.id === wahlId || (!st(n.id) && !offen(n))) continue; const p = P[n.id], x = p.x - a.x, y = p.y - a.y, v = x * dx + y * dy, q = Math.abs(x * dy - y * dx); if (v > 12 && v + q * 2.2 < bd) { bd = v + q * 2.2; b = n.id; } } return b; }
  return {
    P, zeichne, groesse, gekauft, pfeil, zoom: f => zoomAn(B / 2, H / 2, f), ganz() { const r = B >= 900 ? 300 : 0, o = 66, z = Math.min(.5, (B - r) / (G[2] - G[0] + 200), (H - o) / (G[3] - G[1] + 200)); zu((G[0] + G[2]) / 2 + r / 2 / z, (G[1] + G[3]) / 2 - o / 2 / z, z); },
    flut() { flutT = 3; },
    start(s, cb) { S = s; onWahl = cb; nr = S.karte === 3 && S.lv.tiefe ? 3 : S.karte === 2 && S.lv.ida ? 2 : 1; K = LI[nr]; G = GR[nr]; [TEAL, PAPIER, TINTE, BAND, RUHIG] = FARBEN[nr]; cv.style.background = TEAL; const p = P[[0, S.ort, S.ort2, S.ort3][nr]] || P[K[0].id]; schiff = { x: p.x, y: p.y, a: 1, weg: [] }; for (const k in auf) delete auf[k]; kam.x = p.x; kam.y = p.y; kam.z = .9; ziel.z = 0; },
    waehle(id, hin) { wahlId = id; if (id && hin) { const z = Math.max(kam.z, .85); zu(P[id].x + (B > 900 ? 150 / z : 0), P[id].y + (B > 900 ? 0 : H * .14 / z), z); } }, setzFrei(f) { frei = f; }
  };
})();
