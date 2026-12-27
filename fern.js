'use strict';
// Zwei Fahrten ohne festen Platz auf der Karte: die Fahrt des Tages und das endlose Meer.
const saatRnd = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const streuwert = (x, y, k = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(k + 17, 2147483629 | 0); h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 15, 2246822519 | 0); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

// --- Fahrt des Tages: Aufgabe mal Laune. Alle Tage fährt dasselbe Leihboot, damit nur das Steuern zählt.
const AUFGABE = {
  ware: { eh: 'Funde', text: 'Sammle so viel Treibgut, wie du findest.' },
  schwarm: { eh: 'Schwärme', text: 'Fang so viele Schwärme, wie du schaffst.', mach: q => { q.schwarm = 11; q.dichte *= .3; } },
  kette: { eh: 'im Rhythmus', text: 'Halte den Rhythmus, so lange es geht.' },
  stern: { eh: 'Sterne', text: 'Es bleibt den ganzen Tag Nacht. Sammle Sterne.', mach: q => { q.nacht = q.tag; q.tag = .01; q.sterne = 1.5; } },
  tor: { eh: 'Tore', text: 'Fahr durch die Bojentore, eins nach dem anderen.' },
  bern: { eh: 'Bernsteine', text: 'Folge der Strömung und sammle Bernstein.', mach: q => { q.strom = 3; q.bern = 1.6; } },
  scholle: { eh: 'Schollen', text: 'Knack so viele Eisschollen, wie du kannst.' },
  cm: { eh: 'cm', text: 'Angle die großen Schatten. Gezählt wird die Länge aller Fische zusammen.' }
};
const LAUNE = {
  glatt: { name: 'Spiegelglatt', text: 'Das Boot rutscht wie auf Eis.', mach: q => { q.fahrt *= 1.4; q.wende *= .5; } },
  riese: { name: 'Riesenkescher', text: 'Der Kescher ist riesig und bremst.', mach: q => { q.rad *= 1.7; q.fahrt *= .74; } },
  winzig: { name: 'Fingerhut', text: 'Der Kescher ist winzig, dafür bist du flink.', mach: q => { q.rad *= .66; q.fahrt *= 1.3; } },
  boe: { name: 'Windiger Tag', text: 'Die Böen hören gar nicht mehr auf.', mach: q => { q.fl.boe = 1; q.boeN = 5; q.boeC = 1.8; } },
  nebel: { name: 'Waschküche', text: 'Dichter Nebel, du siehst kaum über den Bug.', nebel: 1 },
  strudel: { name: 'Karussell', text: 'Überall drehen sich Strudel.', mach: q => { q.strudel = 3; q.sog = 1.8; } },
  kurz: { name: 'Eilpost', text: 'Nur 25 Sekunden, dafür ist das Meer doppelt so voll.', dauer: 25, mach: q => { q.dichte *= 2; q.schwarm = Math.round(q.schwarm * 1.6); q.sterne *= 1.6; } },
  moewen: { name: 'Möwenalarm', text: 'Vierzehn Möwen wollen auch etwas abhaben.', mach: q => { q.moewe = 14; } },
  gross: { name: 'Großes Meer', text: 'Alles liegt weit auseinander.', mach: q => { q.dichte *= .5; q.fahrt *= 1.25; } }
};
// Medaillen je Paarung, gemessen mit dem Testspieler
const TAGZIEL = {
  'bern boe': [22, 38, 56], 'bern glatt': [12, 22, 30], 'bern gross': [16, 26, 38], 'bern kurz': [6, 10, 14], 'bern nebel': [10, 18, 26], 'bern riese': [20, 34, 48], 'bern winzig': [14, 24, 34], 'cm glatt': [185, 320, 460], 'cm gross': [340, 590, 850], 'cm kurz': [175, 310, 440], 'cm nebel': [210, 370, 530], 'kette boe': [95, 165, 230], 'kette glatt': [60, 105, 150], 'kette gross': [34, 60, 85], 'kette kurz': [60, 105, 150], 'kette moewen': [24, 40, 58], 'kette nebel': [42, 75, 105], 'kette riese': [60, 110, 155], 'kette winzig': [50, 85, 125], 'scholle boe': [11, 20, 28], 'scholle glatt': [7, 12, 16], 'scholle gross': [7, 12, 18], 'scholle kurz': [3, 5, 7], 'scholle nebel': [5, 9, 12], 'schwarm boe': [11, 20, 28], 'schwarm glatt': [7, 12, 18], 'schwarm gross': [10, 16, 24], 'schwarm kurz': [6, 10, 14], 'schwarm nebel': [6, 11, 16], 'stern boe': [36, 60, 90], 'stern glatt': [22, 40, 56], 'stern gross': [28, 48, 70], 'stern kurz': [26, 46, 65], 'stern nebel': [18, 30, 44], 'stern riese': [32, 58, 80], 'stern winzig': [18, 32, 46], 'tor boe': [36, 65, 90], 'tor glatt': [20, 36, 52], 'tor gross': [28, 48, 70], 'tor kurz': [16, 30, 42], 'tor nebel': [16, 30, 42], 'tor winzig': [26, 48, 65], 'ware boe': [170, 300, 420], 'ware glatt': [130, 230, 320], 'ware gross': [80, 145, 200], 'ware kurz': [125, 210, 310], 'ware nebel': [90, 160, 230], 'ware riese': [150, 260, 370], 'ware strudel': [130, 230, 320], 'ware winzig': [120, 210, 290]
};
const TAGPAARE = Object.keys(TAGZIEL);
// Spielkalender: Jede Ausfahrt ist ein Tag. Es beginnt an einem Montag, dem 1. März in Jahr 1. Mit der echten Uhr hat er nichts zu tun.
let SPIELTAG = 0; const JAHR1 = 2027, spielDatum = (tag = SPIELTAG) => new Date(JAHR1, 2, 1 + tag, 12);
const kalSaison = (d = spielDatum()) => [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3][d.getMonth()];
// Das echte Datum gilt nur für die Fahrt des Tages und die Grenzen der freiwilligen Videos
const datumHeute = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const datumZahl = t => t.split('-').reduce((a, x) => a * 100 + +x, 0);
function rittAus(paar, saat) {
  const [a, l] = paar.split(' '), A = AUFGABE[a], L = LAUNE[l];
  return { id: 'tag', paar, name: L.name, was: a, eh: A.eh, dauer: L.dauer || (a === 'stern' ? 35 : 45), icon: 'kalender', text: L.text + ' ' + A.text, ziel: TAGZIEL[paar] || [1, 2, 3], nebel: L.nebel, saat, mach: q => { if (A.mach) A.mach(q); if (L.mach) L.mach(q); } };
}
const TAGFOLGE = {};
function tagesritt(datum) { // Erst wenn alle Paarungen dran waren, wiederholt sich eine. Zwei Tage nacheinander sind nie gleich.
  const [j, m, d] = datum.split('-').map(Number), n = Math.round(Date.UTC(j, m - 1, d) / 864e5), N = TAGPAARE.length, block = Math.floor(n / N);
  if (!TAGFOLGE[block]) { const r = saatRnd(block * 7919 + 5), rest = [...TAGPAARE], L = []; while (rest.length) { const v = L.length ? L[L.length - 1].split(' ') : [], F = rest.filter(p => { const [x, y] = p.split(' '); return x !== v[0] && y !== v[1]; }), q = F.length ? F : rest, p = q[Math.floor(r() * q.length)]; L.push(p); rest.splice(rest.indexOf(p), 1); } TAGFOLGE[block] = L; }
  return rittAus(TAGFOLGE[block][n % N], datumZahl(datum));
}
let LEIH = null;
function leihboot() { // Mittlere Ausrüstung: alles, was die Seekarte in den ersten Stunden hergibt
  if (!LEIH) { const lv = { hafen: 1 }; for (const n of KARTE) if (n.k === 1 && n.et <= 7) lv[n.id] = n.max; LEIH = werte(lv); LEIH.fl.kette = 1; for (const k of ['aqua', 'wesen', 'handel', 'gold', 'glocke', 'album', 'tauch', 'jahr', 'fest', 'auftrag', 'route', 'post', 'wal']) LEIH.fl[k] = 0; LEIH.freunde = []; LEIH.zettel = 0; LEIH.kMax = 30; LEIH.fl.nacht = 0; LEIH.nacht = 0; LEIH.otter = LEIH.bank = 0; LEIH.moewe = 2; LEIH.bei = 0; LEIH.insel = 3; LEIH.fl.angel = 1; }
  return { ...LEIH, fl: { ...LEIH.fl } };
}

