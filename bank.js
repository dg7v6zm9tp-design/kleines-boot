'use strict';
// Hafenbank, Sonntagsmarkt und Jahreskalender: Rechenregeln und Zeichnungen. Die Seiten dazu stehen in spiel.js.
const BANK0 = () => ({ k: {}, max: {}, rest: {}, sum: {}, weg: 0, auto: 0 }); // k = Guthaben, max = beste Ladung, weg = 1: Dividende wieder anlegen, auto = Prozent jeder Ladung
const MARKT0 = () => ({ am: '', n: 0, hab: [] });
const BN = { ...RESN, t: 'Taler' }, TLADUNG = 8; // So viele Taler zählen auf dem Markt als eine Ladung
const hatV = (S, r) => r === 't' ? S.taler : S.res[r] || 0, gibV = (S, r, n) => { if (r === 't') S.taler += n; else S.res[r] = (S.res[r] || 0) + n; };

// --- Die Bank. s sind die Werte aus werte(): bankZ = Dividende in Prozent, bankG = Ladungen, die in den Tresor passen
const bankArten = (S, fl) => fl.bank ? [...RES.filter(r => S.ges[r] > 0 && (r !== 'l' || fl.wbank) && (r !== 'd' || fl.sbank)), ...(fl.bktaler ? ['t'] : [])] : [];
const bankFach = (S, s, r) => Math.floor(s.bankG * (r === 't' ? 10 : Math.max(S.bank.max[r] || 0, S.eink[r] || 0)));
const bankMerke = S => { for (const r of RES) if (S.eink[r] > (S.bank.max[r] || 0)) S.bank.max[r] = S.eink[r]; }; // Der Tresor wächst mit und schrumpft nie
const bankLohn = (S, s, r, mal = 1) => Math.min(S.bank.k[r] || 0, bankFach(S, s, r)) * s.bankZ / 100 * mal;
function bankEin(S, s, r, n) { const B = S.bank, x = Math.max(0, Math.floor(Math.min(n, hatV(S, r), bankFach(S, s, r) - (B.k[r] || 0)))); if (x > 0) { gibV(S, r, -x); B.k[r] = (B.k[r] || 0) + x; } return x; }
function bankAb(S, r, n) { const B = S.bank, x = Math.max(0, Math.min(Math.floor(n), B.k[r] || 0)); if (x > 0) { B.k[r] -= x; gibV(S, r, x); } return x; }
// Wer sofort wieder umkehrt, bekommt nur den Anteil des Tages, den er draußen war
const fahrtTeil = W => W.weit ? klem((W.weit.zeit + W.t) / W.tag, 0, 1) : W.teil ?? 1;
// Nach jeder Fahrt: erst die Dividende auf das alte Guthaben, dann der Dauerauftrag
function bankTag(S, s, mal, haul = {}) {
  const B = S.bank, H = {}; bankMerke(S);
  for (const r of bankArten(S, s.fl)) { const x = bankLohn(S, s, r, mal) + (B.rest[r] || 0), n = Math.floor(x); B.rest[r] = Math.min(1, x - n); if (!n) continue; H[r] = n; B.sum[r] = (B.sum[r] || 0) + n; if (r !== 't') S.ges[r] += n; gibV(S, r, n); if (s.fl.bkauto && B.weg) bankEin(S, s, r, n); }
  let ein = 0; if (s.fl.bkauto && B.auto) for (const r of bankArten(S, s.fl)) if (r !== 't') ein += bankEin(S, s, r, (haul[r] || 0) * B.auto / 100) > 0; return { H, ein };
}

// --- Muskats Sonntagsmarkt: jede Woche sucht er etwas anderes und hat von etwas anderem zu viel
const MARKTWARE = [['gewuerz', 18], ['fernrohr', 24], ['globus', 30], ['sparschwein', 36]], WINDPREIS = 8;
const istSonntag = (d = spielDatum()) => d.getDay() === 0, wocheNr = (d = spielDatum()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3) / 7);
const marktArten = S => RES.filter(r => S.ges[r] > 0 && S.eink[r]);
function marktWoche(S, d = spielDatum()) { const L = marktArten(S), n = wocheNr(d), z = saatRnd(n * 31 + 7), sucht = L[Math.floor(z() * L.length)], R = L.filter(r => r !== sucht); return { sucht, viel: L.length > 2 ? R[Math.floor(z() * R.length)] : null, ware: MARKTWARE[n % MARKTWARE.length] }; }
const marktWert = (S, r) => r === 't' ? TLADUNG : S.eink[r] || 0; // Was eine Ladung davon ausmacht
// Ein Hin und Her ist nie ein Gewinn: Was er sucht, gibt er nur ungern wieder her.
const marktKurs = (s, M, von, zu) => s.marktK * (von === M.sucht ? 1.25 : zu === M.sucht ? .7 : 1) * (zu === M.viel ? 1.25 : von === M.viel ? .7 : 1);
function marktTausch(S, s, M, von, zu, teil) { const w = marktWert(S, von), frei = Math.max(0, s.marktN - S.markt.n), gib = Math.floor(Math.min(hatV(S, von) * teil, frei * w) + 1e-6), lad = w ? gib / w : 0; return { gib, lad, nimm: Math.floor(lad * marktKurs(s, M, von, zu) * marktWert(S, zu)) }; }

