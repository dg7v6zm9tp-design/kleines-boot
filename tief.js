'use strict';
// Die große Tauchfahrt mit dem U-Boot, von der Seite gesehen. y ist die Tiefe, 10 Einheiten sind ein Meter.
const GRUND = 2700, LICHTV = [1, 2.2, 4.5, 9];
const uMitte = (D, y) => (170 * Math.sin(y / 460 + D.p1) + 60 * Math.sin(y / 170 + D.p2)) * Math.min(1, y / 500);
const uHalb = (D, y) => 520 + 110 * Math.sin(y / 330 + D.p3) + 40 * Math.sin(y / 120 + D.p1);
const lStufe = y => Math.max(0, Math.min(3, Math.floor(y / 650)));

function uOrt(W, rand = 60, nah) { // Freie Stelle im erreichbaren Wasser
  const D = W.tief, r = W.rnd; let x = 0, y = 0;
  for (let k = 0; k < 10; k++) {
    y = nah ? klem(W.b.y + (r() * 2 - 1) * 620, 110, D.max + 30) : 110 + r() * (D.max - 80); x = uMitte(D, y) + (r() * 2 - 1) * (uHalb(D, y) - rand);
    if (Math.hypot(x - W.b.x, y - W.b.y) > (nah ? 190 : 60) && !D.simse.some(q => Math.abs(q.x - x) < q.r + 14 && Math.abs(q.y - y) < 44)) break;
  }
  return [x, y];
}
function neuesLicht(W, nah) { const [x, y] = uOrt(W, 50, nah); const o = { x, y, k: lStufe(y), alt: nah ? 0 : 9, d: W.rnd() * TAU, weg: 0, m: 0 }; W.tief.licht.push(o); return o; }
function neueLast(W, nah) { const [x, y] = uOrt(W, 70, nah); W.ware.push({ x, y, k: wahl(WARE, W.s.ware, W.rnd), alt: nah ? 0 : 9, d: W.rnd() * TAU, weg: 0, m: 0 }); }
function neuerLSchwarm(W) { const [x, y] = uOrt(W, 120, W.t > 0); return { x, y, a: W.rnd() * TAU, k: wahl(FISCH, W.s.fart, W.rnd), n: W.s.fische, p: 0, alt: 0 }; }