// --- Das endlose Meer
const ZONE = 7000, ZELLE = 740, MEILE = 1000;
const FERNART = [
  { id: 'palmen', name: 'Palmeninsel', text: 'Drei Palmen, eine Hängematte und niemand, der drängelt.' },
  { id: 'schafe', name: 'Schafinsel', text: 'Fünf Schafe. Eins davon hält sich für den Bürgermeister.' },
  { id: 'pilze', name: 'Pilzinsel', text: 'Die Pilze sind so groß, dass man darunter Tee trinken kann.' },
  { id: 'vulkan', name: 'Vulkaninsel', text: 'Der Vulkan spuckt nur kleine Wölkchen. Sie riechen nach Kakao.' },
  { id: 'kristall', name: 'Kristallinsel', text: 'Wenn der Wind steht, klingen die Kristalle in A-Dur.' },
  { id: 'ruine', name: 'Alte Säulen', text: 'Auf einer Säule steht in sehr alter Schrift: „Bin gleich zurück.“' },
  { id: 'blumen', name: 'Blumeninsel', text: 'So viele Blumen, dass die Bienen Schichtdienst haben.' },
  { id: 'lager', name: 'Lagerplatz', text: 'Das Feuer ist noch warm. Daneben liegt ein Zettel: „Nimm dir Marshmallows.“' },
  { id: 'muehle', name: 'Mühleninsel', text: 'Die Mühle mahlt Zimt. Man riecht sie zwei Seemeilen weit.' },
  { id: 'see', name: 'Insel mit Insel', text: 'Eine Insel mit einem See. Im See ist eine Insel. Darauf sitzt eine Ente.' },
  { id: 'kroete', name: 'Schildkröteninsel', text: 'Die Insel hat gerade geblinzelt.' },
  { id: 'turm', name: 'Stiller Leuchtturm', text: 'Hier wohnt eine Eule. Sie macht abends das Licht an und liest dann.' },
  { id: 'schnee', name: 'Schneeinsel', text: 'Mitten im Sommer liegt hier Schnee. Der Schneemann erklärt nichts.' },
  { id: 'garten', name: 'Gemüseinsel', text: 'Kürbisse, Kohl und ein Schild: „Bitte ernten, ich bin nur eine Insel.“' }
];
const FERNNAME = [['Zimt', 'Flüster', 'Kuller', 'Sonnen', 'Pfannkuchen', 'Schlummer', 'Murmel', 'Pfeffer', 'Wolken', 'Socken', 'Honig', 'Laternen', 'Knopf', 'Walnuss', 'Regen', 'Teekannen', 'Plauder', 'Mittags', 'Kiesel', 'Federn', 'Holunder', 'Trödel', 'Muschel', 'Gähn', 'Butter', 'Stern', 'Krümel', 'Pusteblumen', 'Dünen', 'Kater'], ['holm', 'eiland', 'insel', 'klippe', 'ufer', 'sand', 'werder', 'buckel', 'bucht', 'fels', 'nest']];
function fernInsel(cx, cy) { // Jede Zelle hat immer dieselbe Insel, egal wann du vorbeikommst
  if (streuwert(cx, cy, 1) > .56) return null; const x = (cx + .5 + (streuwert(cx, cy, 2) - .5) * .5) * ZELLE, y = (cy + .5 + (streuwert(cx, cy, 3) - .5) * .5) * ZELLE; if (Math.hypot(x, y) < 1150) return null;
  const v = FERNNAME[0], h = FERNNAME[1], art = Math.floor(streuwert(cx, cy, 4) * FERNART.length);
  return { id: cx + '_' + cy, x, y, r: 62 + Math.floor(streuwert(cx, cy, 5) * 3) * 9, art: 20 + art, fern: FERNART[art].id, name: v[Math.floor(streuwert(cx, cy, 6) * v.length)] + h[Math.floor(streuwert(cx, cy, 7) * h.length)], zone: Math.floor(Math.hypot(x, y) / ZONE), warte: 0, besucht: 0 };
}
function weitStart(W, o) {
  const fort = o.x || o.y, x = fort ? o.x - W.b.x : 0, y = fort ? o.y - W.b.y : 0, X = W.weit = { d: 0, weiteste: 0, tag: 1, zeit: 0, zone: 0, mix: 0, da: new Set(o.da || []), neu: [], da0: (o.da || []).length, gebucht: 0, tG: 0, fG: 0, takt: 0, karte: new Map(), feste: W.inseln.slice() };
  for (const L of [W.ware, W.schwarm, W.bank, W.nebel, W.schollen, W.orte, W.moewe, W.bei]) for (const q of L) { q.x += x; q.y += y; } for (const q of W.strom) { q.cx += x; q.cy += y; } W.b.x += x; W.b.y += y;
  W.wAb = 1e9; W.postAb = 1e9; weitSchritt(W, 1); X.weiteste = X.d;
}
function vorne(W, nah = 560, tief = 330) { // Ein Platz am Rand des Sichtfelds, bevorzugt in Fahrtrichtung
  const b = W.b; let x = 0, y = 0; for (let k = 0; k < 10; k++) { const a = b.a + (W.rnd() + W.rnd() - 1) * 2.3, d = nah + W.rnd() * tief; x = b.x + Math.cos(a) * d; y = b.y + Math.sin(a) * d; if (W.inseln.every(i => Math.hypot(i.x - x, i.y - y) > i.r + 36)) break; } return [x, y];
}
function weitSchritt(W, dt) {
  const X = W.weit, b = W.b; W.mx = b.x; W.my = b.y; X.d = Math.hypot(b.x, b.y); X.weiteste = Math.max(X.weiteste, X.d);
  const z = X.d / ZONE, f = z % 1; X.zone = Math.floor(z); X.mix = klem((f - .86) / .14, 0, 1); W.seeNr = (X.mix > .5 ? X.zone + 1 : X.zone) % 5; W.see = { ...SEEN[6], mult: SEEN[6].mult * (1 + Math.min(60, z) * .12) };
  X.takt -= dt; if (X.takt > 0) return; X.takt = .4;
  const weg = (o, r) => Math.hypot(o.x - b.x, o.y - b.y) > r;
  const cx = Math.floor(b.x / ZELLE), cy = Math.floor(b.y / ZELLE), L = X.feste.filter(i => !weg(i, 1500)), da = new Map(); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const k = (cx + i) + '_' + (cy + j), q = X.karte.has(k) ? X.karte.get(k) : fernInsel(cx + i, cy + j); da.set(k, q); if (q) L.push(q); } X.karte = da; W.inseln = L;
  for (const [L2, r] of [[W.ware, 900], [W.schwarm, 940], [W.bank, 940], [W.schollen, 900], [W.nebel, 1100], [W.orte, 1000]]) for (const o of L2) if (weg(o, r)) { const [x, y] = vorne(W); o.x = x; o.y = y; o.alt = 0; if (o.m) o.m = 0; }
  for (const m of W.moewe) if (weg(m, 900)) { m.x = b.x; m.y = b.y; m.z = null; }
  for (const c of W.strom) if (Math.hypot(c.cx - b.x, c.cy - b.y) > c.R + 1000) { const a = b.a + (W.rnd() - .5) * 1.4; c.cx = b.x + Math.cos(a) * (c.R + 620); c.cy = b.y + Math.sin(a) * (c.R + 620); }
  if (W.handel && weg(W.handel, 1100)) W.handel = null;
}
// Eine Insel zum ersten Mal betreten
function weitEntdeckt(W, i) { const X = W.weit; if (X.da.has(i.id)) return; X.da.add(i.id); X.neu.push(i); W.ev.push({ t: 'entdeckt', i }); }
function neuerMorgen(W) { const s = W.s, X = W.weit; X.zeit += W.t; X.tag++; W.tag -= W.plusTag; W.plusTag = 0; W.t = 0; W.nacht = W.gold = false; W.sterne = []; W.bild = null; for (const o of W.orte) if (o.weg) { [o.x, o.y] = vorne(W); o.weg = 0; o.p = 0; } W.regenAb = s.fl.regen && W.rnd() < .5 ? 4 + W.rnd() * s.tag * .5 : 1e9; W.handelAb = s.handC && W.rnd() < s.handC * .6 ? 4 + W.rnd() * s.tag * .55 : 1e9; W.ev.push({ t: 'morgen', n: X.tag }); }