// --- Kalender
function saisonRest(d = spielDatum()) { const s = kalSaison(d); let n = 1; while (kalSaison(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12)) === s) n++; return n; }
const tageBis = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
const festTag = (n, jahr) => new Date(jahr, Math.floor(n / 100) - 1, n % 100, 12);
function naechstesFest(d = spielDatum()) { let b = null; for (const f of FESTE) for (const j of [d.getFullYear(), d.getFullYear() + 1]) { const am = festTag(f.von, j), tage = tageBis(d, am); if (tage > 0 && (!b || tage < b.tage)) b = { f, am, tage }; } return b; }
function festEnde(f, d = spielDatum()) { const t = (d.getMonth() + 1) * 100 + d.getDate(), am = festTag(f.bis, d.getFullYear() + (f.bis < f.von && t >= f.von ? 1 : 0)); return { am, tage: tageBis(d, am) }; }
const naechsterSonntag = (d = spielDatum()) => { const n = (7 - d.getDay()) % 7; return { am: new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12), tage: n }; };

// --- Geldsäckchen am Hafen: jedes macht die nächste Dividende um ein Zehntel größer
const SACK = 5, SACKJE = .1;
function neueSaeckchen(W) { const L = [], a0 = W.rnd() * TAU; for (let i = 0; i < SACK; i++) for (let k = 0; k < 8; k++) { const a = a0 + i / SACK * TAU + k * .21, r = W.s.hafenR + 92 + W.rnd() * 62, x = Math.cos(a) * r, y = Math.sin(a) * r; if (innen(W, x, y, 60) && W.inseln.every(q => q.hafen || Math.hypot(q.x - x, q.y - y) > q.r + 30)) { L.push({ x, y, t: -i * .12, d: W.rnd() * 9 }); break; } } return { L, n: 0 }; }
function sackSchritt(W, dt, rad) { const M = W.saecke, b = W.b; for (const o of M.L) { o.t += dt; if (o.t > .3 && Math.hypot(o.x - b.x, o.y - b.y) < rad) { o.weg = 1; M.n++; takt(W); W.ev.push({ t: 'sack', x: o.x, y: o.y, n: M.n }); } } if (M.L.some(o => o.weg)) M.L = M.L.filter(o => !o.weg); }

Object.assign(TEILTEXT, { markt: () => 'Sonntags bei Muskat' });

