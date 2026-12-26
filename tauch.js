'use strict';
// Der Tauchgang: eine kleine Welt von der Seite. Die Uhr an der Oberfläche steht solange still.
const TIEFE = 1250;
const tMitte = (D, y) => 95 * Math.sin(y / 215 + D.p1) * Math.min(1, y / 260) + 45 * Math.sin(y / 97 + D.p2) * Math.min(1, y / 260);
const tHalb = (D, y) => 215 + 60 * Math.sin(y / 135 + D.p3) + Math.max(0, y - TIEFE + 330) * .35;

function neuerTauchgang(W, art) {
  const s = W.s, r = W.rnd, D = { art, t: 0, luft: s.luft, max: s.luft, x: 0, y: 40, vx: 0, vy: 60, a: 1, p1: r() * TAU, p2: r() * TAU, p3: r() * TAU, dinge: [], quallen: [], auf: 0, n: 0 };
  const ort = (y, rand = 40) => [tMitte(D, y) + (r() * 2 - 1) * (tHalb(D, y) - rand), y];
  const setz = (was, n, von, bis) => { for (let i = 0; i < n; i++) { const [x, y] = ort(von + (bis - von) * (i + r()) / n); D.dinge.push({ was, x, y, d: r() * 9 }); } };
  setz('perle', 13, 160, TIEFE - 60); setz('krug', 5, 280, TIEFE - 50); setz('blase', 5, 260, TIEFE - 120); if (s.strom) setz('bern', 3, 420, TIEFE - 80); if (s.nacht) setz('seestern', 3, 500, TIEFE - 60);
  if (s.fl.schatz) D.dinge.push({ was: 'truhe', x: tMitte(D, TIEFE - 34), y: TIEFE - 34, d: 0 }); if (s.fl.album) { const [x, y] = ort(520 + r() * 480, 70); D.dinge.push({ was: 'art', x, y, d: r() * 9, x0: x }); }
  for (let i = 0; i < 6; i++) { const [x, y] = ort(300 + i * 145, 60); D.quallen.push({ x, y, y0: y, d: r() * 9, zu: 0 }); }
  return D;
}
function tauchSchritt(W, dt, inp) {
  const s = W.s, D = W.tauch, wm = mittel(WARE, s.ware); D.t += dt;
  if (D.auf > 0) { D.auf += dt; D.vy -= 500 * dt; D.y += D.vy * dt; if (D.auf > 1.1) { W.tauch = null; if (W.ritt) { W.fertig = true; for (const r of RES) W.haul[r] *= 1 + W.aufOk * s.aufL; W.ev.push({ t: 'ende' }); return; } W.ketteT = s.kZeit; W.ev.push({ t: 'oben', n: D.n }); } return; }
  const v = 175 * s.schwimm; D.vx += (inp.x * v - D.vx) * Math.min(1, dt * 4); D.vy += (inp.y * v + 8 - D.vy) * Math.min(1, dt * 4); D.x += D.vx * dt; D.y += D.vy * dt; if (Math.abs(D.vx) > 12) D.a = Math.sign(D.vx);
  D.y = klem(D.y, 14, TIEFE - 22); const m = tMitte(D, D.y), h = tHalb(D, D.y) - 18; D.x = klem(D.x, m - h, m + h);
  D.luft -= dt; if (D.luft <= 0 || (D.y < 20 && D.t > 4)) { D.auf = .01; D.vy = -60; W.ev.push({ t: 'auftauchen' }); return; }
  const g = 34 + 6 * s.lampe;
  for (const o of D.dinge) {
    if (o.was === 'blase') o.y -= 5 * dt; if (o.was === 'art') { o.x = o.x0 + Math.sin(D.t * .7 + o.d) * 60; o.v = Math.cos(D.t * .7 + o.d) < 0 ? -1 : 1; }
    if (Math.hypot(o.x - D.x, o.y - D.y) > g) continue; o.weg = 1; D.n++; if (o.was !== 'blase') zaehle(W, 'tief');
    if (o.was === 'perle') { zaehle(W, 'perle'); fund(W, 'p', 1.2, o.x, o.y, 'perle', 0); }
    else if (o.was === 'krug') fund(W, 'w', 7 * wm, o.x, o.y, 'krug', 0);
    else if (o.was === 'bern') { zaehle(W, 'bern'); fund(W, 'a', 1.5, o.x, o.y, 'bern', 0); }
    else if (o.was === 'seestern') fund(W, 's', 1.5, o.x, o.y, 'stern', 0);
    else if (o.was === 'blase') { D.luft = Math.min(D.max + 4, D.luft + 2.2 * s.blasen); W.ev.push({ t: 'blubb' }); }
    else if (o.was === 'truhe') { fund(W, 'w', 45 * wm * s.truhe, o.x, o.y, 'schatz', 0); fund(W, 'p', 9 * s.truhe, o.x, o.y - 30, 'schatz', 0); W.ev.push({ t: 'schatz' }); }
    else if (o.was === 'art') { artFang(W, true); fund(W, 'f', 12 * mittel(FISCH, s.fart), o.x, o.y, 'fisch', 0); }
  }
  D.dinge = D.dinge.filter(o => !o.weg);
  for (const q of D.quallen) { q.y = q.y0 + Math.sin(D.t * .9 + q.d) * 46; if (q.zu > 0) { q.zu -= dt; continue; } if (Math.hypot(q.x - D.x, q.y - D.y) < 30) { q.zu = 3; if (s.fl.qualle) { zaehle(W, 'perle'); fund(W, 'p', 1.2, q.x, q.y, 'perle', 0); } else { D.luft -= 1.5; D.vy += D.y < q.y ? -170 : 170; W.ev.push({ t: 'autsch' }); } } }
}
