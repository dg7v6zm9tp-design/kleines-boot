'use strict';
// Eine Ausfahrt als reine Simulation, ohne Bild und Ton. Die Grafik liest W und die Ereignisse in W.ev.
const WARE = [{ n: 'Planke', v: 1, g: 1 }, { n: 'Kiste', v: 4, g: .45 }, { n: 'Fass', v: 14, g: .24 }, { n: 'Truhe', v: 50, g: .12 }, { n: 'Galionsfigur', v: 200, g: .05 }];
const FISCH = [{ n: 'Sprotte', v: 1, g: 1 }, { n: 'Makrele', v: 4, g: .6 }, { n: 'Thunfisch', v: 14, g: .36 }, { n: 'Mondfisch', v: 50, g: .2 }, { n: 'Sternenrochen', v: 200, g: .1 }];
const mittel = (L, n) => { let a = 0, b = 0; for (let i = 0; i < n; i++) { a += L[i].g * L[i].v; b += L[i].g; } return a / b; };
const wDiff = d => { d %= TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };
const klem = (x, a, b) => x < a ? a : x > b ? b : x;

function inselOrte(see, n, hr) {
  const D = [430, 540, 610, 420, 590], G = [56, 48, 66, 52, 60], o = [{ x: 0, y: 0, r: hr, art: 0, hafen: 1 }];
  for (let i = 0; i < n; i++) { const w = .7 + see * 1.1 + i * 2.4; o.push({ x: Math.cos(w) * D[i], y: Math.sin(w) * D[i], r: G[i], art: i + 1, warte: 0, besucht: 0 }); }
  return o;
}
function stromR(c, th) { return c.R * (1 + .13 * Math.sin(3 * th + c.ph) + .06 * Math.sin(5 * th - c.ph)); }