const Bank = (() => {
  const { kr, el, po, re, li, sch } = Insel.Z, SCH = 'rgba(10,45,60,.28)', GOLD = '#ffcf4a', GOLD2 = '#d99a1f';
  const muenze = (g, x, y, r) => { el(g, x, y + r * .25, r, r * .8, GOLD2); el(g, x, y, r, r * .8, GOLD); el(g, x, y, r * .62, r * .48, '#ffe28a'); };
  function sack(g, t) { muenze(g, -11, 8, 4.500); muenze(g, 12, 9, 4); g.beginPath(); g.moveTo(-4, -8); g.quadraticCurveTo(-16, 0, -12, 9); g.quadraticCurveTo(0, 15, 12, 9); g.quadraticCurveTo(16, 0, 4, -8); g.closePath(); g.fillStyle = '#c98f4e'; g.fill(); g.beginPath(); g.moveTo(3, -8); g.quadraticCurveTo(16, 0, 12, 9); g.quadraticCurveTo(7, 12, 2, 12); g.quadraticCurveTo(9, 2, 3, -8); g.fillStyle = 'rgba(110,60,20,.25)'; g.fill(); po(g, [-5, -8, -8, -15, -2, -12, 0, -16, 3, -12, 8, -15, 5, -8], '#dfab6a'); re(g, -6, -10, 12, 3.600, '#d62b55', 1.800); kr(g, -1, 2, 5, GOLD); kr(g, -1, 2, 3, '#fff0b0'); void t; }
  function unten(c, W, t, sicht) {
    const M = W.saecke; if (M) for (const o of M.L) if (o.t > 0 && sicht(o.x, o.y, 40)) { const al = Math.min(1, o.t * 3), w = Math.sin(t * 2 + o.d); c.globalAlpha = al * .85; c.strokeStyle = GOLD; c.lineWidth = 2.500; c.setLineDash([6, 7]); c.lineDashOffset = t * 9; c.beginPath(); c.arc(o.x, o.y, 25 + w * 1.500, 0, TAU); c.stroke(); c.setLineDash([]); c.globalAlpha = al; el(c, o.x + 3, o.y + 11, 15, 6, SCH); c.save(); c.translate(o.x, o.y + w * 1.700); c.rotate(w * .1); sack(c, t); c.restore(); c.globalAlpha = 1; }
  }
  function kahn(c, W, t, sicht) {
    if (W.sonntag && sicht(52, W.s.hafenR + 16, 90)) { c.save(); c.translate(52, W.s.hafenR + 16 + Math.sin(t * 1.300) * 1.500); c.rotate(-.1 + Math.sin(t * .9) * .025); muskat(c, t); c.restore(); }
  }
  // Muskats Kahn, von oben und leicht von vorn wie die Boote. Vorn stapeln sich die Gewürze.
  function muskat(c, t) {
    el(c, 5, 9, 44, 17, SCH); const rumpf = (f, d) => { c.beginPath(); c.moveTo(-38, -11 + d); c.lineTo(16, -12 + d); c.quadraticCurveTo(38, -9 + d, 45, 0 + d); c.quadraticCurveTo(38, 9 + d, 16, 12 + d); c.lineTo(-38, 11 + d); c.quadraticCurveTo(-43, 0 + d, -38, -11 + d); c.closePath(); c.fillStyle = f; c.fill(); };
    rumpf('#6b2f52', 4); rumpf('#a5487a', 0); c.save(); c.scale(.86, .72); rumpf('#e2b478', 0); c.restore(); for (let x = -26; x < 32; x += 9) li(c, [x, -7.500, x, 7.500], 'rgba(120,70,30,.35)', 1);
    for (const [x, y, f] of [[21, -3, '#e0552b'], [28, 2.500, '#e8b32a'], [19, 4.500, '#7aa23a']]) { el(c, x, y + 1.500, 5, 4, '#a8743f'); el(c, x, y, 3.900, 3, f); }
    re(c, -30, -14, 32, 26, 'rgba(60,20,40,.25)', 3); for (let i = 0; i < 6; i++) re(c, -32 + i * 5.500, -16, 5.500, 27, i % 2 ? '#fff4e0' : '#f08a3c', i === 0 || i === 5 ? 2 : 0); li(c, [-32, -2.500, 1, -2.500], 'rgba(120,50,20,.3)', 1.500);
    li(c, [6, 0, 6, -30], '#6d4224', 2.500); const w = Math.sin(t * 4) * 2; c.beginPath(); c.moveTo(6, -31); c.quadraticCurveTo(15, -33 + w, 25, -27 + w); c.quadraticCurveTo(15, -25 + w, 6, -20); c.closePath(); c.fillStyle = '#ffd95a'; c.fill(); kr(c, 12.500, -26.500 + w * .5, 2.300, '#d62b55');
  }
  // Das Bankhaus im Heimathafen: Säulen, Giebel und eine Münze darüber
  function haus(g, r) {
    const k = r / 86; g.save(); g.translate(-14 * k, 2 * k); g.scale(1.050, 1.050); g.beginPath(); g.moveTo(-13, 9); g.lineTo(13, 9); g.lineTo(23, 14); g.lineTo(-2, 14); g.closePath(); g.fillStyle = 'rgba(20,50,60,.25)'; g.fill();
    re(g, -14, 6, 28, 4, '#cfc3ae', 1); re(g, -12, -9, 24, 15, '#fff6e2'); re(g, 6, -9, 6, 15, 'rgba(80,50,40,.12)'); re(g, -3, -3, 6, 9, '#7b4a2b', 1); for (const x of [-11, -6.500, 3.500, 8]) re(g, x, -9, 3, 15, '#fffdf6'); for (const x of [-11, -6.500, 3.500, 8]) re(g, x + 2, -9, 1, 15, 'rgba(80,50,40,.2)');
    po(g, [-16, -8, 0, -19, 16, -8], '#2f8f8a'); po(g, [0, -19, 16, -8, 5, -8], 'rgba(10,40,50,.18)'); re(g, -15, -9, 30, 2.400, '#ffe9c0'); kr(g, 0, -12.500, 3.200, GOLD2); kr(g, 0, -13, 3, GOLD); g.restore();
  }

  // --- Was es sonntags für die eigene Insel gibt
  Object.assign(Insel.D, {
    gewuerz: ['Gewürzsäcke', 'schoen', 1, g => { sch(g, 7, 27, 8); for (const [x, y, f, F2] of [[-3, -8, '#c9402b', '#e8694a'], [-15, 0, '#e0a21f', '#ffd05a'], [11, 1, '#6f9a35', '#9cc45a']]) { g.beginPath(); g.moveTo(x - 11, y - 17); g.quadraticCurveTo(x - 15, y - 4, x - 10, y); g.lineTo(x + 10, y); g.quadraticCurveTo(x + 15, y - 4, x + 11, y - 17); g.closePath(); g.fillStyle = '#c99a62'; g.fill(); g.beginPath(); g.moveTo(x + 4, y - 17); g.quadraticCurveTo(x + 8, y - 6, x + 4, y); g.lineTo(x + 10, y); g.quadraticCurveTo(x + 15, y - 4, x + 11, y - 17); g.fillStyle = 'rgba(100,60,20,.22)'; g.fill(); el(g, x, y - 17, 12.500, 4.800, '#e6bf8a'); el(g, x, y - 17.500, 10, 3.600, f); po(g, [x - 9, y - 18, x, y - 27, x + 9, y - 18], f); po(g, [x - 9, y - 18, x, y - 27, x - 1, y - 17], F2); } li(g, [11, -18, 17, -28], '#8a5a30', 2.500); }, () => [], ['markt', 'gewuerz'], 0, 40],
    fernrohr: ['Fernrohr', 'schoen', 1, g => { sch(g, 5, 18, 6); for (const x of [-13, 0, 13]) li(g, [0, -30, x, x ? 0 : 3], '#8a5a30', 3); kr(g, 0, -31, 4, '#5a3a20'); g.save(); g.translate(0, -34); g.rotate(-.42); re(g, -22, -5, 26, 10, '#c98a2a', 3); re(g, 2, -6.500, 20, 13, '#e8b34a', 3); re(g, 19, -8, 6, 16, '#a86a1c', 2); re(g, -26, -4, 5, 8, '#5a3a20', 2); re(g, -20, -4, 22, 2.600, 'rgba(255,255,255,.45)', 1); re(g, 4, -5, 14, 3, 'rgba(255,255,255,.45)', 1); g.restore(); }, () => [], ['markt', 'fernrohr'], 0, 56],
    globus: ['Globus', 'schoen', 1, (g, t) => { sch(g, 6, 18, 6); po(g, [-13, 0, -9, -6, 9, -6, 13, 0], '#7a4a28'); re(g, -2.500, -14, 5, 9, '#8a5a30'); g.strokeStyle = '#d9a43a'; g.lineWidth = 3; g.beginPath(); g.arc(0, -34, 23, -1.950, 1.500); g.stroke(); g.save(); g.beginPath(); g.arc(0, -34, 19, 0, TAU); g.clip(); re(g, -20, -54, 40, 40, '#3fa7c4'); const d = (t * 7) % 60; for (const o of [-60, 0]) { const x = o + d; el(g, x + 4, -41, 9, 6, '#7dbb52', .3); el(g, x + 9, -29, 6, 8, '#6aa846', -.2); el(g, x + 30, -37, 7, 9, '#7dbb52', .5); el(g, x + 39, -26, 5, 4, '#6aa846'); } el(g, 9, -30, 17, 26, 'rgba(10,50,80,.16)', .5); el(g, -7, -42, 6, 4, 'rgba(255,255,255,.5)', -.6); g.restore(); }, () => [], ['markt', 'globus'], 0, 60],
    sparschwein: ['Sparschwein', 'schoen', 2, (g, t, v) => { const [F, F2, F3] = [['#ff9db8', '#ffc3d3', '#e0708f'], ['#f3c343', '#ffe28a', '#cf9420']][v % 2]; sch(g, 7, 28, 8); for (const x of [-15, -6, 8, 16]) re(g, x - 3.500, -11, 7, 11, F3, 3); el(g, 0, -23, 25, 17, F); el(g, -5, -29, 15, 8, F2); li(g, [-24, -25, -29, -29, -27, -33], F3, 2.500); el(g, 22, -25, 9, 9.500, F); re(g, 26, -28, 8, 9, F3, 3); kr(g, 29, -25, 1.100, '#7a2c48'); kr(g, 32, -25, 1.100, '#7a2c48'); kr(g, 22, -30, 1.700, '#2b2030'); po(g, [12, -34, 15, -44, 22, -35], F3); re(g, -7, -41, 12, 2.600, '#7a2c48', 1); const h = Math.abs(Math.sin(t * 1.400)) * 5; g.save(); g.translate(-1, -49 - h); el(g, 0, 0, 5, 5.500, GOLD2); el(g, -.8, 0, 4.200, 5, GOLD); re(g, -1.600, -2.500, 1.500, 5, '#fff0b0'); g.restore(); }, () => [], ['markt', 'sparschwein'], 0, 62]
  });
  return { unten, kahn, haus, sack };
})();
