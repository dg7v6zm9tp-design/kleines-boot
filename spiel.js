'use strict';
{
  const $ = i => document.getElementById(i), svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
  const ding = r => `<span class="ding" style="color:${RESF[r]}">${svg(r)}</span>`;
  const NULL = () => ({ w: 0, f: 0, p: 0, a: 0, s: 0, l: 0, d: 0 }), TEILE0 = () => ({ rumpf: 'rot', segel: 'streifen', wimpel: 'kein', figur: 'keine' });
  const OPT0 = () => ({ musik: 70, klang: 70, zahlen: 'summe' }), TAG0 = () => ({ am: '', n: 0, m: 0, v: 0, tage: 0, gold: 0, best: {}, letzte: [] }), WEIT0 = () => ({ x: 0, y: 0, rekord: 0, da: '', zahl: 0, arten: [], letzte: [] });
  const leerS = gen => ({ v: 1, gen, zeit: 0, fahrten: 0, res: NULL(), ges: NULL(), lv: { hafen: 1 }, see: 0, briefe: [], neu: [], ton: true, rekord: 0, ort: 'hafen', ende: 0,
    ort2: 'ida', karte: 1, ende2: 0, album: {}, bau: {}, crew: ['krabbe'], taler: 0, auftr: [], aufN: 0, schnitt: {}, flut: 0, fluten: 0, strand: false, saison: 1, saisonN: 0, tauchN: 0,
    ort3: 'tiefe', ende3: 0, luke: 0, edda: 0, rek: {}, wesen: {}, med: {}, best: {}, kurios: [], teile: TEILE0(), gekauft: [], still: [], eink: {}, faenge: 0,
    opt: OPT0(), insel: '', tagf: TAG0(), weit: WEIT0() });
  const gueltig = d => d && d.v === 1 && d.lv && d.res;
  let neuSteuer = false; const ganz = d => { if (!d.opt && d.fahrten) neuSteuer = true; const s = Object.assign(leerS(1), JSON.parse(JSON.stringify(d))); s.res = Object.assign(NULL(), s.res); s.ges = Object.assign(NULL(), s.ges); s.lv.hafen = 1; if (s.lv.leucht) s.lv.ida = 1; if (s.lv.morgen) s.lv.tiefe = 1; s.teile = Object.assign(TEILE0(), s.teile); s.opt = Object.assign(OPT0(), s.opt); s.tagf = Object.assign(TAG0(), s.tagf); s.weit = Object.assign(WEIT0(), s.weit); return s; }; // Ältere Spielstände bekommen die neuen Felder dazu
  const neuer = (a, b) => a.gen !== b.gen ? a.gen > b.gen : a.zeit > b.zeit;
  let S = leerS(1), W = null, bild = 'titel', halt = false, wahlK = null, werteC = werte(S.lv), wartend = null;
  const seeAuf = i => !SEEN[i].fl || werteC.fl[SEEN[i].fl];

  // --- Speichern: drei Plätze im Browser, und wenn möglich zusätzlich im Konto. Platz 1 heißt wie früher, damit alte Stände bleiben.
  const PLAETZE = [1, 2, 3], NAME = n => n === 1 ? 'kleines-boot' : `kleines-boot-${n}`, MERK = 'kleines-boot-platz', NOTIZ = {}, WOLKE = {}, wolkeT = {}; let platz = 1;
  function lokal(n = platz) { let t = null; try { t = localStorage.getItem(NAME(n)); } catch { } try { return JSON.parse(t || NOTIZ[n] || 'null'); } catch { return null; } }
  function ablage(n, s) { NOTIZ[n] = JSON.stringify(s); try { localStorage.setItem(NAME(n), NOTIZ[n]); } catch { } }
  function merke(n) { platz = n; try { localStorage.setItem(MERK, n); } catch { } }
  function sichern(sofort) { const n = platz, s = S; ablage(n, s); if (!WOLKE[n]) return; clearTimeout(wolkeT[n]); wolkeT[n] = setTimeout(async () => { try { await WOLKE[n].set(JSON.parse(JSON.stringify(n === platz ? S : s))); } catch { } }, sofort ? 0 : 1500); }
  function uebernimm(d) { S = ganz(d); wendeAn(); inselLaden(); neuRechnen(); Plan.start(S, waehle); vorrat(); if (bild === 'titel') { W = losfahren(titelSee()); titelText(); } if (bild === 'karte') { waehle(null); } }
  async function konto() {
    try {
      if (!window.claude || !claude.use) return; const [db, u] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !u) return; const id = await u.id(); if (!id) return;
      await Promise.all(PLAETZE.map(async n => { try {
        const doc = db.doc(`data/users/${id}/stand${n > 1 ? n : ''}`), sn = await doc.get(), d = sn.exists ? sn.data() : null; if (!sn.exists && sn.metadata && sn.metadata.fromCache) return; WOLKE[n] = doc;
        if (n === platz) { if (gueltig(d) && neuer(d, S)) { if (bild === 'fahrt') wartend = ganz(d); else uebernimm(d); } else if (S.fahrten) sichern(); return; }
        const l = lokal(n); if (gueltig(d) && (!gueltig(l) || neuer(d, l))) ablage(n, d); else if (gueltig(l) && (gueltig(d) ? neuer(l, d) : l.fahrten)) await doc.set(l);
      } catch { } })); if (bild === 'titel') platzBild();
    } catch { }
  }
  const neuRechnen = () => { werteC = werte(S.lv, { briefe: S.briefe.length, bau: S.bau, crew: S.crew, arten: Object.keys(S.album).length, seiten: seiten(S.album), flut: S.flut, medal: medSumme(S.med), pracht: pracht(S.rek), kurios: S.kurios, wesen: S.wesen }); };
  const titelSee = () => S.see && S.see !== 6 && seeAuf(S.see) ? S.see : 0;
  function losfahren(see, ritt) { // Eine neue Fahrt mit allem, was Dorf, Mannschaft und Jahreszeit mitgeben
    if (ritt === 'tag') { const am = datumHeute(), r = tagesritt(am), w = neueFahrt(leihboot(), r.was === 'scholle' ? 2 : r.saat % 5, saatRnd(r.saat), { ritt: r }); w.teile = S.teile; w.bau = {}; w.crew = []; w.tagAm = am; return w; }
    while (werteC.zettel && S.auftr.length < werteC.zettel) S.auftr.push(neuerAuftrag(werteC, S.schnitt, S.auftr.map(a => a.t)));
    const w = neueFahrt(werteC, see, Math.random, { saison: S.saison, auftr: S.auftr, album: S.album, doppelt: S.strand, ritt, rekorde: S.rek, wesen: S.wesen, eigen: !ritt && !!S.insel, weit: { x: S.weit.x, y: S.weit.y, da: S.weit.da ? S.weit.da.split(' ') : [] } }); w.eigen = INSEL; w.eigenNr = inselNr; w.teile = S.teile; w.bau = werteC.fl.bau ? S.bau : {}; w.crew = werteC.fl.crew ? S.crew : []; return w;
  }

  // --- Ton: alles direkt im Browser erzeugt
  let ac = null, laut = null, gKlang = null, gMusik = null, meer = null, letzter = 0, melT = 0, melI = 0; const SK = [0, 2, 4, 7, 9];
  function tonAn() {
    if (!S.ton) return; if (ac) { ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)(); laut = ac.createGain(); laut.gain.value = .5; laut.connect(ac.destination); gKlang = ac.createGain(); gMusik = ac.createGain(); gKlang.connect(laut); gMusik.connect(laut); pegel();
      const n = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = n.getChannelData(0); let a = 0; for (let i = 0; i < d.length; i++) { a = a * .985 + (Math.random() * 2 - 1) * .015; d[i] = a * 7 * Math.min(1, i / 9000, (d.length - i) / 9000); }
      const q = ac.createBufferSource(); q.buffer = n; q.loop = true; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 620; meer = ac.createGain(); meer.gain.value = .16; const o = ac.createOscillator(), og = ac.createGain(); o.frequency.value = .11; og.gain.value = .07; o.connect(og); og.connect(meer.gain); o.start(); q.connect(f); f.connect(meer); meer.connect(gKlang); q.start(); Musik.auf(ac, gMusik);
    } catch { ac = null; }
  }
  const pegel = () => { if (!ac) return; const p = x => (x / 70) ** 1.6; gKlang.gain.value = p(S.opt.klang); gMusik.gain.value = p(S.opt.musik); };
  function zupf(h, v = .12, d = .5, art = 'triangle', sp = 0, wo = gKlang) { if (!ac || !S.ton || ac.state !== 'running') return; const t = ac.currentTime + sp, o = ac.createOscillator(), g = ac.createGain(); o.type = art; o.frequency.value = 220 * 2 ** (h / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g); g.connect(wo); o.start(t); o.stop(t + d + .05); }
  const stufe = i => SK[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);
  function klang(e) {
    const jetzt = performance.now();
    if (e.t === 'fund') { if (jetzt - letzter < 45) return; letzter = jetzt; const b = { w: 5, f: 3, p: 8, a: 6, s: 10, l: 11, d: 7 }[e.res]; zupf(stufe(b + (W.kette % 10)), e.art === 'moewe' ? .04 : e.res === 'd' ? .08 : .11, .45); if (e.gl) { zupf(stufe(b + 9), .09, .7, 'sine', .07); zupf(stufe(b + 11), .08, .8, 'sine', .14); } }
    else if (e.t === 'treffer') { zupf(stufe(6 + e.n * 2), .15, .6); if (e.q === 1) zupf(stufe(10 + e.n * 2), .09, .7, 'sine', .06); } else if (e.t === 'daneben') zupf(-9, .1, .22, 'triangle'); else if (e.t === 'biss') { zupf(stufe(3), .13, .25); zupf(stufe(6), .13, .3, 'triangle', .1); }
    else if (e.t === 'tor') zupf(stufe(5 + W.rittN % 8), .13, .5); else if (e.t === 'ping') { zupf(26, .1, 1.1, 'sine'); zupf(26, .04, 1.4, 'sine', .35); } else if (e.t === 'echo') zupf(31, .06, .7, 'sine', .1); else if (e.t === 'lampe') { zupf(stufe(8), .09, .8, 'sine'); zupf(stufe(10), .08, 1, 'sine', .1); } else if (e.t === 'strom') [0, 3, 5].forEach((h, i) => zupf(stufe(h), .1, .5, 'triangle', i * .06));
    else if (e.t === 'angel' || e.t === 'herz' || e.t === 'medaille' || e.t === 'edda') [5, 7, 9, 10, 12].forEach((h, i) => zupf(stufe(h), .1, .9, 'triangle', i * .08)); else if (e.t === 'wesen' || e.t === 'handel') { zupf(-5, .13, 1.4, 'sine'); zupf(2, .11, 1.6, 'sine', .35); } else if (e.t === 'greif' || e.t === 'lift') [2, 5, 9].forEach((h, i) => zupf(stufe(h), .09, .6, 'sine', i * .07));
    else if (e.t === 'boe') { zupf(0, .1, .35, 'sine'); zupf(7, .08, .4, 'sine', .05); }
    else if (['auftrag', 'schatz', 'bild', 'art', 'tee', 'fest'].includes(e.t)) [7, 9, 12, 14].forEach((h, i) => zupf(stufe(h), .09, .9, 'triangle', i * .09));
    else if (e.t === 'tauch') [9, 7, 4, 2].forEach((h, i) => zupf(stufe(h) - 12, .12, .9, 'sine', i * .09)); else if (e.t === 'oben') [2, 4, 7, 9].forEach((h, i) => zupf(stufe(h), .1, .7, 'sine', i * .07));
    else if (e.t === 'blubb') zupf(19, .07, .2, 'sine'); else if (e.t === 'autsch') zupf(-10, .1, .3, 'sawtooth'); else if (e.t === 'knack') { zupf(24, .06, .12, 'square'); zupf(17, .06, .2, 'triangle', .04); }
    else if (e.t === 'entdeckt' || e.t === 'morgen' || e.t === 'gabe' || e.t === 'farben' || e.t === 'route' || e.t === 'brief') [5, 7, 9, 12].forEach((h, i) => zupf(stufe(h), .1, .8, 'triangle', i * .08));
    else if (e.t === 'fontaene') [0, 3, 5, 8, 10].forEach((h, i) => zupf(stufe(h) - 12, .13, 1.2, 'sine', i * .1));
    else if (e.t === 'wal') { zupf(-12, .16, 1.8, 'sine'); zupf(-7, .13, 2, 'sine', .5); }
    else if (e.t === 'ende') [9, 7, 5].forEach((h, i) => zupf(stufe(h) - 12, .16, 1.8, 'sine', i * .28));
    else if (e.t === 'nacht' || e.t === 'gold') [5, 9].forEach((h, i) => zupf(stufe(h), .08, 1.4, 'sine', i * .2));
  }
  function melodie(dt) { melT -= dt; if (melT > 0) return; melT = .42 + Math.random() * .9; if (Math.random() < .35) return; melI = klem(melI + Math.round(Math.random() * 4 - 2), -3, 6); zupf(stufe(melI), .035, 1.7, 'sine', 0, gMusik); if (Math.random() < .2) zupf(stufe(melI - 5), .035, 2.4, 'sine', 0, gMusik); }

  // Wer spielt gerade mit? Unter Wasser klingt alles gedämpft, dafür brummt Opa Brumm.
  function kapelle(dt) {
    const L = new Set(); for (const q of KAPELLE) if (werteC.fl[q.fl] && !S.still.includes(q.id)) L.add(q.id); const unten = bild === 'fahrt' && W && (W.tief || W.tauch); if (unten && L.size && freund(S.wesen, 'brumm')) L.add('brumm');
    Musik.takt(L, bild === 'fahrt' ? .62 : bild === 'aqua' ? .8 : 1, !!unten); if (!L.size) melodie(dt);
  }

  // --- Bilder wechseln
  function zeig(b) { bild = b; document.body.dataset.bild = b; if (b === 'karte') Plan.groesse(); }
  const tafel = (id, an) => $(id).classList.toggle('an', an);
  const finger = matchMedia('(pointer: coarse)').matches;
  function platzBild() {
    $('plaetze').innerHTML = PLAETZE.map(n => { const d = n === platz ? S : lokal(n), da = gueltig(d) && d.fahrten; return `<button data-platz="${n}" aria-pressed="${n === platz}"${da ? '' : ' class="leer"'}><canvas aria-hidden="true"></canvas><b>Stand ${n}</b><span>${da ? d.fahrten === 1 ? '1 Fahrt' : zahl(d.fahrten) + ' Fahrten' : 'Leer'}</span></button>`; }).join('');
    PLAETZE.forEach((n, i) => { const d = n === platz ? S : lokal(n); if (gueltig(d) && d.fahrten) Neu.bildnis($('plaetze').children[i].firstChild, 'boot', '', Object.assign(TEILE0(), d.teile)); });
  }
  function platzWahl(n) { // Wechselt nur auf dem Titel, dort läuft keine Fahrt
    if (n === platz || bild !== 'titel') return; if (S.fahrten) sichern(true); const { ton, opt } = S, d = lokal(n); merke(n); wartend = null; flutFrage = false; FILTER.clear(); $('suchfeld').value = '';
    uebernimm(gueltig(d) ? d : { ...leerS(1), ton, opt: { ...opt } }); if (S.ton) tonAn(); else if (ac) ac.suspend(); zupf(stufe(4 + n * 2), .1, .5);
  }
  function zumTitel() { tafel('buch', false); tafel('abend', false); W = losfahren(titelSee()); zeig('titel'); titelText(); }
  function titelText() { platzBild(); $('titel').classList.toggle('alt', !!S.fahrten); $('los').textContent = S.fahrten ? 'Weiter' : 'Ablegen'; $('steuer').textContent = finger ? 'Unten liegt dein Joystick. Zieh ihn dorthin, wo du hinwillst.' : 'Steuere mit dem Joystick unten, mit WASD oder mit den Pfeiltasten.'; }

  // --- Ausfahrt
  const HIN = [], T0 = { gold: 'Die Goldene Stunde beginnt!', nacht: 'Die Nacht bricht an. Sammle die Sterne.', regen: 'Ein Schauer zieht durch. Die Fische beißen!', bogen: 'Ein Regenbogen steht auf dem Wasser. Fahr hindurch!', wal: 'Ein Wal ist in der Nähe. Begleite ihn!', post: 'Irgendwo treibt eine Flaschenpost.', route: 'Alle Inseln besucht: 10 Sekunden alles doppelt!', tee: '', fest: 'Alle Zettel erledigt! Das Dorf feiert, alles zählt doppelt.', zug: 'Wildgänse! Fahr unter ihnen mit.', auftauchen: '', handel: '<b>Kapitänin Zimt</b> kreuzt auf. Leg längsseits an!', wesen: 'Etwas Großes ist in der Nähe. <b>Fahr langsam heran.</b>', scheu: 'Zu schnell, es ist abgetaucht. Es kommt gleich wieder.', druck: 'Tiefer geht es erst mit dickerer Hülle.' };
  const EINMAL = new Set();
  let hinT = 0;
  const hin = t => { if (t) HIN.push(t); };
  function ablegen(ritt) {
    if (typeof ritt !== 'string') ritt = null; tonAn(); neuRechnen(); if (!seeAuf(S.see)) S.see = 0; W = losfahren(S.see, ritt); Bild.leer(); for (const t of ['abend', 'brief', 'buch', 'halt', 'ende', 'laden', 'suche']) tafel(t, false); stockLos(); halt = false; HIN.length = 0; hinT = 0; $('hinweis').className = '';
    if (!S.fahrten) hin(finger ? 'Zieh unten am <b>Joystick</b> und sammle Treibgut ein.' : 'Steuere mit <b>Joystick</b>, WASD oder Pfeiltasten und sammle Treibgut ein.'); else if (neuSteuer) { neuSteuer = false; hin(finger ? 'Neu: Du steuerst jetzt mit dem <b>Joystick</b> hier unten.' : 'Neu: Du steuerst jetzt mit dem <b>Joystick</b> unten, mit WASD oder mit den Pfeiltasten.'); }
    let k = 0; for (const n of KARTE) if (n.fl && S.lv[n.id] && !S.neu.includes(n.fl)) { if (k++ < 2) hin(`<b>${n.name}:</b> ${NEU[n.fl]}`); S.neu.push(n.fl); }
    if (W.ritt) hin(`<b>${W.ritt.name}:</b> ${W.ritt.text}`); if (W.weit) hin(S.weit.rekord ? `Es geht weiter, ${meilen(Math.hypot(S.weit.x, S.weit.y))} vom Heimathafen entfernt.` : 'Hier gibt es keinen Feierabend. Über die <b>Pause</b> oben rechts segelst du nach Hause.'); if (W.tief && S.edda < 1 && W.s.huelle > GRUND - 100) hin('Dort unten brennt Licht. Besuch Edda ganz am Grund!');
    if (S.strand && !(W.ritt && W.ritt.id === 'tag')) hin('Nach der Flut ist der Strand voller Schätze: <b>Heute zählt alles doppelt.</b>');
    zeig('fahrt'); Bild.zeichne(W, 0, { sofort: 1 }); taste.boe = taste.tipp = false; EINMAL.clear(); { const tf = !!W.tief; document.body.classList.toggle('tief', tf); $('boe').hidden = !(tf ? werteC.fl.sonar : werteC.fl.boe); $('boe').setAttribute('aria-label', tf ? 'Sonar' : 'Böe'); $('boe').querySelector('path').setAttribute('d', tf ? ICON.sonar : 'M3 9h11a3 3 0 1 0-3-3 M3 13h15a3 3 0 1 1-3 3 M3 17h7'); $('boen').hidden = tf; $('luftn').textContent = tf ? 'Strom' : 'Luft'; } hud();
  }
  // Trägt eine Fahrt in einen Spielstand ein. Auch für den Fall, dass die Seite mitten in der Fahrt neu lädt.
  function verbuche(S, W, zwischen) {
    if (W.ritt && W.ritt.id === 'tag') { tagBuchen(S, W); return; } const X = W.weit;
    for (const r of RES) { const n = Math.floor(W.haul[r]); S.res[r] += n; S.ges[r] += n; if (n > 0 && !X) S.eink[r] = S.eink[r] ? S.eink[r] * .6 + n * .4 : n; } if (!zwischen) S.fahrten++; S.zeit += X ? X.zeit - X.gebucht + (zwischen ? 0 : W.t) : W.t; S.rekord = Math.max(S.rekord, W.ketteMax); S.tauchN += W.getaucht - (X ? X.tG : 0) + (W.tief ? 1 : 0); S.faenge += W.faenge - (X ? X.fG : 0); if (W.edda) S.edda++;
    for (const i in W.arten) S.album[i] = (S.album[i] || 0) + W.arten[i]; for (const i in W.rek) S.rek[i] = Math.max(S.rek[i] || 0, W.rek[i]);
    if (W.herz) { const w = WESEN.find(q => q.see === W.seeNr); S.wesen[w.id] = Math.min(HERZEN, (S.wesen[w.id] || 0) + W.herz); }
    if (W.ritt) { const id = W.ritt.id; S.best[id] = Math.max(S.best[id] || 0, W.rittN); S.med[id] = Math.max(S.med[id] || 0, W.medal); }
    if (X) { const w = S.weit; w.x = Math.round(W.b.x); w.y = Math.round(W.b.y); w.rekord = Math.max(w.rekord, Math.round(X.weiteste)); w.da = [...X.da].slice(-4000).join(' '); w.zahl += X.neu.length; w.arten = [...new Set([...w.arten, ...X.neu.map(i => i.fern)])]; w.letzte = [...X.neu.map(i => ({ n: i.name, a: i.fern, d: Math.round(Math.hypot(i.x, i.y)) })).reverse(), ...w.letzte].slice(0, 12); }
  }
  // Im weiten Meer holt jeden Morgen ein Kahn die Ladung ab. So geht auf langen Fahrten nichts verloren.
  function abholen() { const X = W.weit; verbuche(S, W, true); for (const r of RES) W.haul[r] -= Math.floor(W.haul[r]); W.arten = {}; X.neu = []; X.gebucht = X.zeit; X.tG = W.getaucht; X.fG = W.faenge; sichern(); }
  function tagBuchen(S, W) { // Bei der Fahrt des Tages zählt nur das Ergebnis, die Ladung gehört dem Leihboot
    const f = S.tagf, r = W.ritt; if (f.am !== W.tagAm) { f.am = W.tagAm; f.n = f.m = f.v = 0; f.tage++; } f.v++; S.zeit += W.t; if (W.medal > 2 && f.m < 3) f.gold++; if (werteC.fl.auftrag) S.taler += 2 * Math.max(0, W.medal - f.m); f.n = Math.max(f.n, W.rittN); f.m = Math.max(f.m, W.medal);
    f.best[r.paar] = Math.max(f.best[r.paar] || 0, W.rittN); f.letzte = [{ am: f.am, name: r.name, n: f.n, eh: r.eh, m: f.m }, ...f.letzte.filter(q => q.am !== f.am)].slice(0, 14);
  }
  const freiTeil = (a, q) => { if (!q.frei) return true; const [k, n] = q.frei; return ({ freund: 0,  fahrten: S.fahrten, arten: Object.keys(S.album).length, taler: S.gekauft.includes(a + ':' + q.id) ? n : 0, freunde: WESEN.filter(w => freund(S.wesen, w.id)).length, gold: Object.values(S.med).filter(x => x > 2).length, medaillen: medSumme(S.med), bau: Object.values(S.bau).reduce((x, y) => x + y, 0), briefe: S.briefe.length, ende: S.lv.tassen ? 3 : S.lv.morgen ? 2 : S.lv.leucht ? 1 : 0, kurios: S.kurios.length }[k] ?? (freund(S.wesen, n) ? 1e9 : -1)) >= (k === 'freund' ? 0 : n); };
  const meilen = d => (d / MEILE).toLocaleString('de-DE', { maximumFractionDigits: d < 99500 ? 1 : 0 }) + ' Seemeilen';
  const inselFrei = id => { const f = (Insel.WEG[id] ? Insel.WEG[id][2] : Insel.D[id][5]) || null; return { frei: f, da: freiTeil('insel', { id, frei: f }) }; };
  const inselTeile = () => S.fahrten < 5 ? [] : [...Object.keys(Insel.D), ...Object.keys(Insel.WEG)].filter(id => { const q = inselFrei(id); return q.frei && q.frei[0] !== 'taler' && q.da; }).map(id => (Insel.D[id] || Insel.WEG[id])[0]);
  const freieTeile = () => Object.entries(TEILE).flatMap(([a, T]) => T.L.filter(q => q.frei && freiTeil(a, q)).map(q => `${T.titel}: ${q.name}`));
  const medSvg = m => `<svg class="med m${m}" viewBox="0 0 32 40" role="img" aria-label="${m ? MEDN[m - 1] : 'Noch keine Medaille'}"><path d="M8 0h7l4 12h-6zM24 0h-7l-4 12h6z" class="band"/><circle cx="16" cy="25" r="13"/><circle cx="16" cy="25" r="9" class="innen"/></svg>`;
  const naechste = (r, m) => m < 3 ? `Für ${MEDN[m]} brauchst du ${r.ziel[m]}.` : 'Mehr als Gold gibt es nicht.';
  function tagEnde() {
    const f = S.tagf, r = W.ritt, alt = f.best[r.paar] || 0, heute = f.am === W.tagAm ? f.m : 0, tl = S.taler; verbuche(S, W); neuRechnen(); sichern(true); vorrat(); $('abendt').textContent = r.name;
    $('abendz').innerHTML = `${medSvg(W.medal)}<b>${zahl(W.rittN)} ${r.eh}</b>${W.rittN > alt && alt ? ', dein neuer Rekord bei dieser Aufgabe' : ''}<br>${W.medal > heute ? `<b>${MEDN[W.medal - 1]} gewonnen!</b> ` : ''}${naechste(r, W.medal)}`;
    $('beute').innerHTML = $('neuearten').innerHTML = ''; $('abendb').innerHTML = `${S.taler > tl ? `Preisgeld: <b>+${S.taler - tl} Taler</b>. ` : ''}Dein Bestes heute: ${zahl(f.n)} ${r.eh}. Morgen gibt es eine neue Aufgabe.`; $('nochmal').textContent = 'Noch ein Versuch'; $('nochmal').onclick = () => ablegen('tag'); abendAuf();
  }
  const abendAuf = () => { tafel('abend', true); $('abend').scrollTop = 0; $('zurkarte').focus({ preventScroll: true }); };
  function ankommen() {
    if (wartend && neuer(wartend, S)) { S = wartend; neuRechnen(); } wartend = null; // Spielstand aus dem Konto kam erst unterwegs an
    if (W.ritt && W.ritt.id === 'tag') { tagEnde(); return; } const X = W.weit, wRek = S.weit.rekord, vorI = inselTeile();
    const L = RES.filter(r => W.haul[r] >= 1), vorher = freieTeile(), vorMed = W.ritt ? S.med[W.ritt.id] || 0 : 0, vorBest = W.ritt ? S.best[W.ritt.id] || 0 : 0; verbuche(S, W); S.strand = false;
    if (!W.ritt && !X) for (const k in { ...S.schnitt, ...W.zahl }) S.schnitt[k] = k in S.schnitt ? S.schnitt[k] * (W.tief && !W.zahl[k] ? .95 : .65) + (W.zahl[k] || 0) * .35 : W.zahl[k];
    let taler = 0; for (const a of W.auftr) if (a.ok) { taler += a.taler + W.s.taler; S.aufN++; } S.taler += taler + W.s.aquaT; S.auftr = W.auftr.filter(a => !a.ok).map(a => ({ t: a.t, z: a.z, taler: a.taler }));
    let neueZeit = ''; if (werteC.fl.jahr && !X && ++S.saisonN >= 3) { S.saisonN = 0; if (!werteC.fl.kalender) { S.saison = (S.saison + 1) % 4; neueZeit = SAISON[S.saison]; } }
    let brief = null; if (W.brief) { const V = [0, 1, 2, 3, 4, 5].map(i => W.seeNr * 6 + i).filter(i => i < BRIEFE.length && !S.briefe.includes(i)); if (V.length) { brief = V[0]; S.briefe.push(brief); } }
    const neueTeile = freieTeile().filter(q => !vorher.includes(q)), neuI = inselTeile().filter(q => !vorI.includes(q)); neuRechnen(); sichern(true); $('abendt').textContent = X ? 'Wieder zu Hause' : W.ritt ? W.ritt.name : W.tief ? 'Wieder oben' : W.nacht ? 'Gute Nacht' : 'Feierabend';
    $('abendz').innerHTML = X ? `<b>${meilen(X.weiteste)}</b> weit draußen${X.weiteste > wRek && wRek ? ', so weit wie noch nie' : ''}.<br>${X.da.size - X.da0 ? `${X.da.size - X.da0 === 1 ? 'Eine neue Insel' : zahl(X.da.size - X.da0) + ' neue Inseln'} entdeckt.` : 'Diesmal ohne neue Insel.'} Beim nächsten Mal geht es genau hier weiter.` : W.ritt ? `${medSvg(W.medal)}<b>${zahl(W.rittN)} ${W.ritt.eh}</b>${W.rittN > vorBest && vorBest ? ', dein neuer Bestwert' : ''}<br>${W.medal > vorMed ? `<b>${MEDN[W.medal - 1]} gewonnen!</b>` : ''} ${naechste(W.ritt, W.medal)}` : L.length ? `${zahl(W.stueck)} Funde an Bord.` : 'Heute blieb der Kahn leer. Das Meer nimmt es dir nicht übel.';
    $('beute').innerHTML = L.map(r => `<li>${ding(r)}<span>${RESN[r]}</span><span>+${zahl(Math.floor(W.haul[r]))}</span></li>`).join(''); $('beute').classList.toggle('viel', L.length > 5);
    const Z = []; if (W.herz) { const w = WESEN.find(q => q.see === W.seeNr), n = S.wesen[w.id]; Z.push(`<i>${w.z[n - 1]}</i>`); if (n >= HERZEN) Z.push(`<b>${w.name}</b> und du seid jetzt Freunde. ${w.hilfe}`); }
    if (W.aufOk) Z.push(`${W.aufOk === 1 ? 'Ein Auftrag' : W.aufOk + ' Aufträge'} erledigt: <b>+${taler} Taler</b> und +${Math.round(W.aufOk * W.s.aufL * 100)} % Ladung.`); if (W.s.aquaT) Z.push(`Eintritt ins Aquarium: <b>+${W.s.aquaT} Taler</b>.`); if (W.glocke) Z.push(`${W.tief ? 'Direkt am Hafen aufgetaucht' : 'Pünktlich zur Hafenglocke'}: +${Math.round(W.glocke * 100)} % auf die ganze Ladung.`); else if (werteC.fl.glocke && !W.ritt && S.fahrten % 4 === 0) Z.push('Tipp: Am Heimathafen zu enden, bringt einen Zuschlag.'); if (neueZeit) Z.push(`Morgen beginnt der <b>${neueZeit}</b>.`); if (neueTeile.length) Z.push(`Neu für dein Boot: <b>${neueTeile.join(', ')}</b>.`); if (S.fahrten === 5) Z.push('Vor der Heimatbucht ist eine leere Insel aufgetaucht. <b>Sie gehört dir.</b> Du findest sie auf der Seekarte.'); else if (neuI.length) Z.push(`Neu für deine Insel: <b>${neuI.join(', ')}</b>.`);
    $('abendb').innerHTML = Z.join('<br>'); $('neuearten').innerHTML = W.neueArten.slice(0, 6).map(i => `<li>${Zusatz.artSvg(ARTEN[i], true)}<span>${ARTEN[i].name}</span></li>`).join(''); const nochmal = W.ritt ? W.ritt.id : null; $('nochmal').textContent = nochmal ? 'Noch ein Versuch' : 'Gleich wieder raus'; $('nochmal').onclick = () => ablegen(nochmal);
    const auf = abendAuf;
    if (brief != null) { $('brieft').textContent = W.tief ? 'Ein Einmachglas' : 'Eine Flaschenpost'; $('brieftext').textContent = `„${BRIEFE[brief]}“`; $('briefzu').onclick = () => { tafel('brief', false); auf(); }; tafel('brief', true); } else auf();
  }

  // --- Kapitänin Zimt: tauscht Vorräte und verkauft Einzelstücke
  let laden = null;
  function ladenAuf() {
    if (bild !== 'fahrt' || W.fertig || halt) return;
    const da = RES.filter(r => S.ges[r] > 0 && S.eink[r]), reich = r => S.res[r] / S.eink[r], L = [...da].sort((a, b) => reich(b) - reich(a)), T = []; for (const [i, k] of [[0, 1], [1, 1], [0, 2]]) { const von = L[i], zu = L[L.length - k]; if (!von || !zu || i >= L.length - k || reich(von) < .3) continue; const gib = Math.floor(Math.min(S.res[von], 2 * S.eink[von])), nimm = Math.floor(gib / S.eink[von] * S.eink[zu] * W.s.kurs); if (gib > 0 && nimm > 0) T.push({ von, zu, gib, nimm }); }
    const K = KURIOS.filter(q => !S.kurios.includes(q.id)).sort(() => Math.random() - .5).slice(0, 2).map(q => ({ q, p: Math.ceil(q.preis * W.s.rabatt) })); laden = { T, K }; halt = true; stockLos(); ladenBild(); tafel('laden', true); $('ladenzu').focus({ preventScroll: true });
  }
  function ladenBild() {
    const { T, K } = laden; $('ladenwas').innerHTML = `<p class="kasse"><span class="ding taler">${svg('taler')}</span><b>${zahl(S.taler)} Taler</b></p>` + (K.length ? `<h3>Einzelstücke</h3><ul class="haeuser">${K.map(({ q, p }, i) => { const da = S.kurios.includes(q.id); return `<li><span class="ding">${svg(q.icon)}</span><div><b>${q.name}</b><p>${q.text}</p><p class="ort">${q.eff.map(([k, v]) => plus(k, v)).join(', ')}</p></div>${da ? '<span class="ort">Gehört dir</span>' : `<button data-stueck="${i}" ${p > S.taler ? 'disabled' : ''}>${p} Taler</button>`}</li>`; }).join('')}</ul>` : '<p class="ort">Alle Einzelstücke stehen schon bei dir im Regal.</p>')
      + (T.length ? `<h3>Tauschen</h3><ul class="haeuser tausch">${T.map((a, i) => `<li><div><span class="preis">${ding(a.von)}${zahl(a.gib)}</span><span class="fuer">gegen</span><span class="preis">${ding(a.zu)}${zahl(a.nimm)}</span></div>${a.ok ? '<span class="ort">Getauscht</span>' : `<button data-tau="${i}" ${S.res[a.von] < a.gib ? 'disabled' : ''}>Tauschen</button>`}</li>`).join('')}</ul>` : '');
  }
  $('ladenwas').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.stueck) { const { q, p } = laden.K[+b.dataset.stueck]; if (p > S.taler || S.kurios.includes(q.id)) return; S.taler -= p; S.kurios.push(q.id); } else { const a = laden.T[+b.dataset.tau]; if (a.ok || S.res[a.von] < a.gib) return; S.res[a.von] -= a.gib; S.res[a.zu] += a.nimm; a.ok = 1; } [5, 9, 12].forEach((h, i) => zupf(stufe(h), .12, .6, 'triangle', i * .08)); neuRechnen(); sichern(); ladenBild(); };
  const ladenZu = () => { tafel('laden', false); laden = null; halt = false; T.clear(); stockLos(); }; $('ladenzu').onclick = ladenZu;
  let hudT = 0;
  function hud() {
    const L = RES.filter(r => r === 'w' || W.haul[r] >= 1); $('ladung').innerHTML = W.ritt && W.ritt.id === 'tag' ? '' : L.map(r => `<li>${ding(r)}${zahl(Math.floor(W.haul[r]))}</li>`).join('');
    const s = W.s, n = W.t > W.tag, q = n ? (W.t - W.tag) / s.nacht : W.t / W.tag, t = klem(q, 0, 1), x = (1 - t) ** 2 * 12 + 2 * t * (1 - t) * 100 + t * t * 188, y = (1 - t) ** 2 * 50 + 2 * t * (1 - t) * -22 + t * t * 50;
    $('gestirn').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); $('gestirn').firstChild.setAttribute('fill', n ? '#e4e8ff' : t > .72 ? '#ff9a4d' : '#ffd95a'); $('bahnweg').setAttribute('stroke-dasharray', `${(t * 100).toFixed(1)} 200`);
    const M = []; if (W.kette > 2) M.push(`<span class="k">Rhythmus ${W.kette} (+${Math.min(W.kette, s.kMax)} %)</span>`); if (W.gold) M.push(`<span>Goldene Stunde ×${zahl(s.goldM)}</span>`); if (W.bogenT > 0) M.push(`<span>Regenbogen ×${zahl(s.bogM)}</span>`); if (W.routeT > 0) M.push('<span>Handelsroute ×2</span>'); if (W.teeT > 0) M.push(`<span>Teepause ×${zahl(s.teeM)}</span>`); if (W.festT > 0) M.push(W.tief ? '<span>Festbeleuchtung ×2</span>' : '<span>Dorffest ×2</span>'); if (W.launeT > 0) M.push(W.tief ? '<span>Quallenlift</span>' : W.saison === 1 ? '<span>Sommerlaune</span>' : '<span>Rückenwind</span>'); if (W.imNebel) M.push(`<span>Nebelbank ×${zahl(s.nebelM)}</span>`); if (W.doppelt) M.push('<span>Strandgut ×2</span>'); if (W.ritt) { const n = W.ritt.ziel[Math.min(2, W.medal)]; M.unshift(`<span class="ritt">${medSvg(W.medal)}${zahl(W.rittN)}${W.medal < 3 ? ` / ${n}` : ''} ${W.ritt.eh}</span>`); } if (W.weit) M.unshift(`<span class="tiefe">${meilen(W.weit.d)}</span>`); if (W.tief) M.unshift(`<span class="tiefe">${Math.max(0, Math.round(W.b.y / 10))} m</span>`); if (W.lk > 1) M.push(`<span class="k">Lichterkette ${W.lk}</span>`);
    const D = W.tauch; $('luft').hidden = !D && !W.tief; if (D) $('luftb').style.width = klem(D.luft / D.max * 100, 0, 100) + '%'; else if (W.tief) $('luftb').style.width = klem((W.tag - W.t) / s.akku * 100, 0, 100) + '%';
    $('zettelh').innerHTML = W.auftr.map(a => `<li class="${a.ok ? 'ok' : ''}">${AUFKURZ[a.t]}${a.z > 1 ? ` <b>${Math.floor(a.n)}/${a.z}</b>` : ''}${a.ok ? ' <b>✓</b>' : ''}</li>`).join('');
    $('schwung').innerHTML = M.join('');
    if (W.tief) $('boe').classList.toggle('leer', W.tief.pingC > 0); else if (s.fl.boe) { $('boen').textContent = W.boeN; $('boe').classList.toggle('leer', !W.boeN); }
  }

  // --- Eingabe
  const see = $('see'), taste = { x: 0, y: 0, boe: false, tipp: false }, T = new Set();
  // Der Joystick liegt starr unten in der Mitte. Nur der Knauf bewegt sich.
  const stock = { x: 0, y: 0, id: null, cx: 0, cy: 0 }, WEGR = 44, ringE = $('ring'), knauf = $('knauf'); let probe = null;
  const knaufBild = (x, y) => { knauf.style.transform = x || y ? `translate(${(x * WEGR).toFixed(1)}px,${(y * WEGR).toFixed(1)}px)` : ''; };
  function stockLos() { stock.id = null; stock.x = stock.y = 0; knaufBild(0, 0); $('stock').classList.remove('an'); }
  function stockZieh(px, py) { const dx = px - stock.cx, dy = py - stock.cy, d = Math.hypot(dx, dy) || 1, m = klem((d / WEGR - .14) / .8, 0, 1), k = Math.min(1, d / WEGR); stock.x = dx / d * m; stock.y = dy / d * m; knaufBild(dx / d * k, dy / d * k); }
  ringE.addEventListener('pointerdown', e => {
    if (e.button > 0) return; e.preventDefault(); if (bild === 'fahrt') { tonAn(); taste.tipp = true; } if (stock.id !== null || halt) return; stock.id = e.pointerId; try { ringE.setPointerCapture(e.pointerId); } catch { }
    const r = ringE.getBoundingClientRect(); stock.cx = r.left + r.width / 2; stock.cy = r.top + r.height / 2; $('stock').classList.add('an'); stockZieh(e.clientX, e.clientY);
  });
  ringE.addEventListener('pointermove', e => { if (e.pointerId === stock.id) stockZieh(e.clientX, e.clientY); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) ringE.addEventListener(t, e => { if (e.pointerId === stock.id) stockLos(); });
  see.addEventListener('pointerdown', e => { if (bild === 'aqua') aquaTipp(e); else if (bild === 'insel') { see.setPointerCapture(e.pointerId); Insel.ab(e.pointerId, e.clientX, e.clientY); } else if (bild === 'fahrt') { tonAn(); taste.tipp = true; } });
  see.addEventListener('pointermove', e => { if (bild === 'insel') Insel.zieh(e.pointerId, e.clientX, e.clientY); });
  for (const t of ['pointerup', 'pointercancel']) see.addEventListener(t, e => { if (bild === 'insel') Insel.hoch(e.pointerId); });
  see.addEventListener('wheel', e => { if (bild === 'insel') { e.preventDefault(); Insel.zoom(Math.exp(-klem(e.deltaY, -120, 120) * .0022), e.clientX, e.clientY); } }, { passive: false });
  $('boe').addEventListener('pointerdown', e => { e.preventDefault(); taste.boe = taste.tipp = true; });
  const RICHT = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
  const offeneTafel = () => document.querySelector('.tafel.an');
  addEventListener('keydown', e => {
    if (e.code === 'Escape') { const t = offeneTafel(); if (laden) ladenZu(); else if (t && t.id === 'buch') buchZu(); else if (t && t.id === 'suche') tafel('suche', false); else if (bild === 'aqua') zurKarte(); else if (bild === 'insel') inselZu(); else if (bild === 'fahrt' && !W.fertig) pause(!halt); return; }
    if (offeneTafel() || e.target.closest && e.target.closest('input')) return;
    if (bild === 'insel') { if (e.code === 'Delete' || e.code === 'Backspace') inselTu('weg'); else if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey)) inselTu('zurueck'); return; }
    if (bild === 'aqua') { if (RICHT[e.code]) { T.add(e.code); e.preventDefault(); } return; }
    if (bild === 'fahrt') { if (RICHT[e.code]) { T.add(e.code); e.preventDefault(); } if (e.code === 'Space') { if (!e.repeat) taste.boe = taste.tipp = true; e.preventDefault(); } if (e.code === 'KeyP') pause(true); }
    else if (bild === 'karte' && (document.activeElement === document.body || document.activeElement === $('plan'))) { if (RICHT[e.code] && e.code.startsWith('Arrow')) { const id = Plan.pfeil(...RICHT[e.code]); if (id) waehle(id, false, true); e.preventDefault(); } if (e.code === 'Enter' && wahlK) { kaufe(); e.preventDefault(); } }
    if (bild === 'karte' && e.key === '/') { sucheAuf(); e.preventDefault(); }
  });
  addEventListener('keyup', e => T.delete(e.code)); addEventListener('blur', () => { T.clear(); stockLos(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (bild === 'fahrt' && !W.fertig && !laden) { pause(true); if (W.weit) abholen(); } if (bild === 'insel') inselSichern(true); if (ac) ac.suspend(); } else { if (ac && S.ton) ac.resume(); if (WOLKE[platz]) konto(); } });
  function lenken() {
    let x = 0, y = 0; for (const t of T) { x += RICHT[t][0]; y += RICHT[t][1]; } if (x || y) { const d = Math.hypot(x, y); return { x: x / d, y: y / d }; }
if (probe && probe.da) { const [bx, by] = Bild.ich(W); x = probe.x - bx; y = probe.y - by; const d = Math.hypot(x, y), m = klem((d - 16) / 79, 0, 1); return { x: x / (d || 1) * m, y: y / (d || 1) * m }; } // Nur für die Testfahrten
    return { x: stock.x, y: stock.y };
  }
  function pause(an) { if (laden) return; halt = an; tafel('buch', false); tafel('halt', an); T.clear(); stockLos(); $('heim').textContent = W.weit ? 'Nach Hause segeln' : 'Fahrt beenden'; $('halttext').textContent = W.weit ? `${meilen(W.weit.d)} vom Heimathafen entfernt, Tag ${W.weit.tag} auf See. Beim nächsten Mal geht es hier weiter.` : 'Das Meer wartet auf dich.'; }

  // --- Seekarte
  const kosten = n => preis(n, S.lv[n.id] || 0), bezahlbar = n => { const p = kosten(n); for (const r in p) if (S.res[r] < p[r]) return false; return true; };
  const erreichbar = () => KARTE.filter(n => n.k === S.karte && n.von && S.lv[n.von] && (S.lv[n.id] || 0) < n.max); let FREI = [], tippI = 0;
  function vorrat() {
    const da = RES.filter(r => r === 'w' || S.ges[r] > 0); $('vorrat').innerHTML = da.map(r => `<li title="${RESN[r]}">${ding(r)}${zahl(S.res[r])}</li>`).join('');
    FREI = erreichbar().filter(bezahlbar); Plan.setzFrei(new Set(FREI.map(n => n.id))); const t = $('tipp'); t.hidden = !FREI.length; t.textContent = FREI.length === 1 ? 'Ein Skill ist bezahlbar' : `${FREI.length} Skills sind bezahlbar`;
    const KN3 = ['', 'Seekarte', 'Idas Karte', 'Eddas Karte'], andere = [1, 2, 3].filter(k => k !== S.karte && (k < 2 || S.lv[k === 2 ? 'ida' : 'tiefe'])); ['andere', 'andere2'].forEach((id, i) => { const k = S.lv.ida ? andere[i] : 0, b = $(id); b.hidden = !k; if (k) { b.textContent = KN3[k]; b.dataset.k = k; b.classList.toggle('neu', KARTE.some(n => n.k === k && n.von && S.lv[n.von] && (S.lv[n.id] || 0) < n.max && bezahlbar(n))); } });
    const M = SEEN.map((q, i) => seeAuf(i) ? `<button data-see="${i}" aria-pressed="${i === S.see}">${q.name}</button>` : ''); $('meere').innerHTML = seeAuf(1) ? M.join('') : ''; const heute = S.tagf.am === datumHeute(); $('extra').innerHTML = (S.fahrten >= 10 ? `<button data-tag class="${heute ? '' : 'neu'}">${svg('kalender')}<span>Fahrt des Tages</span></button>` : '') + (S.fahrten >= 5 ? `<button data-insel>${svg('insel')}<span>Deine Insel</span></button>` : '') + (werteC.fl.regatta ? `<button data-ritt>${svg('pokal')}<span>Regatta</span></button>` : '') + (werteC.fl.jahr ? `<button data-saison ${werteC.fl.kalender ? '' : 'disabled'} class="zeit">${svg(['bluete', 'eis', 'blatt', 'flocke'][S.saison])}<span>${SAISON[S.saison]}${werteC.fl.kalender ? '' : `<small>, noch ${3 - S.saisonN} ${S.saisonN === 2 ? 'Fahrt' : 'Fahrten'}</small>`}</span></button>` : '');
    $('punkt').hidden = !(werteC.fl.bau && BAU.some(b => (S.bau[b.id] || 0) < BAUMAX && bauPreis(b, S.bau[b.id] || 0, werteC.bauR) <= S.taler) || werteC.fl.flut && flutGewinn(S.res, S.ges, werteC, S.flut) >= 9); { const m = $('meere'), b = m.querySelector('[aria-pressed=true]'); if (b && m.scrollWidth > m.clientWidth) m.scrollLeft = b.offsetLeft - (m.clientWidth - b.offsetWidth) / 2; } zielBild();
  }

  // --- Was lohnt sich gerade? Jedes Ziel hat eine Nähe von 0 bis 1, das nächste steht vorn.
  let ZIELE = [], zielI = 0;
  function ziele() {
    const Z = [], z = (nah, icon, text, tu) => Z.push({ nah, icon, text, tu }), fl = werteC.fl, n1 = (n, a, b) => n === 1 ? a : `${n} ${b}`; if (S.fahrten < 3) return Z;
    if (fl.album) for (let s = 0; s < (S.lv.tiefe ? 5 : 4); s++) { const F = ARTEN.slice(s * 15, s * 15 + 15).filter(a => !S.album[a.i]); if (F.length && F.length <= 3) z(1.02 - F.length * .06, 'album', `Noch ${n1(F.length, 'eine Fischart', 'Fischarten')} bis zur vollen Albumseite „${SEEN[s === 4 ? 5 : s].name}“`, () => buch('album')); }
    for (const r of RITTE) { const m = S.med[r.id] || 0, b = S.best[r.id] || 0; if (!fl[r.fl] || m > 2 || !b) continue; const p = b / r.ziel[m]; if (p > .72) z(p * .97, 'pokal', r.ziel[m] - b < 2 ? `${r.name}: ganz knapp vor ${MEDN[m]}` : `${r.name}: nur noch ${zahl(r.ziel[m] - b)} ${r.eh} bis ${MEDN[m]}`, () => buch('regatta')); }
    if (fl.bau) { const L = BAU.filter(b => (S.bau[b.id] || 0) < BAUMAX).map(b => ({ b, p: bauPreis(b, S.bau[b.id] || 0, werteC.bauR) })).sort((a, b) => a.p - b.p)[0]; if (L) { if (L.p <= S.taler) z(.99, L.b.icon, `Im Dorf kannst du bauen: ${L.b.name} für ${L.p} Taler`, () => buch('dorf')); else if (S.taler / L.p > .7) z(S.taler / L.p * .9, 'taler', `Noch ${L.p - S.taler} Taler bis zum Ausbau: ${L.b.name}`, () => buch('dorf')); } }
    for (const w of WESEN) { const h = S.wesen[w.id] || 0; if (fl.wesen && seeAuf(w.see) && h >= 2 && h < HERZEN) z(.6 + h * .08, 'herz', `${w.name} fehlt nur noch ${n1(HERZEN - h, 'ein Herz', 'Herzen')} zur Freundschaft`, () => { S.see = w.see; vorrat(); buch('crew'); }); }
    if (fl.flut) { const g = flutGewinn(S.res, S.ges, werteC, S.flut); if (g >= 9) z(.9, 'strudel', `Die Flut lohnt sich gerade: dauerhaft +${g} % auf alles`, () => buch('flut')); }
    if (fl.post) for (let s = 0; s < 6; s++) { const r = [0, 1, 2, 3, 4, 5].filter(i => !S.briefe.includes(s * 6 + i)).length; if (seeAuf(s) && r && r < 3) z(.92 - r * .06, 'flasche', `${SEEN[s].name}: Dort ${r === 1 ? 'treibt nur noch ein Brief' : 'treiben nur noch zwei Briefe'}`, () => { S.see = s; vorrat(); sichern(); }); }
    if (S.fahrten >= 10 && S.tagf.am !== datumHeute()) z(.86, 'kalender', `Die Fahrt des Tages wartet: ${tagesritt(datumHeute()).name}`, () => buch('tag'));
    { let b = null, bf = 1e9; for (const k of [1, 2, 3]) if (k < 2 || S.lv[k === 2 ? 'ida' : 'tiefe']) for (const n of KARTE) if (n.k === k && n.fl && n.von && S.lv[n.von] && !S.lv[n.id] && !bezahlbar(n)) { const p = kosten(n); let f = 0; for (const r in p) if (S.res[r] < p[r]) f = Math.max(f, S.eink[r] ? (p[r] - S.res[r]) / S.eink[r] : 99); if (f < bf) { bf = f; b = n; } } if (b && bf < 6) { const f = Math.max(1, Math.ceil(bf)); z(1 - f * .05, b.icon, `Neue Mechanik in etwa ${n1(f, 'einer Fahrt', 'Fahrten')}: ${b.name}`, () => { if (b.k !== S.karte) wechsel(b.k); waehle(b.id, false, true); }); } }
    if (S.lv.tassen) z(.5, 'kompass', S.weit.rekord ? `Weites Meer: Dein Rekord steht bei ${meilen(S.weit.rekord)}` : 'Hinter der letzten Karte beginnt das weite Meer', () => { S.see = 6; vorrat(); sichern(); });
    return Z.sort((a, b) => b.nah - a.nah);
  }
  function zielBild() { ZIELE = ziele(); if (zielI >= ZIELE.length) zielI = 0; const q = ZIELE[zielI]; $('ziel').hidden = !q || !!wahlK; $('zielmehr').hidden = ZIELE.length < 2; if (q) $('zielhin').innerHTML = `<span class="ding">${svg(ICON[q.icon] ? q.icon : 'ziel')}</span><span>${q.text}</span>`; }
  $('zielhin').onclick = () => { const q = ZIELE[zielI]; if (q) { tonAn(); q.tu(); } }; $('zielmehr').onclick = () => { zielI = (zielI + 1) % Math.max(1, ZIELE.length); zielBild(); };
  const ORTE = { auftrag: ['dorf', 'Zum Anschlagbrett'], bau: ['dorf', 'Zum Dorf'], album: ['album', 'Album aufschlagen'], crew: ['crew', 'Zur Mannschaft'], flut: ['flut', 'Zur Gezeitentafel'], post: ['briefe', 'Briefe lesen'], glas: ['briefe', 'Briefe lesen'], aqua: ['aqua', 'Ins Aquarium gehen'], wesen: ['crew', 'Zu den Meereswesen'], regatta: ['regatta', 'Zur Regatta'], handel: ['boot', 'Zum Regal'], angel: ['album', 'Rekorde ansehen'] };
  for (const q of KAPELLE) ORTE[q.fl] = ['musik', 'Zur Dorfkapelle'];
  for (const q of TIERE) ORTE[q.fl] = ['crew', 'Zur Mannschaft'];
  function beschreib(n, l) {
    const T = []; if (n.fl) T.push(NEU[n.fl]); const E = n.fl ? [] : n.eff;
    for (const [k, v] of E) if (MULN[k]) T.push(l && l < n.max ? `<b>${MULN[k]} ×${zahl(v ** l)}</b>, danach <b>×${zahl(v ** (l + 1))}</b>` : `<b>${MULN[k]} ×${zahl(v ** Math.max(1, l))}</b>`); else T.push(l && l < n.max ? `Jetzt <b>${WIRK[k](v * l)}</b>, danach <b>${WIRK[k](v * (l + 1))}</b>` : `<b>${WIRK[k](v * Math.max(1, l))}</b>`);
    return T.join(' ');
  }
  function zettel() {
    const n = wahlK && KN[wahlK], z = $('zettel'); if (!n) { z.innerHTML = ''; return; }
    if (n.id === 'ida') { z.innerHTML = '<h2>Idas Leuchtturm</h2><p class="text">Ida hat ihre eigene Karte ausgerollt. Sie zeigt, was hinter dem Horizont liegt.</p>'; return; }
    if (n.id === 'tiefe') { z.innerHTML = '<h2>Die Luke</h2><p class="text">Eine lange Leiter, ein kleines U-Boot und eine Karte, die nach unten zeigt. Irgendwo dort wohnt Edda.</p>'; return; }
    if (!n.von) { z.innerHTML = '<h2>Heimathafen</h2><p class="text">Hier beginnt jede Fahrt. Ein paar rote Dächer, ein Leuchtturm und der Geruch von Holz und Salz.</p>'; return; }
    const l = S.lv[n.id] || 0, voll = l >= n.max, p = voll ? {} : kosten(n), kann = !voll && bezahlbar(n);
    z.innerHTML = `<div><h2>${n.name}</h2><span class="ort">${n.reg}</span></div><div class="stufen" role="img" aria-label="Stufe ${l} von ${n.max}">${Array.from({ length: n.max }, (_, i) => `<i class="${i < l ? 'v' : ''}"></i>`).join('')}</div><p class="text">${beschreib(n, l)}</p>` + (voll ? ORTE[n.fl] ? `<button id="oeffnen">${ORTE[n.fl][1]}</button>` : '<p class="ort">Vollständig erkundet</p>' : `<div class="kosten">${Object.keys(p).map(r => `<span class="preis ${S.res[r] < p[r] ? 'nix' : ''}">${ding(r)}${zahl(p[r])}${S.res[r] < p[r] ? `<small>noch ${zahl(p[r] - S.res[r])}</small>` : ''}</span>`).join('')}</div><button id="kauf" class="haupt" ${kann ? '' : 'disabled'}>${l ? 'Verbessern' : 'Erkunden'}</button>`);
    const k = $('kauf'); if (k) k.onclick = () => kaufe(); const o = $('oeffnen'); if (o) o.onclick = () => ORTE[n.fl][0] === 'aqua' ? aquarium() : buch(ORTE[n.fl][0]);
  }
  function waehle(id, nochmal, hinfahren) { if (nochmal) { kaufe(); return; } wahlK = id; Plan.waehle(id, hinfahren); zettel(); zielBild(); }
  function kaufe() {
    const n = wahlK && KN[wahlK]; if (!n || !n.von || !S.lv[n.von] || (S.lv[n.id] || 0) >= n.max || !bezahlbar(n)) return;
    tonAn(); const p = kosten(n); for (const r in p) S.res[r] -= p[r]; const erst = !S.lv[n.id]; S.lv[n.id] = (S.lv[n.id] || 0) + 1; const o = ['', 'ort', 'ort2', 'ort3'][n.k]; Plan.gekauft(n.id, S[o]); S[o] = n.id; if (n.fl === 'leucht') S.lv.ida = 1; if (n.fl === 'morgen') S.lv.tiefe = 1; neuRechnen(); { const q = TIERE.find(x => x.fl === n.fl); if (q && !S.crew.includes(q.id) && S.crew.length < 2) { S.crew.push(q.id); neuRechnen(); } }
    (n.fl ? [5, 7, 9, 12, 14] : erst ? [5, 7, 9] : [7, 9]).forEach((h, i) => zupf(stufe(h), .12, .7, 'triangle', i * .07));
    const m = SEEN.findIndex(q => q.fl && q.fl === n.fl); if (m > 0) S.see = m;
    sichern(); vorrat(); zettel(); const fertig = k => KARTE.every(q => q.k !== k || (S.lv[q.id] || 0) >= q.max);
    if (n.fl === 'leucht') { S.ende = S.zeit; sichern(true); setTimeout(() => schluss('Das Licht brennt', 'Ganz am Rand der Karte geht ein Licht an. Ida steht in der Tür, hinter ihr dampfen zwei Tassen. „Da bist du ja“, sagt sie. „Er ist noch heiß.“ Dann rollt sie ihre eigene Karte aus. Es ist noch viel Platz darauf.', 'Idas Karte ansehen', () => wechsel(2)), 1300); }
    else if (n.fl === 'morgen') { S.ende2 = S.zeit; sichern(true); setTimeout(() => schluss('Die Sonne geht auf', 'Ihr sitzt zu dritt auf dem Dach des Leuchtturms: Ida, du und die Katze. Unten schaukelt das kleine Boot. Das Meer sagt nichts, aber es klingt zufrieden.', 'Noch ein bisschen sitzen bleiben', luke), 1300); }
    else if (n.fl === 'tassen') { S.ende3 = S.zeit; sichern(true); setTimeout(() => schluss('Drei Tassen', 'Edda steigt die lange Treppe hinauf, Egon auf der Schulter. Oben steht Ida in der Tür. „Er ist noch heiß“, sagen beide gleichzeitig. Auf dem Tisch dampfen drei Tassen, und für die Katze gibt es eine Untertasse. Draußen schaukelt das kleine Boot.', 'Sitzen bleiben'), 1300); }
    else if (fertig(n.k)) setTimeout(() => schluss('Die Karte ist vollständig', n.k === 3 ? 'Eddas Karte ist bis in den letzten Winkel ausgemalt. Egon hat unten rechts unterschrieben.' : n.k === 2 ? 'Auf Idas Karte gibt es keinen leeren Fleck mehr. Sie hängt sie über den Herd.' : 'Jede Insel, jede Strömung und jede Untiefe ist eingezeichnet. Frau Krause hängt die Karte in die Schule.', 'Wie schön'), 1300);
  }
  const dauer = t => t < 3600 ? `${Math.max(1, Math.round(t / 60))} min` : `${Math.floor(t / 3600)} h ${Math.round(t % 3600 / 60)} min`;
  const stand = k => { let a = 0, b = 0; for (const n of KARTE) if (n.von && n.k === k) { a += S.lv[n.id] || 0; b += n.max; } return [a, b]; };
  function schluss(t, text, knopf, danach) { const [a, b] = stand(1); $('endet').textContent = t; $('endep').textContent = text; $('endezu').textContent = knopf; $('endezu').onclick = () => { tafel('ende', false); if (danach) danach(); }; $('endez').textContent = `${S.fahrten} Fahrten, ${dauer(S.zeit)} auf See, ${S.briefe.length} Briefe, ${Object.keys(S.album).length} Fischarten, Seekarte zu ${Math.floor(a / b * 100)} % erkundet.`; tafel('ende', true); }
  function luke() { if (S.luke || !S.lv.tiefe) return; S.luke = 1; sichern(); schluss('Unter dem Teppich', 'Die Katze stolpert über einen Eisenring im Boden. Darunter: eine Luke, eine lange Leiter und ganz unten ein kleines U-Boot. „Ach ja“, sagt Ida. „Meine Schwester Edda wohnt da unten. Wir haben uns lange nicht geschrieben.“', 'Eddas Karte ansehen', () => { S.see = 5; wechsel(3); }); }
  function wechsel(k) { S.karte = k; Plan.start(S, waehle); waehle(null); vorrat(); sichern(); $('karte').dataset.karte = k; }
  function zurKarte() { tafel('abend', false); zeig('karte'); $('karte').dataset.karte = S.karte; Plan.start(S, waehle); waehle(null); vorrat(); if (S.fahrten === 1 && FREI.length) waehle(FREI[0].id, false, true); luke(); }

  // --- Skillsuche über alle Karten. Was noch im Nebel liegt, wird nur gezählt.
  const FILTER = new Set(), glatt = s => s.toLowerCase().replace(/\s+/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/<[^>]+>/g, ''), kartenAuf = k => k < 2 || !!S.lv[k === 2 ? 'ida' : 'tiefe'], NAMEK = ['', 'Seekarte', 'Idas Karte', 'Eddas Karte'];
  function sucheAuf() { for (const b of $('filter').children) b.setAttribute('aria-pressed', FILTER.has(b.dataset.f)); sucheBild(); tafel('suche', true); $('treffer').scrollTop = 0; if (!finger) $('suchfeld').select(); }
  function sucheBild() {
    const w = glatt($('suchfeld').value).split(/\s+/).filter(Boolean), offen = n => (S.lv[n.id] || 0) < n.max, L = []; let nebel = 0;
    for (const n of KARTE) {
      if (!n.von || !kartenAuf(n.k)) continue; const l = S.lv[n.id] || 0, text = beschreib(n, l), alles = glatt(`${n.name} ${n.reg} ${text}`); if (!w.every(q => alles.includes(q)) || FILTER.has('mech') && !n.fl) continue;
      if (!S.lv[n.von]) { nebel++; continue; } const frei = offen(n) && bezahlbar(n); if (FILTER.has('frei') && !frei || FILTER.has('offen') && !offen(n)) continue; L.push({ n, l, text, frei, r: (w.length && w.every(q => glatt(n.name).includes(q)) ? 0 : 4) + (frei ? 0 : offen(n) ? 1 : 2) });
    }
    L.sort((a, b) => a.r - b.r || a.n.k - b.n.k || a.n.et - b.n.et); const Z = L.slice(0, 60), viele = kartenAuf(2);
    $('treffer').innerHTML = Z.map(({ n, l, text, frei }) => `<li><button data-skill="${n.id}" class="${frei ? 'frei' : ''}"><span class="ding">${svg(n.icon)}</span><span><b>${n.name}</b><small>${n.reg}${viele ? ', ' + NAMEK[n.k] : ''}</small><em>${text}</em></span><span class="rest">${l >= n.max ? 'Fertig' : `${l} von ${n.max}`}${l < n.max ? `<span class="kosten">${Object.entries(kosten(n)).map(([r, p]) => `<span class="preis ${S.res[r] < p ? 'nix' : ''}">${ding(r)}${zahl(p)}</span>`).join('')}</span>` : ''}</span></button></li>`).join('') + (L.length > 60 ? `<li class="mehr">Und ${L.length - 60} weitere. Schreib ein Wort dazu, dann werden es weniger.</li>` : '') + (nebel && !FILTER.has('frei') ? `<li class="mehr">${nebel === 1 ? 'Ein Treffer liegt' : `${nebel} Treffer liegen`} noch im Unbekannten. Erkunde weiter, dann tauchen sie auf.</li>` : '') + (!L.length ? `<li class="mehr">${FILTER.has('frei') ? 'Gerade ist nichts Passendes bezahlbar.' : 'Kein bekannter Skill passt dazu.'}</li>` : '');
  }
  const sucheHin = id => { const n = KN[id]; tafel('suche', false); $('suchfeld').blur(); if (n.k !== S.karte) wechsel(n.k); waehle(id, false, true); };
  $('suchauf').innerHTML = svg('lupe'); $('suchauf').onclick = sucheAuf; $('suchzu').onclick = () => tafel('suche', false); $('suchfeld').oninput = () => { sucheBild(); $('treffer').scrollTop = 0; };
  $('suchfeld').onkeydown = e => { if (e.key === 'Enter') { const b = $('treffer').querySelector('[data-skill]'); if (b) sucheHin(b.dataset.skill); } };
  $('filter').onclick = e => { const b = e.target.closest('button'); if (!b) return; const f = b.dataset.f; if (FILTER.has(f)) FILTER.delete(f); else FILTER.add(f); b.setAttribute('aria-pressed', FILTER.has(f)); sucheBild(); $('treffer').scrollTop = 0; };
  $('treffer').onclick = e => { const b = e.target.closest('[data-skill]'); if (b) sucheHin(b.dataset.skill); };

  // --- Deine Insel
  let INSEL = Insel.leer(), inselNr = 0, inselG = 'natur', inselN = false, inselT = 0;
  function inselLaden() { INSEL = S.insel && Insel.lies(S.insel) || Insel.leer(); inselNr++; }
  function inselSichern(sofort) { clearTimeout(inselT); const tu = () => { const { form, boden, name, L, W } = INSEL; S.insel = JSON.stringify({ form, boden, name, L, W }); INSEL.gl = null; inselNr++; sichern(sofort); }; if (sofort) tu(); else inselT = setTimeout(tu, 600); }
  function inselAuf() { tafel('buch', false); tonAn(); neuRechnen(); inselLaden(); Insel.start(INSEL, inselRuf); $('inselname').value = INSEL.name; inselN = false; zeig('insel'); Bild.groesse(); inselBild(); inselSag(S.insel ? '' : 'Such dir unten etwas aus und tippe auf die Insel. Alles, was steht, kannst du verschieben.'); }
  function inselZu() { $('inselname').blur(); inselSichern(true); zurKarte(); }
  const inselSag = t => { $('inselinfo').textContent = t; $('inselinfo').hidden = !t; };
  function inselRuf(was) { if (was === 'voll') { inselSag('Mehr passt nicht auf die Insel. Entferne erst etwas anderes.'); return; } if (was === 'neu') { inselSag(''); zupf(stufe(5 + INSEL.L.length % 5), .09, .4); inselSichern(); } inselWahl(); }
  function inselWahl() { const w = Insel.wahl, weg = Insel.istWeg; $('inselwerk').hidden = !w; if (w) for (const b of $('inselwerk').children) b.hidden = b.dataset.tu !== 'weg' && (weg || b.dataset.tu === 'farbe' && Insel.D[w[0]][2] < 2); $('inselweg').disabled = Insel.leerZ; }
  function inselTu(was) { Insel.tu(was); inselSag(''); inselSichern(); inselWahl(); if (inselG === 'boden') inselBild(); }
  function inselBild() {
    $('inselnacht').innerHTML = svg(inselN ? 'sonne' : 'mond'); $('inselgruppen').innerHTML = Insel.GRUPPEN.map(([k, n]) => `<button role="tab" data-g="${k}" aria-selected="${k === inselG}">${n}</button>`).join('');
    const kn = (was, id, name, an, da, text) => `<button data-${was}="${id}" aria-pressed="${an}" ${da ? '' : 'disabled'}><canvas data-k="${was}:${id}"></canvas><b>${name}</b>${text ? `<small>${text}</small>` : ''}</button>`, teil = (was, id, name) => { const q = inselFrei(id), kauf = !q.da && q.frei[0] === 'taler'; return kn(was, id, name, Insel.werk === id, q.da || kauf && S.taler >= q.frei[1], q.da ? '' : kauf ? `Kaufen: ${q.frei[1]} Taler` : TEILTEXT[q.frei[0]](q.frei[1])); };
    $('inselding').innerHTML = inselG === 'boden' ? Insel.FORM.map((f, i) => kn('form', i, f[0], INSEL.form === i, true)).join('') + Insel.BODEN.map((f, i) => kn('boden', i, f[0], INSEL.boden === i, true)).join('') : `<button data-hand aria-pressed="${Insel.werk === 'hand'}"><span class="hand">${svg('ziehen')}</span><b>Bewegen</b></button>` + (inselG === 'weg' ? Object.keys(Insel.WEG).map(id => teil('weg', id, Insel.WEG[id][0])).join('') : Object.keys(Insel.D).filter(id => Insel.D[id][1] === inselG).map(id => teil('ding', id, Insel.D[id][0])).join(''));
    for (const q of $('inselding').querySelectorAll('canvas')) { const [a, id] = q.dataset.k.split(':'); Insel.kleinbild(q, a, a === 'form' || a === 'boden' ? +id : id); } inselWahl();
  }
  $('inselzu').onclick = inselZu; $('inselnacht').onclick = () => { inselN = !inselN; $('inselnacht').innerHTML = svg(inselN ? 'sonne' : 'mond'); }; $('inselweg').onclick = () => inselTu('zurueck'); $('inselname').oninput = e => { INSEL.name = e.target.value.trim(); inselSichern(); }; $('inselname').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  $('inselwerk').onclick = e => { const b = e.target.closest('[data-tu]'); if (b) inselTu(b.dataset.tu); };
  $('inselgruppen').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; inselG = b.dataset.g; Insel.werk = 'hand'; inselSag(inselG === 'weg' ? 'Wähle einen Weg und zieh ihn über die Insel.' : ''); inselBild(); $('inselding').scrollLeft = 0; };
  $('inselding').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, id = d.ding || d.weg, x = $('inselding').scrollLeft; tonAn(); if ('hand' in d) Insel.werk = 'hand'; else if (d.form || d.boden) { Insel.boden(d.form ? 'form' : 'boden', +(d.form || d.boden)); inselSichern(); }
    else if (id) { const q = inselFrei(id); if (!q.da) { if (q.frei[0] !== 'taler' || S.taler < q.frei[1]) return; S.taler -= q.frei[1]; S.gekauft.push('insel:' + id); sichern(); } Insel.werk = Insel.werk === id ? 'hand' : id; inselSag(Insel.werk === 'hand' ? '' : d.weg ? 'Zieh ihn mit gedrücktem Finger über die Insel.' : INSEL.L.length < 8 ? 'Tippe auf die Insel, um es hinzustellen.' : ''); } inselBild(); $('inselding').scrollLeft = x;
  };

  // --- Logbuch mit Dorf, Album, Mannschaft, Gezeiten, Briefen und Zahlen
  let seite = 'zahlen', flutFrage = false;
  const BLATT = { tag: ['Fahrt des Tages', () => S.fahrten >= 10], dorf: ['Dorf', () => werteC.fl.auftrag], album: ['Album', () => werteC.fl.album], crew: ['Freunde', () => werteC.fl.crew || werteC.fl.wesen], boot: ['Dein Boot', () => S.fahrten > 0], regatta: ['Regatta', () => werteC.fl.regatta], musik: ['Kapelle', () => werteC.fl.m1], flut: ['Gezeiten', () => werteC.fl.flut], weit: ['Weites Meer', () => !!S.lv.tassen], briefe: ['Briefe', () => true], zahlen: ['Zahlen', () => true], opt: ['Einstellungen', () => true] };
  const plus = (k, v) => MULN[k] ? `+${zahl(v)} % ${MULN[k]}` : v < 0 ? WIRK[k](-v).replace('+', '−') : WIRK[k](v);
  const vollSeite = () => 10 + KARTE.reduce((a, q) => a + (q.eff[0] && q.eff[0][0] === 'alp' ? q.eff[0][1] * (S.lv[q.id] || 0) : 0), 0);
  const datumText = am => new Date(am + 'T12:00').toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const wahlReihe = (k, L) => `<div class="wahl" role="group">${L.map(([v, n]) => `<button data-opt="${k}:${v}" aria-pressed="${S.opt[k] === v}">${n}</button>`).join('')}</div>`, regler = (k, n) => `<label class="regler"><span>${n}</span><input type="range" min="0" max="100" step="5" value="${S.opt[k]}" data-regler="${k}"><output>${S.opt[k]} %</output></label>`;
  const INHALT = {
    tag() {
      const am = datumHeute(), r = tagesritt(am), f = S.tagf, h = f.am === am, m = h ? f.m : 0, alt = f.best[r.paar] || 0;
      return `<div class="heute">${medSvg(m)}<div><p class="ort">${datumText(am)}, ${SEEN[r.was === 'scholle' ? 2 : r.saat % 5].name}</p><h3>${r.name}</h3><p>${r.text}</p><p class="ort">${r.ziel.map((z, i) => `<span class="${i < m ? 'ok' : ''}">${MEDN[i]} ${z}</span>`).join(' · ')} ${r.eh}</p><p>${h ? `Dein Bestes heute: <b>${zahl(f.n)} ${r.eh}</b> nach ${f.v === 1 ? 'einem Versuch' : f.v + ' Versuchen'}.` : alt ? `Diese Aufgabe kennst du schon. Dein Rekord: <b>${zahl(alt)} ${r.eh}</b>.` : 'Heute warst du noch nicht draußen.'}</p></div></div><div class="reihe links"><button class="haupt" data-los="tag">${h ? 'Noch ein Versuch' : 'Losfahren'}</button></div><p class="ort">Dafür bekommst du ein Leihboot, deine Skills zählen hier nicht. Die Ladung bleibt an Bord${werteC.fl.auftrag ? ', aber jede neue Medaille des Tages bringt 2 Taler' : ''}.</p>` + (f.letzte.length ? `<h3>Deine letzten Tage</h3><p>${f.tage === 1 ? 'Ein Tag' : f.tage + ' Tage'} auf See, ${f.gold === 1 ? 'eine Goldmedaille' : f.gold + ' Goldmedaillen'}.</p><ul class="tage">${f.letzte.map(q => `<li>${medSvg(q.m)}<span>${datumText(q.am)}</span><b>${q.name}</b><em>${zahl(q.n)} ${q.eh}</em></li>`).join('')}</ul>` : '');
    },
    weit: () => { const w = S.weit, n = w.arten.length, mk = d => meilen(d).replace(' Seemeilen', ' <small>Seemeilen</small>'); return `<p>Hinter der letzten Karte geht das Meer einfach weiter. Jede Insel liegt immer am selben Platz, und jeden Morgen holt ein Kahn deine Ladung ab.</p><dl id="zahlen"><div><dt>Weiteste Fahrt</dt><dd>${mk(w.rekord)}</dd></div><div><dt>Inseln entdeckt</dt><dd>${zahl(w.zahl)}</dd></div><div><dt>Dein Platz auf See</dt><dd>${mk(Math.hypot(w.x, w.y))}</dd></div></dl>${w.x || w.y ? '<div class="reihe links"><button data-heimwaerts>Wieder am Heimathafen beginnen</button></div>' : ''}<h3>Inselarten, ${n} von ${FERNART.length}</h3><ul class="arten fern">${FERNART.map(a => w.arten.includes(a.id) ? `<li><canvas data-fern="${a.id}"></canvas><b>${a.name}</b><small>${a.text}</small></li>` : '<li class="fehlt"><span class="frage">?</span><small>Noch nicht gesehen</small></li>').join('')}</ul>${w.letzte.length ? `<h3>Zuletzt entdeckt</h3><ul class="tage weit">${w.letzte.map(q => `<li><b>${q.n}</b><span>${FERNART.find(a => a.id === q.a).name}</span><em>${meilen(q.d)}</em></li>`).join('')}</ul>` : ''}`; },
    opt: () => `<h3>Ton</h3>${regler('musik', 'Musik')}${regler('klang', 'Geräusche')}${S.ton ? '' : '<p class="hinw">Der Ton ist gerade ganz aus.</p>'}<h3>Zahlen über dem Wasser</h3>${wahlReihe('zahlen', [['summe', 'Zusammengefasst'], ['alle', 'Jede einzeln'], ['aus', 'Keine']])}<p class="ort">${{ summe: 'Über dem Boot zählt für jeden Vorrat eine Zahl mit.', alle: 'Bei jedem Fund steigt eine eigene Zahl auf.', aus: 'Nur die Ladung oben links zählt mit.' }[S.opt.zahlen]}</p>${bild === 'fahrt' ? '' : `<h3>Spielstand</h3><p>Du spielst gerade auf <b>Stand ${platz}</b> von 3.</p><button data-titel>Spielstand wechseln</button>`}`,
    dorf() {
      while (S.auftr.length < werteC.zettel) S.auftr.push(neuerAuftrag(werteC, S.schnitt, S.auftr.map(a => a.t)));
      return `<p class="kasse"><span class="ding taler">${svg('taler')}</span><b>${zahl(S.taler)} Taler</b></p><h3>Am Anschlagbrett</h3><ul class="zettel">${S.auftr.map((a, i) => `<li><p>${AUFTEXT[a.t].replace('{n}', a.z)}</p><div><span>${a.taler + werteC.taler} Taler</span><button data-tausch="${i}">Anderer Zettel</button></div></li>`).join('')}</ul><p class="ort">Aufträge gelten für die nächste Fahrt. Was offen bleibt, kannst du beim nächsten Mal wieder versuchen.</p>`
        + (werteC.fl.bau ? `<h3>Häuser</h3><ul class="haeuser">${BAU.map(b => { const l = S.bau[b.id] || 0, p = l < BAUMAX ? bauPreis(b, l, werteC.bauR) : 0; return `<li><span class="ding">${svg(b.icon)}</span><div><b>${b.name}</b> <span class="stufen" role="img" aria-label="Stufe ${l} von ${BAUMAX}">${[0, 1, 2].map(i => `<i class="${i < l ? 'v' : ''}"></i>`).join('')}</span><p>${b.text}</p><p class="ort">Je Stufe ${b.eff.map(([k, v]) => plus(k, v)).join(', ')}</p></div>${p ? `<button data-bau="${b.id}" ${p > S.taler ? 'disabled' : ''}>${p} Taler</button>` : '<span class="ort">Fertig</span>'}</li>`; }).join('')}</ul>` : '<p class="ort">Mit dem Skill „Richtfest“ kannst du hier Häuser bauen.</p>');
    },
    album() {
      const n = Object.keys(S.album).length, tf = S.lv.tiefe ? 5 : 4, je = 1 + KARTE.reduce((a, q) => a + (q.eff[0] && q.eff[0][0] === 'alb' ? S.lv[q.id] || 0 : 0), 0), P = pracht(S.rek);
      return `<p><b>${n} von ${tf * 15} Arten</b>, ${seiten(S.album)} von ${tf} Seiten voll. Bonus: +${zahl(n * je)} % Fisch-Wert${seiten(S.album) ? ` und +${seiten(S.album) * vollSeite()} % auf alles` : ''}. Jede volle Seite gibt +${vollSeite()} % auf alles.</p>` + (werteC.fl.angel ? `<p><b>${P} ${P === 1 ? 'Prachtexemplar' : 'Prachtexemplare'}</b> geangelt. Jedes gibt +${2 + (KN.an4 ? S.lv.an4 || 0 : 0)} % Fisch-Wert.</p>` : '') + (werteC.fl.aqua ? '<div class="reihe links"><button class="haupt" data-aqua>Ins Aquarium gehen</button></div>' : '')
        + [0, 1, 2, 3, 4].slice(0, tf).map(s => `<h3>${s === 4 ? SEEN[5].name : SEEN[s].name}</h3><ul class="arten">${ARTEN.slice(s * 15, s * 15 + 15).map(a => { const z = S.album[a.i], r = S.rek[a.i], pr = r >= a.gr * .9; return `<li class="${z ? '' : 'fehlt'}">${Zusatz.artSvg(a, z)}<b>${z ? a.name : '?'}</b><small>${z ? `${zahl(z)}-mal gefangen` : a.bed ? BEDT[a.bed] : 'Beißt immer'}</small>${r ? `<small class="${pr ? 'pracht' : ''}">${pr ? 'Pracht: ' : 'Rekord: '}${r} cm</small>` : ''}</li>`; }).join('')}</ul>`).join('') + '<p class="ort">Im Wolkenmeer beißen die Arten der Heimatbucht.</p>';
    },
    crew: () => (werteC.fl.crew ? `<h3>Mannschaft</h3><p>Zwei Hängematten, acht Freunde. Tippe an, wer mitfährt.</p><ul class="crew">${TIERE.map(q => { const da = werteC.fl[q.fl], an = S.crew.includes(q.id); return da ? `<li><button data-tier="${q.id}" aria-pressed="${an}">${Zusatz.tierSvg(q.id)}<b>${q.name}</b><small>${q.eff.map(([k, v]) => plus(k, v)).join(', ')}${q.id === 'pinguin' ? ', knackt Eisschollen' : ''}</small><em>${an ? 'An Bord' : ''}</em></button></li>` : `<li class="fehlt"><span>?</span><small>Wartet noch auf der Seekarte</small></li>`; }).join('')}</ul>` : '') + (werteC.fl.wesen ? `<h3>Meereswesen</h3><p>In jedem Meer lebt etwas Großes und Scheues. Fahr langsam heran und bleib bei ihm.</p><ul class="wesen">${WESEN.filter(w => w.see < 5 || S.lv.tiefe).map(w => { const n = w.id === 'brumm' && S.lv.tiefe && !S.wesen.brumm ? 0 : S.wesen[w.id] || 0; return `<li class="${n ? '' : 'fehlt'}">${n ? `<canvas data-male="${w.id}"></canvas>` : '<span class="frage">?</span>'}<div><b>${n ? w.name : SEEN[w.see].name}</b> ${n ? `<span class="ort">${w.art}</span>` : ''}<p class="herzen" role="img" aria-label="${n} von ${HERZEN} Herzen">${Array.from({ length: HERZEN }, (_, i) => `<svg viewBox="0 0 24 24" class="${i < n ? 'v' : ''}"><path d="${ICON.herz}"/></svg>`).join('')}</p><p>${n ? w.z[n - 1] : seeAuf(w.see) ? 'Hier hat dich noch niemand gegrüßt.' : 'Dieses Meer kennst du noch nicht.'}</p>${n >= HERZEN ? `<p class="hilfe">${w.hilfe}</p>` : ''}</div></li>`; }).join('')}</ul>` : ''),
    boot: () => `<canvas id="vorschau" data-male="boot"></canvas><p class="ort mitte">Alles hier ist nur fürs Auge und ändert keine Werte.</p>` + Object.entries(TEILE).map(([a, T]) => `<h3>${T.titel}</h3><ul class="teile">${T.L.map(q => { const da = freiTeil(a, q), an = S.teile[a] === q.id, kauf = !da && q.frei[0] === 'taler'; return `<li><button data-teil="${a}:${q.id}" aria-pressed="${an}" ${da || kauf && S.taler >= q.frei[1] ? '' : 'disabled'}><canvas data-male="${a}:${q.id}"></canvas><b>${q.name}</b>${da ? '' : `<small>${TEILTEXT[q.frei[0]](q.frei[1])}</small>`}</button></li>`; }).join('')}</ul>`).join('') + (werteC.fl.handel ? `<h3>Einzelstücke im Regal</h3><p>${S.kurios.length} von ${KURIOS.length} gesammelt. Kapitänin Zimt bringt immer zwei davon mit.</p><ul class="haeuser">${KURIOS.filter(q => S.kurios.includes(q.id)).map(q => `<li><span class="ding">${svg(q.icon)}</span><div><b>${q.name}</b><p>${q.text}</p><p class="ort">${q.eff.map(([k, v]) => plus(k, v)).join(', ')}</p></div></li>`).join('')}</ul>` : ''),
    regatta: () => { const M = medSumme(S.med), je = 2 + (S.lv.re2 || 0); return `<p><b>${M} von ${RITTE.length * 3} Medaillen.</b> Jede gibt +${je} % auf alles, zusammen +${M * je} %. Die Ladung zählt wie immer.</p><ul class="ritte">${RITTE.map(r => { const da = werteC.fl[r.fl], m = S.med[r.id] || 0; return da ? `<li>${medSvg(m)}<div><b>${r.name}</b><p>${r.text}</p><p class="ort">${r.ziel.map((z, i) => `<span class="${i < m ? 'ok' : ''}">${MEDN[i]} ${z}</span>`).join(' · ')} ${r.eh}${S.best[r.id] ? `. Bestwert ${zahl(S.best[r.id])}` : ''}</p></div><button data-los="${r.id}">Los</button></li>` : `<li class="fehlt">${medSvg(0)}<div><b>${r.name}</b><p>Braucht noch den Skill „${KARTE.find(n => n.fl === r.fl).name}“.</p></div></li>`; }).join('')}</ul>`; },
    musik: () => { const n = KAPELLE.filter(q => werteC.fl[q.fl]).length; return `<p>${n < 3 ? 'Aus ein paar Tönen wird langsam ein Lied.' : n < 8 ? 'Das Lied wird immer voller.' : n < 9 ? 'Die Kapelle ist komplett. Fehlt nur noch jemand, der singt.' : 'Das ganze Dorf spielt und singt das Lied vom kleinen Boot.'} Wer eine Pause braucht: einfach antippen.</p><ul class="kapelle">${KAPELLE.map(q => { const da = werteC.fl[q.fl], an = !S.still.includes(q.id); return da ? `<li><button data-inst="${q.id}" aria-pressed="${an}"><b>${q.name}</b><small>${q.inst}</small><em>${an ? 'Spielt mit' : 'Macht Pause'}</em></button></li>` : `<li class="fehlt"><b>${q.name}</b><small>Übt noch heimlich</small></li>`; }).join('')}</ul>${S.ton ? '' : '<p class="hinw">Der Ton ist gerade aus. Du kannst ihn unter „Einstellungen“ einschalten.</p>'}`; },
    flut() { const g = flutGewinn(S.res, S.ges, werteC, S.flut); return `<p class="gross">+${zahl(S.flut)} % auf alles</p><p>${S.fluten ? `So viel haben dir ${S.fluten === 1 ? 'die erste Flut' : S.fluten + ' Fluten'} bisher dagelassen.` : 'Noch ist keine Flut gekommen.'}</p><p>Lässt du die Flut herein, nimmt sie alle deine Vorräte mit. Skills, Dorf, Album und Briefe bleiben. Je mehr du im Verhältnis zu allem je Gesammelten abgibst, desto größer ist der Bonus.</p>` + (g < FLUTMIN ? `<p class="hinw">Gerade wären es nur +${g} %. Ab +${FLUTMIN} % lohnt sich der Weg für das Meer.</p>` : flutFrage ? `<p class="hinw">Alle Vorräte abgeben und dafür dauerhaft +${g} % bekommen?</p><div class="reihe"><button class="haupt" data-flut="ja">Ja, Flut herein</button><button data-flut="nein">Lieber nicht</button></div>` : `<div class="reihe"><button class="haupt" data-flut="frage">Flut hereinlassen: +${g} %</button></div>`); },
    briefe() { const F = [...S.briefe].sort((x, y) => x - y), n = 24 + (S.lv.ida ? 6 : 0) + (S.lv.tiefe ? 6 : 0) - F.length; return `<ol id="briefe">${F.map(i => `<li>${BRIEFE[i]}</li>`).join('')}${n ? `<li class="fehlt">${F.length ? `Noch ${n} Briefe treiben da draußen, sechs in jedem Meer.` : 'Noch keine Briefe. Auf der Karte wartet der Skill „Flaschenpost“ bei den Inseln.'}</li>` : ''}</ol>`; },
    zahlen() {
      const [a, b] = stand(1), [a2, b2] = stand(2), [a3, b3] = stand(3), i2 = !!S.lv.ida, i3 = !!S.lv.tiefe, Z = [['Seekarte', Math.floor(a / b * 100) + ' %'], ...(i2 ? [['Idas Karte', Math.floor(a2 / b2 * 100) + ' %']] : []), ...(i3 ? [['Eddas Karte', Math.floor(a3 / b3 * 100) + ' %']] : []), ['Skillstufen', `${a + (i2 ? a2 : 0) + (i3 ? a3 : 0)} / ${b + (i2 ? b2 : 0) + (i3 ? b3 : 0)}`], ['Fahrten', zahl(S.fahrten)], ['Zeit auf See', S.zeit ? dauer(S.zeit) : '0 min'], ['Bester Rhythmus', zahl(S.rekord)], ...(S.aufN ? [['Aufträge', zahl(S.aufN)]] : []), ...(S.tauchN ? [['Tauchgänge', zahl(S.tauchN)]] : []), ...(S.faenge ? [['Geangelt', zahl(S.faenge)]] : []), ...RES.filter(r => S.ges[r] > 0).map(r => [RESN[r] + ' gesamt', zahl(S.ges[r])])];
      return `<dl id="zahlen">${Z.map(q => `<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join('')}</dl>`;
    }
  };
  function wendeAn() { pegel(); Bild.zahlen = S.opt.zahlen; }
  function buchZu() { tafel('buch', false); if (bild === 'fahrt' && halt && !laden) tafel('halt', true); }
  function buch(s) { if (typeof s === 'string') seite = s; const unterwegs = bild === 'fahrt'; $('reiter').hidden = $('neu').hidden = unterwegs; $('buchtitel').textContent = unterwegs ? 'Einstellungen' : 'Logbuch'; if (!BLATT[seite][1]()) seite = 'zahlen'; $('reiter').innerHTML = Object.entries(BLATT).filter(q => q[1][1]()).map(([k, q]) => `<button role="tab" data-seite="${k}" aria-selected="${k === seite}">${q[0]}</button>`).join(''); $('blatt').innerHTML = INHALT[seite](); $('fuss').hidden = seite !== 'opt'; $('ton').textContent = S.ton ? 'Ton ausschalten' : 'Ton einschalten'; $('neufrage').hidden = true; tafel('buch', true); for (const q of $('blatt').querySelectorAll('[data-male]')) { const [a, id] = q.dataset.male.split(':'); if (id) Neu.bildnis(q, 'boot', '', { ...S.teile, [a]: id }); else if (a === 'boot') Neu.bildnis(q, 'boot', '', S.teile); else Neu.bildnis(q, 'wesen', a); } for (const q of $('blatt').querySelectorAll('[data-fern]')) Insel.kleinbild(q, 'fern', q.dataset.fern); }
  $('blatt').oninput = e => { const k = e.target.dataset.regler; if (!k) return; tonAn(); S.opt[k] = +e.target.value; e.target.nextElementSibling.textContent = S.opt[k] + ' %'; wendeAn(); if (k === 'klang' && !zupf.t) { zupf(stufe(7), .12, .5); zupf.t = setTimeout(() => { zupf.t = 0; }, 160); } sichern(); };
  $('reiter').onclick = e => { const b = e.target.closest('[data-seite]'); if (b) { flutFrage = false; buch(b.dataset.seite); $('blatt').scrollTop = 0; const n = $('reiter').querySelector('[aria-selected=true]'); if (n) n.scrollIntoView({ block: 'nearest', inline: 'center' }); } };
  $('blatt').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset; tonAn();
    if (d.los) { tafel('buch', false); ablegen(d.los); return; } if ('aqua' in d) { aquarium(); return; }
    if (d.opt) { const [k, v] = d.opt.split(':'); S.opt[k] = v; wendeAn(); } if ('titel' in d) { sichern(true); zumTitel(); return; } if ('heimwaerts' in d) { S.weit.x = S.weit.y = 0; }
    if (d.teil) { const [a, id] = d.teil.split(':'), q = TEILE[a].L.find(x => x.id === id); if (!freiTeil(a, q)) { if (q.frei[0] !== 'taler' || S.taler < q.frei[1]) return; S.taler -= q.frei[1]; S.gekauft.push(d.teil); } S.teile = { ...S.teile, [a]: id }; if (W) W.teile = S.teile; [7, 10].forEach((h, i) => zupf(stufe(h), .1, .5, 'triangle', i * .07)); }
    else if (d.inst) S.still = S.still.includes(d.inst) ? S.still.filter(x => x !== d.inst) : [...S.still, d.inst];
    else if (d.tausch) { const i = +d.tausch; S.auftr[i] = neuerAuftrag(werteC, S.schnitt, S.auftr.map(a => a.t)); }
    else if (d.bau) { const q = BAU.find(x => x.id === d.bau), l = S.bau[q.id] || 0, p = bauPreis(q, l, werteC.bauR); if (l >= BAUMAX || p > S.taler) return; S.taler -= p; S.bau[q.id] = l + 1; [0, 5, 7, 12].forEach((h, i) => zupf(stufe(h), .12, .6, 'triangle', i * .09)); }
    else if (d.tier) { if (S.crew.includes(d.tier)) S.crew = S.crew.filter(x => x !== d.tier); else { S.crew.push(d.tier); if (S.crew.length > 2) S.crew.shift(); } zupf(stufe(8), .1, .4); }
    else if (d.flut === 'frage') flutFrage = true; else if (d.flut === 'nein') flutFrage = false;
    else if (d.flut === 'ja') { const g = flutGewinn(S.res, S.ges, werteC, S.flut); if (g < FLUTMIN) return; S.flut += g; S.fluten++; S.res = NULL(); S.strand = !!werteC.fl.strandgut; flutFrage = false; neuRechnen(); vorrat(); waehle(null); sichern(true); tafel('buch', false); Plan.flut(); [0, 2, 4, 5, 7, 9].forEach((h, i) => zupf(stufe(h) - 12, .13, 1.6, 'sine', i * .16)); return; }
    neuRechnen(); vorrat(); zettel(); sichern(); const y = $('blatt').scrollTop; buch(seite); $('blatt').scrollTop = y;
  };

  $('plaetze').onclick = e => { const b = e.target.closest('[data-platz]'); if (b) platzWahl(+b.dataset.platz); };
  $('los').onclick = () => { tonAn(); if (S.fahrten) zurKarte(); else ablegen(); };
  $('ablegen').onclick = $('nochmal').onclick = () => ablegen(); $('extra').onclick = e => { if (e.target.closest('[data-tag]')) buch('tag'); else if (e.target.closest('[data-insel]')) inselAuf(); else if (e.target.closest('[data-ritt]')) buch('regatta'); else if (e.target.closest('[data-saison]') && werteC.fl.kalender) { S.saison = (S.saison + 1) % 4; vorrat(); sichern(); } }; $('zurkarte').onclick = zurKarte; $('buchauf').onclick = () => buch(); $('regeln').onclick = () => { tafel('halt', false); const s = seite; buch('opt'); seite = s; $('blatt').scrollTop = 0; }; $('andere').onclick = $('andere2').onclick = e => wechsel(+e.currentTarget.dataset.k); $('buchzu').onclick = buchZu;
  $('pause').onclick = () => pause(true); $('weiter').onclick = () => pause(false); $('heim').onclick = () => { pause(false); W.tauch = W.angel = null; if (W.weit) { W.heim = true; return; } W.t = W.tief ? W.tag : W.tag + W.s.nacht; };
  $('ton').onclick = () => { S.ton = !S.ton; if (S.ton) tonAn(); else if (ac) ac.suspend(); $('ton').textContent = S.ton ? 'Ton ausschalten' : 'Ton einschalten'; sichern(); if (seite === 'opt' || bild === 'fahrt') $('blatt').innerHTML = INHALT.opt(); };
  $('neu').onclick = () => { $('neunr').textContent = platz; $('neufrage').hidden = false; $('neufrage').scrollIntoView({ block: 'nearest' }); }; $('neunein').onclick = () => { $('neufrage').hidden = true; };
  $('neuja').onclick = () => { const t = S.ton, o = S.opt; S = leerS(S.gen + 1); S.ton = t; S.opt = o; inselLaden(); sichern(true); neuRechnen(); tafel('buch', false); Plan.start(S, waehle); waehle(null); vorrat(); W = losfahren(0); zeig('titel'); titelText(); };
  $('meere').onclick = e => { const b = e.target.closest('[data-see]'); if (b) { S.see = +b.dataset.see; vorrat(); sichern(); } };
  $('tipp').onclick = () => { if (!FREI.length) return; const F = [...FREI].sort((a, b) => a.et - b.et); let i = F.findIndex(n => n.id === wahlK); i = (i + 1) % F.length; waehle(F[i].id, false, true); };
  $('rein').onclick = () => Plan.zoom(1.35); $('raus').onclick = () => Plan.zoom(1 / 1.35); $('ganz').onclick = () => { waehle(null); Plan.ganz(); };

  // --- Aquarium
  function aquarium() { tafel('buch', false); neuRechnen(); document.body.classList.remove('tief'); Aqua.start(S, Math.min(4, S.see === 5 ? 4 : S.see % 4)); T.clear(); stockLos(); $('fischinfo').innerHTML = finger ? 'Geh mit dem Joystick spazieren. Tippe Fische an.' : 'Geh mit dem Joystick oder den Pfeiltasten spazieren. Klicke Fische an.'; zeig('aqua'); Bild.groesse(); }
  function aquaTipp(e) { tonAn(); const a = Aqua.tippe(e.clientX, e.clientY); if (a) { const r = S.rek[a.i]; $('fischinfo').innerHTML = `<b>${a.name}</b> ${zahl(S.album[a.i])}-mal gefangen${r ? `, der größte war ${r} cm lang${r >= a.gr * .9 ? ', ein Prachtexemplar' : ''}` : ''}.`; zupf(stufe(6 + a.i % 7), .1, .5); } }
  $('aquazu').onclick = () => zurKarte();

  // --- Hauptschleife
  let vorher = 0;
  function bildlauf(jetzt) {
    requestAnimationFrame(bildlauf); const dt = Math.min(.05, (jetzt - vorher) / 1000 || 0); if (bild === 'fahrt' && !halt) Bild.messen(jetzt - vorher); vorher = jetzt; if (!dt) return;
    kapelle(bild === 'karte' ? dt * .5 : dt); if (bild === 'karte') { Plan.zeichne(dt); return; } if (bild === 'aqua') { let x = stock.x; for (const t of T) x += RICHT[t][0]; if (stock.id === null) knaufBild(klem(x, -1, 1), 0); Bild.aqua(dt, klem(x, -1, 1)); return; }
    if (bild === 'insel') { Bild.insel(dt, { oben: $('insel').firstElementChild.offsetHeight, unten: $('insel').lastElementChild.offsetHeight, nacht: inselN }); return; }
    if (bild === 'titel') { W.b.x = W.s.hafenR * 1.72 + Math.sin(jetzt / 2600) * 5; W.b.y = W.s.hafenR * 1.37 + Math.sin(jetzt / 1900) * 3; W.b.a = -.25 + Math.sin(jetzt / 2300) * .06; Bild.zeichne(W, dt, { titel: innerHeight * (innerHeight < 700 ? .06 : -.03) }); return; }
    if (halt) return;
    if (!W.fertig) {
      const q = lenken(); if (stock.id === null) knaufBild(q.x, q.y); q.boe = taste.boe && !W.angel; q.tipp = taste.tipp; taste.boe = taste.tipp = false; const n = dt > .026 ? 2 : 1; for (let i = 0; i < n; i++) { schritt(W, dt / n, q); q.boe = q.tipp = false; }
      for (const e of W.ev) { Bild.ereignis(W, e); klang(e); if (T0[e.t] && !(e.t === 'fest' && e.licht) && !(['wal', 'zug', 'scheu', 'druck'].includes(e.t) && EINMAL.has(e.t))) hin(T0[e.t]); if (e.t === 'auftauchen') hin(W.tief ? 'Der Akku ist leer, es geht nach oben.' : 'Die Luft ist knapp, es geht nach oben.'); if (e.t === 'fest' && e.licht) hin('Vier Laternen brennen: 10 Sekunden alles doppelt!'); if (e.t === 'laden') setTimeout(ladenAuf, 60); if (e.t === 'entdeckt') hin(`<b>${e.i.name}.</b> ${FERNART.find(a => a.id === e.i.fern).text}`); if (e.t === 'morgen') { abholen(); hin(e.n === 2 ? 'Guten Morgen! Ein Kahn hat deine Ladung nach Hause gebracht.' : `Guten Morgen! Tag ${e.n} auf See.`); } if (e.t === 'medaille') hin(`<b>${MEDN[e.m - 1]}!</b>${e.m < 3 ? ` Für ${MEDN[e.m]} brauchst du ${W.ritt.ziel[e.m]}.` : ''}`); if (e.t === 'angel') hin(`<b>${e.a.name}</b>, ${e.cm} cm${e.pracht ? '. <b>Ein Prachtexemplar!</b>' : e.rek ? '. Neuer Rekord!' : ''}`); if (e.t === 'herz') { const w = WESEN.find(x => x.id === e.id); hin(e.n >= HERZEN ? `<b>${w.name}</b> und du seid jetzt Freunde!` : `<b>${w.name}</b> mag dich. ${e.n} von ${HERZEN} Herzen.`); } if (e.t === 'hilfe' && !EINMAL.has('hilfe')) hin(`<b>${WESEN.find(x => x.id === e.id).name}</b> kommt vorbei und hilft dir.`); if (e.t === 'edda') hin(S.edda ? 'Edda winkt dir aus der Tür zu.' : '„Ida hat gesagt, dass du kommst“, sagt Edda. „Schuhe bitte ausziehen.“'); EINMAL.add(e.t); if (e.t === 'art') hin(`Neu im Album: <b>${e.a.name}</b>`); if (e.t === 'auftrag') hin(`Auftrag erledigt! <b>+${e.a.taler + W.s.taler} Taler</b>`); if (e.t === 'ende') setTimeout(ankommen, 750); } W.ev.length = 0;
      if (hinT > 0) { hinT -= dt; if (hinT <= .35) $('hinweis').classList.remove('an'); } else if (HIN.length) { const t = HIN.shift(); $('hinweis').innerHTML = t; $('hinweis').classList.add('an'); hinT = 2.2 + t.length * .035; }
      hudT -= dt; if (hudT <= 0) { hudT = .1; hud(); }
    } else W.b.v *= .96;
    Bild.zeichne(W, dt, { reich: !W.fertig });
  }
  function start(d) {
    let n = 1; try { n = +localStorage.getItem(MERK) || 1; } catch { } if (d && d.S) n = d.platz || 1; merke(PLAETZE.includes(n) ? n : 1); const l = lokal(); if (gueltig(l)) S = ganz(l); if (d && gueltig(d.S) && neuer(d.S, S)) S = ganz(d.S); wendeAn(); inselLaden(); neuRechnen(); Plan.start(S, waehle); W = losfahren(titelSee()); titelText(); vorrat();
    if (d && d.bild === 'karte' && S.fahrten) zurKarte(); Bild.zeichne(W, 0, { sofort: 1, titel: innerHeight * (innerHeight < 700 ? .06 : -.03) }); requestAnimationFrame(bildlauf); konto();
  }
  const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => { // Läuft gerade eine Fahrt, geht ihre Ladung bei einem Update nicht verloren
    const s = JSON.parse(JSON.stringify(S)); if (bild === 'fahrt' && W && !W.fertig) verbuche(s, W); return { S: s, platz, bild: bild === 'titel' ? 'titel' : 'karte' }; });
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
  if (location.hostname === 'localhost') window.__boot = { get S() { return S; }, get W() { return W; }, set(d) { uebernimm(d); }, zeiger: probe = { da: false, x: 0, y: 0 }, T, stock, get platz() { return platz; }, get INSEL() { return INSEL; }, get ZIELE() { return ZIELE; } };
}