// o: Jahreszeit (0 bis 3 oder null), Aufträge, Album und doppelter Wert nach einer Flut
function neueFahrt(s, seeNr, rnd = Math.random, o = {}) {
  const ritt = o.ritt ? o.ritt.id ? o.ritt : RITTE.find(q => q.id === o.ritt) : null; if (ritt) { s = rittWerte(s, ritt); if (seeNr > 4) seeNr = 4; } const weit = SEEN[seeNr].id === 'weit'; if (weit) s = { ...s, fl: { ...s.fl, route: 0 }, insel: 0 };
  const W = {
    s, see: SEEN[seeNr], seeNr, R: 760, mx: 0, my: 0, weit: null, heim: false, rnd, t: 0, ev: [], fertig: false, haul: { w: 0, f: 0, p: 0, a: 0, s: 0, l: 0, d: 0 }, stueck: 0, tag: s.tag, plusTag: 0,
    saison: ritt && (ritt.id === 'eis' || ritt.was === 'scholle') ? 3 : ritt && ritt.id === 'tag' ? null : s.fl.jahr && o.saison != null ? o.saison : null, album: o.album || {}, neueArten: [], arten: {}, zahl: {}, auftr: (o.auftr || []).map(a => ({ ...a, n: 0, ok: false })), aufOk: 0, doppelt: !!o.doppelt, festT: 0,
    ritt, rittN: 0, medal: 0, tor: null, torN: null, rekorde: o.rekorde || {}, rek: {}, schatten: [], schT: 3, angel: null, faenge: 0, handel: null, handelAb: 1e9, laden: false, vertraut: o.wesen || {}, wesen: null, wAb: 1e9, herz: 0, helfer: [], helfT: 7, edda: false, tief: null,
    tauch: null, orte: [], getaucht: 0, blueten: [], eis: [], nebel: [], schollen: [], sais: 1.5, launeT: 0, imNebel: false,
    bojen: [], lk: 0, lkT: 0, teeN: 8, teeT: 0, zug: null, zugT: 6, federT: 0, pakete: [], balT: 5, bild: null, bildT: 1.5,
    b: { x: 0, y: s.hafenR + 64, a: 0, v: 0 }, ware: [], schwarm: [], bank: [], otter: [], strom: [], bern: [], strudel: [], sterne: [], moewe: [], bei: [],
    inseln: inselOrte(seeNr, s.insel, s.hafenR), kette: 0, ketteT: 0, ketteMax: 0, boeN: s.fl.boe ? s.boeN : 0, boeT: 0, boeA: 0,
    fest: null, wind: o.wind ? 1 : 0, hafen: '', regen: 0, regenAb: 1e9, bogen: null, bogenT: 0, routeT: 0, wal: null, walT: 9 / s.walF, strT: 5, schnT: 2, post: null, postAb: 1e9, brief: false, gold: false, nacht: false, glocke: 0
  };
  if (seeNr === 5) return neueTiefe(W);
  if (o.eigen && (seeNr === 0 || weit)) W.inseln.push({ x: -450, y: 412, r: 96, art: 0, hafen: 1, eigen: 1 });
  const N = Math.round(s.dichte);
  for (let i = 0; i < N; i++) neueWare(W, true);
  for (let i = 0; i < s.schwarm; i++) W.schwarm.push(neuerSchwarm(W));
  for (let i = 0; i < s.bank; i++) W.bank.push(neueBank(W));
  for (let i = 0; i < s.otter; i++) W.otter.push({ t: 0, i });
  for (let i = 0; i < s.strom; i++) {
    const w = 1 + i * 2.1 + seeNr;
    const c = { cx: Math.cos(w) * 120, cy: Math.sin(w) * 120, R: [330, 470, 230][i], ph: rnd() * TAU, d: i % 2 ? -1 : 1 };
    W.strom.push(c);
    const k = Math.round(5 * s.bern); for (let j = 0; j < k; j++) W.bern.push({ c: i, th: rnd() * TAU, o: (rnd() - .5) * 50, x: 0, y: 0, weg: 0, d: rnd() * TAU });
  }
  for (let i = 0; i < s.moewe; i++) W.moewe.push({ x: rnd() * 60 - 30, y: s.hafenR + 20 + rnd() * 60, a: rnd() * TAU, z: null, i });
  for (let i = 0; i < s.bei; i++) W.bei.push({ x: -46 * (i + 1), y: W.b.y, a: 0 });
  if (s.fl.regen && rnd() < .55 + .15 * s.regen) W.regenAb = 4 + rnd() * s.tag * .5;
  if (s.fl.post && rnd() < s.postC) W.postAb = 3 + rnd() * s.tag * .6;
  for (let i = 0; i < s.tauchN; i++) { const [x, y] = platz(W, 200); W.orte.push({ x, y, p: 0, art: s.fl.stadt && rnd() < .34 ? 2 : rnd() < .5 ? 0 : 1 }); }
  if (W.saison === 2) for (let i = 0; i < 3; i++) { const [x, y] = platz(W, 170); W.nebel.push({ x, y, r: 165 + rnd() * 40, a: rnd() * TAU }); }
  if (W.saison === 3) for (let i = 0; i < (ritt && ritt.was === 'scholle' ? 24 : 9); i++) neueScholle(W);
  if (SEEN[seeNr].id === 'wolke') for (let i = 0; i < s.bojen; i++) { const [x, y] = platz(W, 90); W.bojen.push({ x, y, an: 0 }); }
  if (!ritt && s.handC && rnd() < s.handC) W.handelAb = 4 + rnd() * s.tag * .55;
  const heim = WESEN.find(q => q.see === seeNr); if (heim && !ritt && s.fl.wesen && !freund(W.vertraut, heim.id)) W.wAb = 5 + rnd() * s.tag * .35;
  if (ritt && ritt.was === 'tor') { W.tor = neuesTor(W, W.b, -Math.PI / 2 * (rnd() < .5 ? 1 : -1) + Math.PI / 2); W.torN = neuesTor(W, W.tor, W.tor.a); }
  if (ritt && ritt.id === 'tief') { W.orte = []; W.tauch = neuerTauchgang(W, 1); W.tauch.dinge = W.tauch.dinge.filter(q => q.was !== 'blase'); }
  if (o.fest && !ritt) W.fest = neuesFest(o.fest, rnd);
  if (o.saecke && !ritt && !W.tief && !W.weit) W.saecke = neueSaeckchen(W);
  if (weit) weitStart(W, o.weit || {});
  return W;
}
// Besondere Fahrten ändern die Regeln, nicht aber den Wert der Fundstücke
function rittWerte(s, R) {
  const q = { ...s, fl: { ...s.fl }, tag: R.dauer, nacht: 0, tauchN: 0, handC: 0 }, i = R.id;
  if (R.mach) R.mach(q);
  if (i === 'solo') q.moewe = q.bei = q.otter = q.bank = 0, q.freunde = [];
  if (i === 'takt') q.kZeit = s.kZeit / 2;
  if (i === 'zug') { q.dichte = 0; q.schwarm = s.schwarm * 2 + 4; }
  if (i === 'nacht') { q.tag = .01; q.nacht = R.dauer; }
  if (i === 'strom') { q.strom = 3; q.schub = s.schub * 1.8; q.bern = s.bern * 1.8; }
  return q;
}
function neuesTor(W, v, a) {
  let x = 0, y = 0, w = a; for (let k = 0; k < 24; k++) { w = a + (W.rnd() - .5) * (1.6 + k * .2); const d = 215 + W.rnd() * 90; x = v.x + Math.cos(w) * d; y = v.y + Math.sin(w) * d; if (Math.hypot(x, y) < W.R - 90 && W.inseln.every(i => Math.hypot(i.x - x, i.y - y) > i.r + 78)) break; }
  return { x, y, a: w };
}
const innen = (W, x, y, rand) => Math.hypot(x - W.mx, y - W.my) < W.R - rand;
function platz(W, abst) {
  let x = 0, y = 0;
  for (let k = 0; k < 14; k++) {
    const a = W.rnd() * TAU, d = Math.sqrt(W.rnd()) * (W.R - 40); x = W.mx + Math.cos(a) * d; y = W.my + Math.sin(a) * d;
    if (innen(W, x, y, 0) && W.inseln.every(i => Math.hypot(i.x - x, i.y - y) > i.r + 34) && Math.hypot(W.b.x - x, W.b.y - y) > abst) break;
  }
  return [x, y];
}
function wahl(L, n, rnd) { let g = 0; for (let i = 0; i < n; i++) g += L[i].g; g *= rnd(); for (let i = 0; i < n; i++) { g -= L[i].g; if (g <= 0) return i; } return 0; }
function neueWare(W, start) { const [x, y] = platz(W, start ? 60 : W.s.rad + 90); const o = { x, y, k: wahl(WARE, W.s.ware, W.rnd), alt: start ? 9 : 0, d: W.rnd() * TAU, weg: 0, m: 0 }; W.ware.push(o); return o; }
function neuerSchwarm(W) { const [x, y] = platz(W, 200); return { x, y, a: W.rnd() * TAU, k: wahl(FISCH, W.s.fart, W.rnd), n: W.s.fische, p: 0, alt: 0 }; }
function neueBank(W) { const [x, y] = platz(W, 180); return { x, y, rest: 5, alt: 0 }; }

function neueScholle(W) { const [x, y] = platz(W, 160); W.schollen.push({ x, y, r: 27 + W.rnd() * 12, hp: 2, d: W.rnd() * 99, t: 0 }); }