function neueTiefe(W) {
  const s = W.s, r = W.rnd, D = W.tief = { p1: r() * TAU, p2: r() * TAU, p3: r() * TAU, max: Math.min(GRUND - 55, s.huelle), simse: [], licht: [], gross: [], grab: [], latern: [], quellen: [], quallen: [], assel: [], drohnen: [], ping: null, pingC: 0, vx: 0, vy: 90, a: 1, auf: 0, warnT: 0, haus: { x: 0, y: GRUND - 20 } };
  W.b = { x: 0, y: 40, a: 0, v: 0 }; W.tag = s.akku; W.R = 1e5; W.inseln = []; for (const k of ['ware', 'schwarm', 'bank', 'otter', 'strom', 'bern', 'moewe', 'bei', 'orte', 'nebel', 'schollen', 'bojen']) W[k] = [];
  D.haus.x = uMitte(D, GRUND) * .6;
  let se = r() < .5 ? -1 : 1; for (let y = 270; y < GRUND - 190; y += 150 + r() * 80) { const b = 105 + r() * 85, wand = uMitte(D, y) + se * uHalb(D, y); D.simse.push({ x: wand - se * b * .62, y, r: b, se }); se = r() < .82 ? -se : se; }
  const da = D.simse.filter(q => q.y < D.max + 20), N = Math.round(66 * s.lichtN * Math.sqrt(D.max / 700)); D.N = N; D.nW = Math.round(12 * Math.sqrt(s.dichte / 60));
  for (let i = 0; i < N; i++) neuesLicht(W); for (let i = 0; i < D.nW; i++) neueLast(W);
  for (let i = 0; i < s.tfisch; i++) W.schwarm.push(neuerLSchwarm(W));
  // Alles Feste steht oben auf den Simsen. Jeder Sims hat vier Plätze.
  const PL = []; for (const q of da) for (const o of [-.62, -.22, .2, .6]) { const x = q.x + q.r * o * .8; if (Math.abs(x - uMitte(D, q.y)) < uHalb(D, q.y) - 34) PL.push({ x, y: q.y - 22, q }); }
  if (D.max > GRUND - 150) for (let i = -4; i <= 4; i++) if (Math.abs(i) > 1) PL.push({ x: D.haus.x + i * 85, y: GRUND - 22, q: null });
  const nimm = () => PL.length ? PL.splice(Math.floor(r() * PL.length), 1)[0] : null, setz = (L, n, f) => { for (let i = 0; i < n; i++) { const p = nimm(); if (p) L.push({ x: p.x, y: p.y, d: r() * 9, ...f(i, p) }); } };
  if (s.fl.quelle) setz(D.quellen, 5, () => ({ pause: 0 })); if (s.fl.laternen) setz(D.latern, 6, () => ({ an: 0 }));
  setz(D.assel, s.assel, (i, p) => ({ x0: p.x, w: p.q ? 26 : 60, warte: 0, i })); setz(D.gross, s.grossN, i => ({ k: Math.floor(r() * 3), p: 0 })); setz(D.grab, s.grabN, () => ({ k: Math.floor(r() * 3), da: 0 }));
  if (s.fl.lift) for (let i = 0; i < 5; i++) { const [x, y] = uOrt(W, 90); D.quallen.push({ x, y, y0: y, d: r() * 9, zu: 0 }); }
  for (let i = 0; i < s.drohne; i++) D.drohnen.push({ x: r() * 60 - 30, y: 30, a: 0, z: null, i });
  if (s.fl.glas && r() < Math.min(1, s.postC + .15)) { const y = D.max * (.55 + r() * .38); W.post = { x: uMitte(D, y) + (r() * 2 - 1) * (uHalb(D, y) - 110), y }; }
  zaehle(W, 'tauch'); return W;
}
const EGON = ['w', 'p', 'a', 's'];
function tiefSchritt(W, dt, inp) {
  const s = W.s, D = W.tief, b = W.b, r = W.rnd, wm = mittel(WARE, s.ware), fm = mittel(FISCH, s.fart), nah = (o, q) => Math.hypot(o.x - b.x, o.y - b.y) < q, tf = y => 1 + y / 900;
  if (D.auf > 0) { D.auf += dt; D.vy -= 520 * dt; b.y += D.vy * dt; b.x += (uMitte(D, b.y) - b.x) * dt; if (D.auf > 1.5) { zaehle(W, 'heim'); for (const k of RES) W.haul[k] *= (1 + W.aufOk * s.aufL) * (1 + s.glocke); W.glocke = s.glocke; W.fertig = true; W.ev.push({ t: 'ende' }); } return; }
  W.t += dt; if (W.t >= W.tag) { D.auf = .01; D.vy = -90; W.ev.push({ t: 'auftauchen' }); return; }
  for (const k of ['launeT', 'teeT', 'festT']) if (W[k] > 0) W[k] -= dt;
  if (s.fl.ida) { W.teeN -= dt; if (W.teeN <= 0) { W.teeN = 20 / s.teeF; W.teeT = s.teeT; W.ev.push({ t: 'tee' }); } }
  // Steuern
  const v = s.subV * (W.launeT > 0 ? 1.5 : 1), e = Math.min(1, dt * 3.4); D.vx += (inp.x * v - D.vx) * e; D.vy += (inp.y * v - D.vy) * e; b.x += D.vx * dt; b.y += D.vy * dt; b.v = Math.hypot(D.vx, D.vy); if (Math.abs(D.vx) > 14) D.a = Math.sign(D.vx); b.a = Math.atan2(D.vy, D.vx);
  if (b.y > D.max) { b.y = D.max; if (D.vy > 0) D.vy = 0; if (D.max < GRUND - 60 && inp.y > .5) { if (D.warnT <= 0) W.ev.push({ t: 'druck' }); D.warnT = 6; } } if (D.warnT > 0) D.warnT -= dt; b.y = Math.max(30, b.y);
  const m = uMitte(D, b.y), h = uHalb(D, b.y) - 30; b.x = klem(b.x, m - h, m + h);
  for (const q of D.simse) { const dx = (b.x - q.x) / (q.r + 22), dy = (b.y - q.y) / 46, d = Math.hypot(dx, dy); if (d < 1) { if (d < .02) { b.y = q.y - 46; continue; } b.x = q.x + dx / d * (q.r + 22); b.y = q.y + dy / d * 46; } }
  // Sonar
  if (D.pingC > 0) D.pingC -= dt; if (inp.boe && s.fl.sonar && D.pingC <= 0) { D.pingC = s.sonC; D.ping = { x: b.x, y: b.y, t: 0 }; W.ev.push({ t: 'ping' }); }
  if (D.ping) { const p = D.ping; p.t += dt * 1.4; for (const o of D.grab) if (!o.da && Math.hypot(o.x - p.x, o.y - p.y) < s.sonR * p.t) { o.da = 14; W.ev.push({ t: 'echo', x: o.x, y: o.y }); } if (p.t >= 1) D.ping = null; }
  // Tiefenlicht: Der Scheinwerfer zieht es sacht heran
  const R = s.subR * (W.launeT > 0 ? 1.2 : 1), zug = 165 * s.schein; W.rad = R;
  for (const o of D.licht) {
    o.alt += dt; const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy); if (d < R) { o.weg = 1; takt(W); fund(W, 'd', LICHTV[o.k], o.x, o.y, 'licht', o.k); continue; }
    if (d < zug && (D.a > 0 ? dx < 20 : dx > -20)) { const q = 95 * dt / d; o.x += dx * q; o.y += dy * q; }
  }
  for (const q of D.drohnen) {
    if (q.z && q.z.weg) q.z = null; if (!q.z) { let bd = 520; for (const o of D.licht) { if (o.weg || o.m || o.alt < .5) continue; const d = Math.hypot(o.x - q.x, o.y - q.y) + .5 * Math.hypot(o.x - b.x, o.y - b.y); if (d < bd) { bd = d; q.z = o; } } if (q.z) q.z.m = 1; }
    const zx = q.z ? q.z.x : b.x + Math.cos(W.t * .8 + q.i * 1.7) * 74, zy = q.z ? q.z.y : b.y + Math.sin(W.t * .8 + q.i * 1.7) * 50, d = Math.hypot(zx - q.x, zy - q.y), sp = 130 * s.droT * dt * (d > 500 ? 3 : 1); q.a = zx < q.x ? -1 : 1;
    if (d > sp) { q.x += (zx - q.x) / d * sp; q.y += (zy - q.y) / d * sp; } if (q.z && d < 14) { q.z.weg = 1; fund(W, 'd', LICHTV[q.z.k], q.z.x, q.z.y, 'licht', q.z.k); q.z = null; }
  }
  if (D.licht.some(o => o.weg)) D.licht = D.licht.filter(o => !o.weg); W.nach = (W.nach || 0) + dt * D.N / 10; while (W.nach >= 1) { W.nach--; if (D.licht.length < D.N) neuesLicht(W, r() < .7); }
  // Sinkende Ladung
  for (const o of W.ware) { o.alt += dt; o.y += 9 * dt; if (o.y > GRUND - 26 || o.y > D.max + 90) o.weg = 1; else if (nah(o, R)) { o.weg = 1; takt(W); zaehle(W, 'ware' + o.k); fund(W, 'w', 2.5 * WARE[o.k].v * tf(o.y), o.x, o.y, 'ware', o.k); } }
  if (W.ware.some(o => o.weg)) W.ware = W.ware.filter(o => !o.weg); if (W.ware.length < D.nW && r() < dt * 1.8) neueLast(W, true);
  // Laternenfische
  for (const f of W.schwarm) {
    f.alt += dt; f.a += (r() - .5) * 2 * dt; const fm2 = uMitte(D, f.y), fh = uHalb(D, f.y) - 100; if (Math.abs(f.x - fm2) > fh) f.a += klem(wDiff((f.x > fm2 ? Math.PI : 0) - f.a), -3 * dt, 3 * dt);
    f.x += Math.cos(f.a) * 24 * dt; f.y = klem(f.y + Math.sin(f.a) * 10 * dt, 110, D.max); if (f.alt > .4 && nah(f, 135)) { f.p += dt / 1.5 * s.fang; if (f.p >= 1) { takt(W); zaehle(W, 'fisch' + f.k, f.n); artFang(W, false); fund(W, 'f', FISCH[f.k].v * f.n * tf(f.y), f.x, f.y, 'fisch', f.k); Object.assign(f, neuerLSchwarm(W)); } } else f.p = Math.max(0, f.p - dt * .25);
  }
  // Greifarm
  for (const o of D.gross) if (!o.weg) { if (nah(o, 95)) { o.p += dt / 1.3 * s.grossT; if (o.p >= 1) { o.weg = 1; takt(W); const g = s.grossW * tf(o.y); if (o.k === 0) { zaehle(W, 'perle', 3); fund(W, 'p', 12 * g, o.x, o.y, 'gross', 0); } else if (o.k === 1) { zaehle(W, 'bern', 3); fund(W, 'a', 12 * g, o.x, o.y, 'gross', 1); } else fund(W, 'w', 45 * wm * g, o.x, o.y, 'gross', 2); W.ev.push({ t: 'greif', x: o.x, y: o.y }); } } else o.p = Math.max(0, o.p - dt * .5); }
  // Vergrabene Schätze
  for (const o of D.grab) if (o.da > 0) { o.da -= dt; if (nah(o, R + 34)) { o.weg = 1; takt(W); const g = s.grabW * tf(o.y); if (o.k === 0) fund(W, 'd', 11 * g, o.x, o.y, 'schatz', 0); else if (o.k === 1) fund(W, 'p', 9 * g, o.x, o.y, 'schatz', 0); else fund(W, 'w', 34 * wm * g, o.x, o.y, 'schatz', 0); W.ev.push({ t: 'schatz', x: o.x, y: o.y }); } else if (o.da <= 0) o.da = 0; }
  D.grab = D.grab.filter(o => !o.weg);
  // Laternen, Quellen, Quallen, Asseln
  for (const o of D.latern) { if (o.an > 0) { o.an -= dt; continue; } if (nah(o, 92)) { o.an = 26; takt(W); fund(W, 'd', 7 * s.latW * tf(o.y) / 1.5, o.x, o.y - 40, 'laterne', 0); W.ev.push({ t: 'lampe', x: o.x, y: o.y }); if (s.fl.festlicht && D.latern.filter(q => q.an > 0).length >= 4 && W.festT <= 0) { W.festT = 10; W.ev.push({ t: 'fest', licht: 1 }); } } }
  for (const o of D.quellen) { if (o.pause) continue; if (Math.abs(b.x - o.x) < 48 && b.y < o.y && b.y > o.y - 290) { o.pause = 1; W.tag += s.quelT; W.plusTag += s.quelT; W.ev.push({ t: 'strom', z: s.quelT }); } }
  for (const q of D.quallen) { q.y = q.y0 + Math.sin(W.t * .8 + q.d) * 60; if (q.zu > 0) q.zu -= dt; else if (nah(q, 58)) { q.zu = 9; takt(W); W.launeT = s.liftT; W.ev.push({ t: 'lift' }); } }
  for (const o of D.assel) { o.x = o.x0 + Math.sin(W.t * .5 + o.d) * o.w; o.v = Math.cos(W.t * .5 + o.d) < 0 ? -1 : 1; if (o.warte > 0) o.warte -= dt; else if (nah(o, 95)) { o.warte = 20; takt(W); const k = EGON[(o.i + W.stueck) % 4], g = s.asselW * tf(o.y); fund(W, k, (k === 'w' ? 26 * wm : k === 's' ? 9 : 8) * g, o.x, o.y - 14, 'assel', 0); W.ev.push({ t: 'assel', i: o.i }); } }
  // Eddas Einmachglas und ihr Haus am Grund
  if (W.post) { const p = W.post; if (nah(p, R + 10)) { takt(W); fund(W, 'd', 14 * s.postW, p.x, p.y, 'post', 0); W.post = null; W.brief = true; W.ev.push({ t: 'brief' }); } }
  if (!W.edda && nah(D.haus, 235)) { W.edda = true; takt(W); fund(W, 'd', 45, D.haus.x, D.haus.y - 90, 'edda', 0); fund(W, 'f', 20 * fm, D.haus.x + 40, D.haus.y - 60, 'edda', 0); W.ev.push({ t: 'edda' }); }
  helferSchritt(W, dt);
  if (W.ketteT > 0) { W.ketteT -= dt; if (W.ketteT <= 0) W.kette = 0; }
}