function schwung(W) { // Alles, was gerade auf jeden Fund wirkt
  const s = W.s;
  return (W.gold ? s.goldM : 1) * (W.bogenT > 0 ? s.bogM : 1) * (W.routeT > 0 ? 2 : 1) * (W.nacht ? s.nachtM : 1) * (W.teeT > 0 ? s.teeM : 1) * (W.festT > 0 ? 2 : 1) * (W.doppelt ? 2 : 1) * (W.imNebel ? s.nebelM : 1) * (W.tauch && W.tauch.art === 2 ? 2 : 1) * (1 + Math.min(W.kette, s.kMax) / 100);
}
function fund(W, res, basis, x, y, art, k) {
  const s = W.s; let n = basis * s.mult[res] * W.see.mult * (W.see.plus === res ? 2 : 1) * schwung(W), gl = false;
  if (s.crt && W.rnd() < s.crt) { n *= s.crm; gl = true; }
  W.haul[res] += n; W.stueck++;
  W.ev.push({ t: 'fund', res, n, x, y, art, k, gl });
}
// Zählt für Aufträge mit. Bei "kette" gilt der höchste Stand, sonst die Summe.
function zaehle(W, was, n = 1) {
  const pk = was.startsWith('ware') ? 'ware' : was; if (W.ritt && W.ritt.was === pk) { W.rittN = pk === 'kette' ? Math.max(W.rittN, n) : W.rittN + n; const m = medaille(W.ritt, W.rittN); if (m > W.medal) { W.medal = m; W.ev.push({ t: 'medaille', m }); } }
  W.zahl[was] = was === 'kette' ? Math.max(W.zahl[was] || 0, n) : (W.zahl[was] || 0) + n;
  for (const a of W.auftr) if (!a.ok && a.t === was) { a.n = Math.min(a.z, was === 'kette' ? Math.max(a.n, n) : a.n + n); if (a.n >= a.z) { a.ok = true; W.aufOk++; W.ev.push({ t: 'auftrag', a }); if (W.s.fl.fest && W.auftr.every(q => q.ok)) { W.festT = 10; W.ev.push({ t: 'fest' }); } } }
}
function artFang(W, tauch, art) { const a = art || W.s.fl.album && zieheArt(W, tauch); if (!a) return; W.arten[a.i] = (W.arten[a.i] || 0) + 1; if (!W.album[a.i] && W.arten[a.i] === 1) { W.neueArten.push(a.i); W.ev.push({ t: 'art', a }); } }
function takt(W) { if (!W.s.fl.kette) return; W.kette++; W.ketteT = W.s.kZeit; if (W.kette > W.ketteMax) { W.ketteMax = W.kette; zaehle(W, 'kette', W.kette); } }

function schritt(W, dt, inp) {
  if (W.fertig) return;
  if (W.tauch) { tauchSchritt(W, dt, inp); return; } if (W.tief) { tiefSchritt(W, dt, inp); return; } if (W.angel) { angelSchritt(W, dt, inp); return; }
  const s = W.s, b = W.b, rnd = W.rnd; W.t += dt; if (W.weit) weitSchritt(W, dt);
  const rest = W.tag - W.t;
  const g = !!s.fl.gold && rest > 0 && rest < s.goldT; if (g && !W.gold) W.ev.push({ t: 'gold' }); W.gold = g;
  if (rest <= 0 && !W.nacht && s.nacht) { W.nacht = true; W.ev.push({ t: 'nacht' }); }
  if (W.weit && !W.heim) { if (W.t >= W.tag + s.nacht) neuerMorgen(W); }
  else if (W.weit || W.t >= W.tag + s.nacht) {
    const heim = Math.hypot(b.x, b.y) < s.hafenR + 129 && !(W.ritt && W.ritt.id === 'tag'); if (heim) zaehle(W, 'heim'); if (W.aufOk) for (const r of RES) W.haul[r] *= 1 + W.aufOk * s.aufL;
    if (s.fl.glocke && heim) { W.glocke = s.glocke; for (const r of RES) W.haul[r] *= 1 + s.glocke; }
    W.fertig = true; W.ev.push({ t: 'ende' }); return;
  }
  // Boot
  const mag = Math.min(1, Math.hypot(inp.x, inp.y));
  if (inp.boe && W.boeN > 0 && W.boeA <= 0) { W.boeN--; W.boeA = .75; W.ev.push({ t: 'boe' }); }
  if (s.fl.boe && W.boeN < s.boeN) { W.boeT += dt; if (W.boeT >= s.boeC) { W.boeT = 0; W.boeN++; } }
  if (W.boeA > 0) W.boeA -= dt;
  let max = s.fahrt * (W.launeT > 0 ? 1.3 : 1), px = 0, py = 0; W.imStrom = false;
  for (const c of W.strom) {
    const dx = b.x - c.cx, dy = b.y - c.cy, th = Math.atan2(dy, dx), r = Math.hypot(dx, dy);
    if (Math.abs(r - stromR(c, th)) < 52) {
      const ta = th + c.d * Math.PI / 2, q = Math.cos(wDiff(b.a - ta)); W.imStrom = true;
      max *= 1 + Math.max(0, q) * .35 * s.schub; px += Math.cos(ta) * 34 * s.schub; py += Math.sin(ta) * 34 * s.schub;
    }
  }
  if (W.wesen && Math.hypot(W.wesen.x - b.x, W.wesen.y - b.y) < 260) px = py = 0; // Neben einem Meereswesen liegt das Boot ruhig
  let soll = 0;
  if (mag > .06) { const zi = Math.atan2(inp.y, inp.x), d = wDiff(zi - b.a); b.a += klem(d, -s.wende * dt * 1.6, s.wende * dt * 1.6); soll = max * mag * (.4 + .6 * Math.max(0, Math.cos(d))); }
  if (W.boeA > 0) soll = max * 2.1 * s.boeK;
  b.v += (soll - b.v) * Math.min(1, dt * (W.boeA > 0 ? 9 : 3.2));
  b.x += (Math.cos(b.a) * b.v + px) * dt; b.y += (Math.sin(b.a) * b.v + py) * dt;
  const bd = Math.hypot(b.x, b.y); if (bd > W.R && !W.weit) { b.x *= W.R / bd; b.y *= W.R / bd; }
  for (const i of W.inseln) { const dx = b.x - i.x, dy = b.y - i.y, d = Math.hypot(dx, dy) || 1, m = i.r + 16; if (d < m) { b.x = i.x + dx / d * m; b.y = i.y + dy / d * m; } }
  const rad = s.rad * (W.boeA > 0 ? 1.45 : 1) * (W.launeT > 0 ? 1.2 : 1); W.rad = rad;

  // Treibgut
  let L = W.ware;
  for (const o of L) {
    o.alt += dt;
    if (Math.hypot(o.x - b.x, o.y - b.y) < rad) { o.weg = 1; takt(W); zaehle(W, 'ware' + o.k); fund(W, 'w', WARE[o.k].v, o.x, o.y, 'ware', o.k); continue; }
    for (const c of W.bei) if (Math.hypot(o.x - c.x, o.y - c.y) < s.beiR) { o.weg = 1; zaehle(W, 'ware' + o.k); fund(W, 'w', WARE[o.k].v, o.x, o.y, 'ware', o.k); break; }
  }
  // Beiboote hängen in einer Kette
  let vx = b.x, vy = b.y;
  for (const c of W.bei) { const dx = vx - c.x, dy = vy - c.y, d = Math.hypot(dx, dy); if (d > 44) { c.x += dx * (1 - 44 / d); c.y += dy * (1 - 44 / d); c.a = Math.atan2(dy, dx); } vx = c.x; vy = c.y; }
  // Möwen
  for (const m of W.moewe) {
    if (m.z && m.z.weg) m.z = null;
    if (!m.z) { let bd = 1e9; for (const o of L) { if (o.weg || o.m || o.alt < .5) continue; const d = Math.hypot(o.x - m.x, o.y - m.y) + .6 * Math.hypot(o.x - b.x, o.y - b.y) - WARE[o.k].v; if (d < bd && Math.hypot(o.x - b.x, o.y - b.y) > rad + 30) { bd = d; m.z = o; } } if (m.z) m.z.m = 1; }
    const zx = m.z ? m.z.x : b.x + Math.cos(W.t + m.i) * 70, zy = m.z ? m.z.y : b.y + Math.sin(W.t + m.i) * 70;
    const d = Math.hypot(zx - m.x, zy - m.y), sp = 125 * s.moT * dt; m.a += klem(wDiff(Math.atan2(zy - m.y, zx - m.x) - m.a), -6 * dt, 6 * dt);
    if (d > sp) { m.x += (zx - m.x) / d * sp; m.y += (zy - m.y) / d * sp; }
    if (m.z && d < 14) { m.z.weg = 1; zaehle(W, 'ware' + m.z.k); fund(W, 'w', WARE[m.z.k].v, m.z.x, m.z.y, 'moewe', m.z.k); m.z = null; }
  }
  if (L.some(o => o.weg)) W.ware = L = L.filter(o => !o.weg);
  W.nach = (W.nach || 0) + dt * s.dichte / 11; while (W.nach >= 1) { W.nach--; if (L.length < s.dichte) neueWare(W); }

  // Strudel
  if (s.strudel) {
    W.strT -= dt; if (W.strT <= 0) { W.strT = 13; for (let i = 0; i < s.strudel; i++) { const [x, y] = platz(W, 150); W.strudel.push({ x, y, t: 0 }); } W.ev.push({ t: 'strudel' }); }
    for (const q of W.strudel) { q.t += dt; const R = 250 * Math.sqrt(s.sog); for (const o of L) { const dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy); if (d < R && d > 16) { const k = 46 * s.sog * dt / d; o.x += dx * k - dy * k * .5; o.y += dy * k + dx * k * .5; } } }
    W.strudel = W.strudel.filter(q => q.t < 9);
  }
  // Regen und Regenbogen
  if (W.t > W.regenAb) { W.regen = 9 + 2 * s.regen; W.regenAb = 1e9; W.ev.push({ t: 'regen' }); for (let i = 0; i < 2 && s.schwarm; i++) W.schwarm.push(Object.assign(neuerSchwarm(W), { gast: 1 })); }
  if (W.regen > 0) { W.regen -= dt; if (W.regen <= 0 && s.fl.bogen) { const [x, y] = platz(W, 170); W.bogen = { x, y, t: 0 }; W.ev.push({ t: 'bogen' }); } }
  if (W.bogenT > 0) W.bogenT -= dt; if (W.routeT > 0) W.routeT -= dt;
  if (W.bogen) { W.bogen.t += dt; if (Math.hypot(W.bogen.x - b.x, W.bogen.y - b.y) < 74) { W.bogenT = s.bogT; W.bogen = null; W.ev.push({ t: 'farben' }); } else if (W.bogen.t > 18) W.bogen = null; }

  // Schwärme
  for (let i = W.schwarm.length - 1; i >= 0; i--) {
    const f = W.schwarm[i]; f.alt += dt; f.a += (rnd() - .5) * 2.4 * dt; const D = Math.hypot(f.x - W.mx, f.y - W.my);
    if (D > W.R - 90) f.a += klem(wDiff(Math.atan2(W.my - f.y, W.mx - f.x) - f.a), -2 * dt, 2 * dt);
    for (const q of W.inseln) if (Math.hypot(q.x - f.x, q.y - f.y) < q.r + 60) f.a += klem(wDiff(Math.atan2(f.y - q.y, f.x - q.x) - f.a), -4 * dt, 4 * dt);
    f.x += Math.cos(f.a) * 28 * dt; f.y += Math.sin(f.a) * 28 * dt;
    if (f.alt > .4 && Math.hypot(f.x - b.x, f.y - b.y) < s.netz) {
      f.p += dt / 1.5 * s.fang * (W.regen > 0 ? 2 : 1);
      if (f.p >= 1) { takt(W); zaehle(W, 'schwarm'); zaehle(W, 'fisch' + f.k, f.n); artFang(W, false); fund(W, 'f', FISCH[f.k].v * f.n * (W.regen > 0 ? 1.5 : 1), f.x, f.y, 'fisch', f.k); if (f.gast && W.regen <= 0) W.schwarm.splice(i, 1); else { const gast = f.gast; Object.assign(f, neuerSchwarm(W)); f.gast = gast; } }
    } else f.p = Math.max(0, f.p - dt * .25);
  }
  // Muschelbänke und Otter
  let nah = null, nd = 125; for (const k of W.bank) { k.alt += dt; const d = Math.hypot(k.x - b.x, k.y - b.y); if (d < nd) { nd = d; nah = k; } }
  for (const o of W.otter) {
    if (nah && nah.rest > 0) { o.ziel = nah; o.t += dt * s.otT / 1.3; if (o.t >= 1) { o.t = 0; nah.rest--; takt(W); zaehle(W, 'perle'); const sw = rnd() < s.schwarz; fund(W, 'p', sw ? 8 : 1, nah.x + (o.i - 1) * 16, nah.y, 'perle', sw ? 1 : 0); if (nah.rest <= 0) Object.assign(nah, neueBank(W)); } }
    else { o.ziel = null; o.t = 0; }
  }
  // Bernstein
  for (const o of W.bern) {
    const c = W.strom[o.c]; if (o.weg > 0) { o.weg -= dt; if (o.weg <= 0) o.th = rnd() * TAU; continue; }
    const r = stromR(c, o.th) + o.o; o.th += c.d * 62 / r * dt; o.x = c.cx + Math.cos(o.th) * r; o.y = c.cy + Math.sin(o.th) * r;
    if (Math.hypot(o.x - b.x, o.y - b.y) < rad) { o.weg = 4 + rnd() * 3; takt(W); zaehle(W, 'bern'); const e = rnd() < s.einschl; fund(W, 'a', e ? 8 : 1, o.x, o.y, 'bern', e ? 1 : 0); }
  }
  // Wal
  if (s.fl.wal) {
    if (!W.wal) { W.walT -= dt; if (W.walT <= 0) { const w = rnd() * TAU; const x = klem(b.x + Math.cos(w) * 380, W.mx - 560, W.mx + 560), y = klem(b.y + Math.sin(w) * 380, W.my - 560, W.my + 560); W.wal = { x, y, a: Math.atan2(W.my - y, W.mx - x) + rnd() - .5, p: 0, t: 0 }; W.ev.push({ t: 'wal' }); } }
    else {
      const w = W.wal; w.t += dt; for (const q of W.inseln) if (Math.hypot(q.x - w.x, q.y - w.y) < q.r + 130) w.a += klem(wDiff(Math.atan2(w.y - q.y, w.x - q.x) - w.a), -1.2 * dt, 1.2 * dt);
      w.x += Math.cos(w.a) * 42 * dt; w.y += Math.sin(w.a) * 42 * dt;
      if (Math.hypot(w.x - b.x, w.y - b.y) < 165) w.p += dt / 2.4;
      if (w.p >= 1) { takt(W); zaehle(W, 'wal'); fund(W, 'f', 14 * mittel(FISCH, s.fart) * s.walG, w.x, w.y - 30, 'wal', 0); for (let i = 0; i < 9; i++) { const o = neueWare(W, true), q = i / 9 * TAU; o.x = w.x + Math.cos(q) * (70 + rnd() * 50); o.y = w.y + Math.sin(q) * (70 + rnd() * 50); o.alt = 0; if (s.ware > 1) o.k = Math.max(o.k, wahl(WARE, s.ware, rnd)); } W.ev.push({ t: 'fontaene', x: w.x, y: w.y }); W.wal = null; W.walT = 22 / s.walF; }
      else if (w.t > 20) { W.wal = null; W.walT = 14 / s.walF; }
    }
  }
  // Inselgeschenke
  for (const i of W.inseln) if (!i.hafen) {
    if (i.warte > 0) { i.warte -= dt; continue; }
    if (Math.hypot(i.x - b.x, i.y - b.y) < i.r + 48) {
      i.warte = 30; i.besucht = 1; if (i.fern) weitEntdeckt(W, i); takt(W); zaehle(W, 'gabe'); const m = s.gabe;
      fund(W, 'w', 9 * mittel(WARE, s.ware) * m, i.x, i.y - 20, 'gabe', 0);
      if (s.schwarm) fund(W, 'f', 5 * mittel(FISCH, s.fart) * m, i.x + 26, i.y, 'gabe', 0);
      if (s.otter) fund(W, 'p', 2 * m, i.x - 26, i.y, 'gabe', 0);
      if (s.strom) fund(W, 'a', 2 * m, i.x, i.y + 24, 'gabe', 0);
      W.ev.push({ t: 'gabe', x: i.x, y: i.y });
      if (s.fl.route && s.insel > 1 && W.inseln.every(q => q.hafen || q.besucht)) { W.routeT = 10; for (const q of W.inseln) q.besucht = 0; W.ev.push({ t: 'route' }); }
    }
  }
  // Flaschenpost
  if (W.t > W.postAb) { W.postAb = 1e9; const [x, y] = platz(W, 140); W.post = { x, y }; W.ev.push({ t: 'post' }); }
  if (W.post && Math.hypot(W.post.x - b.x, W.post.y - b.y) < rad + 8) { takt(W); fund(W, 'w', 22 * mittel(WARE, s.ware) * s.postW, W.post.x, W.post.y, 'post', 0); W.post = null; W.brief = true; W.ev.push({ t: 'brief' }); }
  // Sterne
  if (W.nacht) {
    const Z = 30 * s.sterne; W.stN = (W.stN || 0) + dt * Z / 2.2;
    while (W.stN >= 1) { W.stN--; if (W.sterne.length < Z) { const a = rnd() * TAU, d = 90 + Math.sqrt(rnd()) * 400; W.sterne.push({ x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d, t: 0, v: 1 }); } }
    if (s.fl.schnuppe) { W.schnT -= dt * s.schnup; if (W.schnT <= 0) { W.schnT = 3.2; const a = b.a + (rnd() - .5) * 2.4, d = 140 + rnd() * 170; W.sterne.push({ x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d, t: -1.3, v: 9 }); W.ev.push({ t: 'schnuppe' }); } }
    let w = 0; for (const q of W.sterne) { q.t += dt; if (!innen(W, q.x, q.y, 0) || W.inseln.some(i => Math.hypot(i.x - q.x, i.y - q.y) < i.r + 8)) { q.weg = w = 1; continue; } if (q.t > .15 && Math.hypot(q.x - b.x, q.y - b.y) < rad) { q.weg = w = 1; takt(W); zaehle(W, 'stern'); fund(W, 's', q.v, q.x, q.y, 'stern', q.v > 1 ? 1 : 0); } else if (q.t > 7) q.weg = w = 1; }
    if (w) W.sterne = W.sterne.filter(q => !q.weg);
  }
  mehrSchritt(W, dt, rad);
  if (W.ketteT > 0) { W.ketteT -= dt; if (W.ketteT <= 0) W.kette = 0; }
}

// Jahreszeiten, Tauchstellen und alles, was Idas Karte dazubringt
function mehrSchritt(W, dt, rad) {
  const s = W.s, b = W.b, rnd = W.rnd, nah = (o, r) => Math.hypot(o.x - b.x, o.y - b.y) < r, wm = mittel(WARE, s.ware);
  for (const k of ['launeT', 'teeT', 'festT']) if (W[k] > 0) W[k] -= dt;
  if (W.fest) festSchritt(W, dt, rad); if (W.saecke) sackSchritt(W, dt, rad);
  // Tauchstellen
  for (const o of W.orte) if (!o.weg) { if (nah(o, 74)) { o.p += dt / 1.1; if (o.p >= 1) { o.weg = 1; b.v = 0; W.getaucht++; zaehle(W, 'tauch'); W.tauch = neuerTauchgang(W, o.art); W.ev.push({ t: 'tauch', art: o.art }); return; } } else o.p = Math.max(0, o.p - dt); }
  // Jahreszeiten
  if (W.saison !== null) {
    W.sais -= dt; const treib = (L, vx, vy) => { for (const o of L) { o.t += dt; o.x += vx * dt; o.y += (vy + Math.sin(o.t * 1.4 + o.d) * 9) * dt; } };
    if (W.saison === 0) {
      if (W.sais <= 0 && !W.nacht) { W.sais = 4.2 / s.blueten; const a = b.a + (rnd() - .5) * 2.6, d = 200 + rnd() * 160; W.blueten.push({ x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d, t: 0, d: rnd() * 9 }); }
      treib(W.blueten, 17, 0); for (const o of W.blueten) if (nah(o, rad)) { o.weg = 1; takt(W); const z = Math.min(s.blueteT, 18 - W.plusTag); if (z > 0 && !W.nacht) { W.tag += z; W.plusTag += z; } fund(W, 'w', 3 * wm, o.x, o.y, 'bluete', 0); W.ev.push({ t: 'bluete', x: o.x, y: o.y, z }); }
      W.blueten = W.blueten.filter(o => !o.weg && o.t < 16);
    } else if (W.saison === 1) {
      if (W.sais <= 0) { W.sais = 10; const a = b.a + (rnd() - .5) * 2, d = 220 + rnd() * 130; W.eis.push({ x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d, t: 0, d: rnd() * 9 }); }
      treib(W.eis, 6, 0); for (const o of W.eis) if (nah(o, rad)) { o.weg = 1; takt(W); W.launeT = s.eisT; fund(W, 'w', 6 * wm, o.x, o.y, 'eis', 0); W.ev.push({ t: 'laune' }); }
      W.eis = W.eis.filter(o => !o.weg && o.t < 14);
    } else if (W.saison === 2) {
      W.imNebel = false; for (const n of W.nebel) { n.x += Math.cos(n.a) * 7 * dt; n.y += Math.sin(n.a) * 7 * dt; if (!innen(W, n.x, n.y, 60)) n.a = Math.atan2(W.my - n.y, W.mx - n.x); if (nah(n, n.r)) W.imNebel = true; }
      if (W.sais <= 0 && W.nebel.length) { W.sais = 3.6; const n = W.nebel[Math.floor(rnd() * W.nebel.length)], a = rnd() * TAU, d = rnd() * n.r * .8, x = n.x + Math.cos(a) * d, y = n.y + Math.sin(a) * d; if (W.eis.length < 8 && W.inseln.every(i => Math.hypot(i.x - x, i.y - y) > i.r + 20)) W.eis.push({ x, y, t: 0, d: rnd() * 9, kuerbis: 1 }); }
      for (const o of W.eis) { o.t += dt; if (o.t > .3 && nah(o, rad)) { o.weg = 1; takt(W); fund(W, 'w', 11 * wm * s.kuerbis, o.x, o.y, 'kuerbis', 0); } } W.eis = W.eis.filter(o => !o.weg);
    } else {
      for (const o of W.schollen) { o.t += dt; if (o.pause > 0) o.pause -= dt; const d = Math.hypot(o.x - b.x, o.y - b.y); if (d < o.r + 20 && !(o.pause > 0)) { o.hp -= s.fl.brecher || W.boeA > 0 ? 2 : 1; o.pause = .5; if (W.boeA <= 0) b.v *= s.fl.brecher ? .85 : .35; W.ev.push({ t: 'knack', x: o.x, y: o.y, hin: o.hp <= 0 }); if (o.hp <= 0) { o.weg = 1; takt(W); for (let i = 0; i < s.scholle; i++) { const q = neueWare(W, true), a = i / s.scholle * TAU; q.x = o.x + Math.cos(a) * 26; q.y = o.y + Math.sin(a) * 26; q.alt = 0; q.k = Math.max(q.k, wahl(WARE, s.ware, rnd)); } zaehle(W, 'scholle'); fund(W, 'w', 5 * wm, o.x, o.y, 'scholle', 0); } } }
      if (W.schollen.some(o => o.weg)) W.schollen = W.schollen.filter(o => !o.weg); if (W.schollen.length < (W.ritt ? 24 : 9) && W.sais <= 0) { W.sais = W.ritt ? .8 : 5; neueScholle(W); }
    }
  }
  // Bojentore der Regatta
  if (W.tor && nah(W.tor, 62)) { takt(W); zaehle(W, 'tor'); if (W.rittN <= 20) { W.tag++; W.plusTag++; } W.ev.push({ t: 'tor', x: W.tor.x, y: W.tor.y }); W.tor = W.torN; W.torN = neuesTor(W, W.tor, W.tor.a); }
  // Große Schatten: Wer über ihnen anhält, wirft die Angel aus
  if (s.fl.angel && !(W.ritt && W.ritt.was !== 'cm')) {
    const viel = !!W.ritt; W.schT -= dt * s.angF; if (W.schT <= 0 && W.schatten.length < (viel ? 6 : 2)) { W.schT = viel ? 1.6 : 24; let x = 0, y = 0; for (let k = 0; k < 10; k++) { const a = b.a + (rnd() - .5) * (2.6 + k * .4), d = (viel ? 150 : 210) + rnd() * 150; x = b.x + Math.cos(a) * d; y = b.y + Math.sin(a) * d; if (innen(W, x, y, 50) && W.inseln.every(i => Math.hypot(i.x - x, i.y - y) > i.r + 50)) break; } W.schatten.push({ x, y, a: rnd() * TAU, t: 0, p: 0 }); }
    for (const o of W.schatten) { o.t += dt; o.x += Math.cos(o.a) * 13 * dt; o.y += Math.sin(o.a) * 13 * dt; o.a += Math.sin(o.t * .7) * .4 * dt; if (nah(o, Math.max(80, rad * .9)) && b.v < Math.max(80, s.fahrt * .42)) o.p += dt / .45; else o.p = Math.max(0, o.p - dt); if (o.p >= 1) { o.weg = 1; W.angel = { x: o.x, y: o.y, art: zieheArt(W, false), t: 0, ph: rnd() * 6, v: 2.3, pos: 0, ziel: .25 + .5 * rnd(), b: s.angB, hit: 0, fehl: 0, q: 0, pause: 0, ende: 0, ok: false }; b.v = 0; W.ev.push({ t: 'biss' }); break; } }
    W.schatten = W.schatten.filter(o => !o.weg && o.t < 18);
  }
  // Kapitänin Zimt
  if (W.t > W.handelAb) { W.handelAb = 1e9; const [x, y] = platz(W, 260); W.handel = { x, y, a: Math.atan2(-y, -x) + .9, t: 0, p: 0 }; W.ev.push({ t: 'handel' }); }
  if (W.handel) { const h = W.handel; h.t += dt; for (const q of W.inseln) if (Math.hypot(q.x - h.x, q.y - h.y) < q.r + 90) h.a += klem(wDiff(Math.atan2(h.y - q.y, h.x - q.x) - h.a), -1.5 * dt, 1.5 * dt); if (!nah(h, 170)) { h.x += Math.cos(h.a) * 24 * dt; h.y += Math.sin(h.a) * 24 * dt; } if (nah(h, 104) && b.v < Math.max(120, s.fahrt * .5)) h.p += dt / .7; else h.p = Math.max(0, h.p - dt); if (h.p >= 1) { W.handel = null; W.laden = true; b.v = 0; W.ev.push({ t: 'laden' }); } else if (h.t > 30) W.handel = null; }
  // Scheue Meereswesen
  if (W.t > W.wAb && !W.wesen && !W.nacht) { W.wAb = 1e9; const q = WESEN.find(e => e.see === W.seeNr); let x = 0, y = 0; for (let k = 0; k < 16; k++) { const a = b.a + (rnd() - .5) * (1.8 + k * .3), d = 300 + rnd() * 90; x = b.x + Math.cos(a) * d; y = b.y + Math.sin(a) * d; if (Math.hypot(x, y) < W.R - 90 && W.inseln.every(i => Math.hypot(i.x - x, i.y - y) > i.r + 105)) break; } W.wesen = { id: q.id, x, y, a: rnd() * TAU, t: 0, p: 0, scheu: 0 }; W.ev.push({ t: 'wesen', id: q.id }); }
  if (W.wesen) {
    const w = W.wesen, d = Math.hypot(w.x - b.x, w.y - b.y); w.t += dt; w.x += Math.cos(w.a) * 7 * dt; w.y += Math.sin(w.a) * 7 * dt; w.a += .1 * dt;
    if (d < 240 && b.v > s.wesT) w.scheu += dt * 1.1; else w.scheu = Math.max(0, w.scheu - dt * .6); if (d < 150 && b.v <= s.wesT) w.p += dt / 3;
    if (w.p >= 1) { const da = W.vertraut[w.id] || 0; W.herz = Math.min(HERZEN - da, s.wesH); takt(W); wesenGabe(W, w.id, w.x, w.y, 2.2 * besteMult(s) / W.see.mult); W.ev.push({ t: 'herz', id: w.id, n: da + W.herz, x: w.x, y: w.y }); W.wesen = null; W.wAb = 1e9; }
    else if (w.scheu >= 1) { W.wesen = null; W.wAb = W.t + 7; W.ev.push({ t: 'scheu', x: w.x, y: w.y, id: w.id }); } else if (w.t > 32) { W.wesen = null; W.wAb = W.t + 5; }
  }
  helferSchritt(W, dt);
  // Laternenbojen im Wolkenmeer
  if (W.lkT > 0) { W.lkT -= dt; if (W.lkT <= 0) W.lk = 0; }
  for (const o of W.bojen) {
    if (o.an > 0) { o.an -= dt; if (o.an <= 0) { const [x, y] = platz(W, 160); o.x = x; o.y = y; o.an = 0; } continue; }
    if (nah(o, Math.max(60, rad * .8))) { o.an = 9; takt(W); if (s.fl.lkette) { W.lk++; W.lkT = s.lkZ; } if (s.fl.lsprung && W.boeN < s.boeN + 2) W.boeN++; fund(W, 'l', 1 + Math.min(20, W.lk) * s.lkM * (s.fl.lkette ? 1 : 0), o.x, o.y - 20, 'boje', 0); }
  }
  // Idas Teepause
  if (s.fl.ida) { W.teeN -= dt; if (W.teeN <= 0) { W.teeN = 20 / s.teeF; W.teeT = s.teeT; W.ev.push({ t: 'tee' }); } }
  // Wildgänse
  if (s.fl.zug) {
    if (!W.zug) { W.zugT -= dt * s.zugF; if (W.zugT <= 0) { const a = rnd() * TAU; W.zug = { x: klem(b.x - Math.cos(a) * 430, W.mx - 700, W.mx + 700), y: klem(b.y - Math.sin(a) * 430, W.my - 700, W.my + 700), a, t: 0 }; W.zug.a = Math.atan2(b.y - W.zug.y, b.x - W.zug.x); W.zugT = 17; W.ev.push({ t: 'zug' }); } }
    else { const z = W.zug; z.t += dt; z.x += Math.cos(z.a) * 150 * dt; z.y += Math.sin(z.a) * 150 * dt; if (nah(z, 130)) { W.federT += dt; if (W.federT > .4) { W.federT = 0; takt(W); fund(W, 'w', 5 * wm * s.zugW, b.x + (rnd() - .5) * 60, b.y - 30, 'feder', 0); } } if (z.t > 9) W.zug = null; }
  }
  // Ballonpakete
  if (s.fl.ballon) {
    W.balT -= dt * s.balF; if (W.balT <= 0) { W.balT = 9; const a = b.a + (rnd() - .5) * 2.4, d = 170 + rnd() * 170; const x = b.x + Math.cos(a) * d, y = b.y + Math.sin(a) * d; if (innen(W, x, y, 30) && W.inseln.every(i => Math.hypot(i.x - x, i.y - y) > i.r + 30)) { W.pakete.push({ x, y, t: -2 }); W.ev.push({ t: 'ballon' }); } }
    for (const o of W.pakete) { o.t += dt; if (o.t > 0 && nah(o, rad)) { o.weg = 1; takt(W); fund(W, 'w', 20 * wm * s.balW, o.x, o.y, 'paket', 0); fund(W, 'f', 8 * mittel(FISCH, s.fart) * s.balW, o.x + 20, o.y - 16, 'paket', 0); } } W.pakete = W.pakete.filter(o => !o.weg && o.t < 10);
  }
  // Sternbilder
  if (s.fl.bilder && W.nacht) {
    if (!W.bild) { W.bildT -= dt; if (W.bildT <= 0) { const w = b.a + (rnd() - .5) * 2, mx = b.x + Math.cos(w) * 190, my = b.y + Math.sin(w) * 190, st = []; for (let i = 0; i < 5; i++) st.push({ x: mx + (i - 2) * 58 * Math.cos(w + 1.3) + (rnd() - .5) * 70, y: my + (i - 2) * 58 * Math.sin(w + 1.3) + (rnd() - .5) * 70, ok: 0 }); W.bild = { st, t: 0 }; } }
    else { const q = W.bild; q.t += dt; for (const o of q.st) if (!o.ok && nah(o, rad)) { o.ok = 1; takt(W); fund(W, 's', 1.5, o.x, o.y, 'stern', 0); } if (q.st.every(o => o.ok)) { fund(W, 's', 16 * s.bildW, q.st[2].x, q.st[2].y, 'bild', 0); W.ev.push({ t: 'bild', st: q.st }); W.bild = null; W.bildT = 3.5; } else if (q.t > 10) { W.bild = null; W.bildT = 2; } }
  }
}

const besteMult = s => SEEN.reduce((a, q) => q.id !== 'tiefe' && q.id !== 'weit' && (!q.fl || s.fl[q.fl]) ? q.mult : a, 1);
// Was die Meereswesen schenken. m ist der Wert gegenüber einem normalen Besuch.
function wesenGabe(W, id, x, y, m) {
  const s = W.s, g = m * s.wesW, wm = mittel(WARE, s.ware);
  if (id === 'tintje') { fund(W, 'w', 24 * wm * g, x, y, 'wesen', 0); if (!W.tief) for (let i = 0; i < 6; i++) { const o = neueWare(W, true), a = i / 6 * TAU; o.x = x + Math.cos(a) * 60; o.y = y + Math.sin(a) * 60; o.alt = 0; } }
  else if (id === 'moos') fund(W, 'p', 9 * g, x, y, 'wesen', 0);
  else if (id === 'zapf') { fund(W, 'a', 9 * g, x, y, 'wesen', 0); for (const o of W.schollen) if (Math.hypot(o.x - x, o.y - y) < 320) { o.weg = 1; zaehle(W, 'scholle'); fund(W, 'w', 5 * wm, o.x, o.y, 'scholle', 0); W.ev.push({ t: 'knack', x: o.x, y: o.y, hin: 1 }); } }
  else if (id === 'nox') { W.launeT = Math.max(W.launeT, 5); fund(W, 's', 9 * g, x, y, 'wesen', 0); }
  else if (id === 'fauch') fund(W, 'l', 5 * g, x, y, 'wesen', 0);
  else fund(W, 'd', 12 * g, x, y, 'wesen', 0);
}
// Befreundete Meereswesen kommen von selbst vorbei
function helferSchritt(W, dt) {
  const s = W.s, b = W.b, da = s.freunde.filter(id => (id === 'brumm') === !!W.tief); if (!da.length) return;
  W.helfT -= dt * s.wesF; if (W.helfT <= 0) { W.helfT = 20; const L = [...da]; for (let i = s.fl.freunde ? 2 : 1; i > 0 && L.length; i--) { const id = L.splice(Math.floor(W.rnd() * L.length), 1)[0], a = b.a + (i > 1 ? -1.9 : 1.9); W.helfer.push({ id, dx: Math.cos(a) * 118, dy: Math.sin(a) * (W.tief ? 70 : 118), x: b.x, y: b.y, t: 0 }); } W.ev.push({ t: 'hilfe', id: W.helfer[W.helfer.length - 1].id }); }
  for (const h of W.helfer) { h.t += dt; h.x = b.x + h.dx; h.y = b.y + h.dy; if (!h.gab && h.t > 1.1) { h.gab = 1; wesenGabe(W, h.id, h.x, h.y, 1); } } if (W.helfer.length) W.helfer = W.helfer.filter(h => h.t < 3.2);
}
// Angeln: ein Zeiger pendelt, dreimal im Ziel festhalten. Die Uhr steht solange still.
function angelSchritt(W, dt, inp) {
  const s = W.s, A = W.angel; A.t += dt;
  if (A.ende > 0) {
    A.ende -= dt; if (A.ende > 0) return; W.angel = null; W.ketteT = s.kZeit; if (!A.ok) return;
    const a = A.art, teil = Math.min(1, .5 + .3 * A.q / 3 + .2 * Math.sqrt(W.rnd())), cm = Math.max(5, Math.round(a.gr * teil)), alt = Math.max(W.rekorde[a.i] || 0, W.rek[a.i] || 0), rek = cm > alt; if (rek) W.rek[a.i] = cm;
    W.faenge++; takt(W); zaehle(W, 'cm', cm); artFang(W, false, a); fund(W, 'f', 15 * mittel(FISCH, s.fart) * s.angW * (.4 + teil), A.x, A.y, 'angel', 0); W.ev.push({ t: 'angel', a, cm, rek: rek && alt > 0, pracht: teil >= .9 }); return;
  }
  if (A.pause > 0) { A.pause -= dt; return; }
  A.ph += dt * A.v; A.pos = .5 - .5 * Math.cos(A.ph);
  if (inp.tipp && A.t > .3) {
    const d = Math.abs(A.pos - A.ziel) / (A.b / 2);
    if (d <= 1) { A.hit++; const q = d < .4 ? 1 : 1 - (d - .4) / .6 * .7; A.q += q; A.v *= 1.2; A.pause = .3; A.gut = q === 1; W.ev.push({ t: 'treffer', q, n: A.hit }); if (A.hit >= 3) { A.ok = true; A.ende = .55; } else { let z = 0; do z = .15 + .7 * W.rnd(); while (Math.abs(z - A.ziel) < .22); A.neu = z; A.ziel = z; } }
    else { A.fehl++; A.pause = .3; W.ev.push({ t: 'daneben' }); if (A.fehl >= 3) A.ende = .6; }
  }
}
