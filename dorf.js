'use strict';
// Dorf, Mannschaft, Fischalbum, Jahreszeiten und Aufträge: alles, was nicht auf der Seekarte liegt.
const BAU = [
  { id: 'baeck', name: 'Bäckerei', icon: 'sonne', eff: [['day', 2]], text: 'Mimis Proviant hält länger wach.', preis: 4 },
  { id: 'markt', name: 'Marktplatz', icon: 'w', eff: [['vW', 25]], text: 'Hier findet jede Planke ein Zuhause.', preis: 5 },
  { id: 'halle', name: 'Fischhalle', icon: 'f', eff: [['vF', 25]], text: 'Ole ruft die Preise aus, bis man sie auf der Insel nebenan hört.', preis: 5 },
  { id: 'werk', name: 'Werkstatt', icon: 'segel', eff: [['spd', 4]], text: 'Frisch geschmierte Rollen, straffe Seile.', preis: 6 },
  { id: 'linse', name: 'Neue Leuchtturmlinse', icon: 'turm', eff: [['rad', 6]], text: 'Wer weiter sieht, greift auch weiter.', preis: 6 },
  { id: 'gast', name: 'Gasthaus', icon: 'tasse', eff: [['aul', 5]], text: 'Bei Berta spricht sich herum, wer hilft.', preis: 7 },
  { id: 'juwel', name: 'Schmuckladen', icon: 'p', eff: [['vP', 25], ['vA', 25]], text: 'Juna fasst Perlen und Bernstein in Silber.', preis: 7 },
  { id: 'stube', name: 'Kartenstube', icon: 'kompass', eff: [['vAll', 8]], text: 'Frau Krause zeichnet jede deiner Fahrten nach.', preis: 8 }
];
const BAUMAX = 3, bauPreis = (b, l, r) => Math.max(1, Math.round(b.preis * [1, 2.2, 4.6][l] * r));

const TIERE = [
  { id: 'krabbe', fl: 'crew', name: 'Krabbe Zwick', eff: [['rad', 20]] },
  { id: 'papagei', fl: 'papagei', name: 'Papagei Pauline', eff: [['cmt', 50], ['cmb', 15]] },
  { id: 'schild', fl: 'schild', name: 'Schildkröte Trude', eff: [['day', 8], ['spd', -8]] },
  { id: 'pelikan', fl: 'pelikan', name: 'Pelikan Bodo', eff: [['mF', 50]] },
  { id: 'pinguin', fl: 'pinguin', name: 'Pinguin Frack', eff: [['spd', 15]] },
  { id: 'pferd', fl: 'pferd', name: 'Seepferdchen Kringel', eff: [['mA', 60], ['cus', 30]] },
  { id: 'eule', fl: 'eule', name: 'Eule Schuhu', eff: [['nig', 5], ['mS', 50]] },
  { id: 'wasch', fl: 'wasch', name: 'Waschbär Momo', eff: [['mW', 40], ['tal', 1]] }
];

const SAISON = ['Frühling', 'Sommer', 'Herbst', 'Winter'];
// Name | Bedingung | Form | Hauptfarbe | Zweitfarbe | Muster. Je 15 Arten für vier Meere und die Tiefe.
const ARTEN = `Kichersprotte||schlank|#5fa8c9|#dff3f7|bauch
Butterhering||schlank|#e8c14f|#fff3c4|streifen
Kaimakrele||schlank|#3f7f8f|#1f4e5c|streifen
Pantoffelflunder||flach|#b98a5a|#e8cba0|punkte
Krümelbarsch||rund|#d98a4a|#f7d7a8|punkte
Sockenaal||aal|#7d6bb0|#f0e4ff|streifen
Regentänzer|regen|hoch|#4f8fd0|#cfe6ff|punkte
Pfützenhecht|regen|hai|#5c8a6a|#cfe6c8|punkte
Abendrotfeder|gold|hoch|#e8674a|#ffc98a|streifen
Kaminkarpfen|gold|rund|#c14f3a|#f5a25a|bauch
Nachtwächteraal|nacht|aal|#2f3c78|#ffe07a|punkte
Kissenrochen|nacht|flach|#6a5fa8|#c9c0f2|bauch
Wrackbarsch|tauch|rund|#6b7a72|#a8c0a0|streifen
Blütenkärpfling|s0|rund|#f29ab8|#fff0f5|punkte
Hafenkönig|selten|hai|#d62b55|#ffd95a|streifen
Zuckerfisch||rund|#ff9ec4|#fff|bauch
Fächerfisch||hoch|#ffb03a|#fff2c0|streifen
Mandarinchen||rund|#ff8a2a|#ffd08a|punkte
Papageibarsch||schlank|#2fb58a|#ffd95a|streifen
Limettenlippe||schlank|#a6d13a|#f3ffd0|bauch
Streifenclown||rund|#ff6a3a|#fff|streifen
Platzregenfisch|regen|schlank|#3a78c9|#a8d8ff|punkte
Tropfenfalter|regen|hoch|#57c4d9|#eafcff|punkte
Glutflosse|gold|schlank|#e0482f|#ffb35a|bauch
Aprikosenbarsch|gold|rund|#ffa765|#ffe3c2|streifen
Laternchen|nacht|rund|#273a70|#ffe58c|punkte
Mondschleier|nacht|flach|#b9c6f0|#fff|bauch
Höhlengrundel|tauch|aal|#c9a58a|#fff0df|punkte
Sonnenbarsch|s1|hoch|#ffd23a|#ff8a3a|streifen
Korallenkaiser|selten|hoch|#e0386f|#7fe0d0|streifen
Frostsprotte||schlank|#9cc9e0|#fff|bauch
Eisdorsch||schlank|#6f94b0|#dcebf5|punkte
Wollhai||hai|#a9a3b8|#efeaf7|bauch
Schalfisch||aal|#d0506a|#ffe0e6|streifen
Kandiszander||schlank|#c98a4f|#fff0d8|streifen
Zipfelmützenbarsch||hoch|#4a7fb8|#e0504f|bauch
Graupelbarsch|regen|rund|#8a98a8|#e8eef5|punkte
Schneeregenforelle|regen|schlank|#7ab0a8|#ffd0d8|punkte
Kupferlachs|gold|schlank|#c9683a|#f7c08a|bauch
Kerzenhecht|gold|hai|#d9a03a|#fff0b8|streifen
Polarlichtaal|nacht|aal|#2fae8a|#b98cff|streifen
Schlummerhai|nacht|hai|#4a5890|#c8d0f5|bauch
Eishöhlenwels|tauch|flach|#5f8a9a|#d8f2f7|punkte
Winterkarpfen|s3|rund|#e6eff5|#d62b55|bauch
Walrossbart|selten|flach|#8a5f4a|#f5e6d0|streifen
Funkelhering||schlank|#7a8cf0|#fff|punkte
Kometenschweif||aal|#f0a03a|#fff0c0|bauch
Milchstraßenstint||schlank|#c9c4f0|#7a6ad0|punkte
Planetenbarsch||rund|#d98a6a|#ffe0b0|streifen
Satellitchen||hoch|#8a9ab0|#ffd95a|punkte
Staubrochen||flach|#a890c8|#f0e4ff|punkte
Meteormakrele|regen|schlank|#5a4a78|#ff8a4a|streifen
Wolkenwels|regen|flach|#b8c4d8|#fff|bauch
Dämmerdrache|gold|aal|#d9507a|#ffb85a|streifen
Sonnenwendfisch|gold|rund|#ffc03a|#ff7a4a|punkte
Schwarzmondaal|nacht|aal|#2a2450|#b9b0ff|punkte
Traumfänger|nacht|hoch|#6fa8e8|#ffd0f0|streifen
Kratergrundel|tauch|rund|#8a8098|#d8d0e8|punkte
Blätterrochen|s2|flach|#c8642a|#f5c04a|streifen
Idas Goldfisch|selten|rund|#ffb52a|#fff3b8|bauch
Glimmersprotte||schlank|#2f6f86|#8ff5e0|punkte
Nachttischlampe||rund|#3a4a86|#ffe27a|bauch
Glasguppy||hoch|#a9d6e0|#e8fffb|bauch
Schraubenbarsch||rund|#7a8a94|#d9a55a|streifen
Daunenaal||aal|#c9c2e0|#fff|bauch
Schattenflunder||flach|#33405e|#6a7aa8|punkte
Taschenlampenhecht|mitte|hai|#3f5a6e|#fff0a0|streifen
Tintenkleckser|mitte|hoch|#4a3a8a|#b98cff|punkte
Zahnfeefisch|mitte|rund|#e39ac0|#fff|streifen
Mondsteinbarsch|mitte|schlank|#8fa8d8|#eaf2ff|streifen
Gähnender Aal|grund|aal|#2a5a5a|#7fe0b8|punkte
Kronleuchterrochen|grund|flach|#6a4a9a|#ffd95a|punkte
Grundelgroßvater|grund|hai|#6e6050|#cbb898|bauch
Kaminglutfisch|grund|hoch|#c9432a|#ffb35a|streifen
Eddas Untermieter|selten|rund|#18a89a|#ffd95a|streifen`.split('\n').map((z, i) => { const [name, bed, form, c1, c2, mu] = z.split('|'); return { i, name, bed, form, c1, c2, mu, see: Math.floor(i / 15) }; });
const BEDT = { regen: 'Beißt nur bei Regen', gold: 'Beißt in der Goldenen Stunde', nacht: 'Beißt nur nachts', tauch: 'Lebt tief unten an Tauchstellen', selten: 'Sehr selten', s0: 'Nur im Frühling', s1: 'Nur im Sommer', s2: 'Nur im Herbst', s3: 'Nur im Winter', mitte: 'Ab 100 Metern Tiefe', grund: 'Ab 180 Metern Tiefe' };
const seiten = al => [0, 1, 2, 3, 4].filter(s => ARTEN.slice(s * 15, s * 15 + 15).every(a => al[a.i])).length;

// Größte mögliche Länge einer Art in cm. Ab 90 % davon ist ein Fang ein Prachtexemplar.
const GROSS = { schlank: 62, rund: 74, hoch: 58, aal: 126, flach: 112, hai: 178 }; for (const a of ARTEN) a.gr = Math.round(GROSS[a.form] * (.7 + (a.i * 37 % 60) / 100));
const pracht = rek => ARTEN.filter(a => (rek[a.i] || 0) >= a.gr * .9).length, artSee = nr => nr === 5 ? 4 : nr % 4;
// Welche Art ging ins Netz? Noch fehlende Arten kommen etwas öfter.
function zieheArt(W, tauch) {
  const see = artSee(W.seeNr), da = W.album || {}, L = [];
  for (const a of ARTEN) { if (a.see !== see) continue; let g = 0; if (tauch) g = a.bed === 'tauch' ? 1 : 0; else if (!a.bed) g = 10; else if (a.bed === 'selten') g = .5 * W.s.artG; else if (a.bed === 'regen' ? W.regen > 0 : a.bed === 'gold' ? W.gold : a.bed === 'nacht' ? W.nacht : a.bed === 'mitte' ? W.b.y > 1000 : a.bed === 'grund' ? W.b.y > 1800 : a.bed[0] === 's' && W.saison === +a.bed[1]) g = 9; if (g) L.push([a, da[a.i] ? g : g * (1 + W.s.artG)]); }
  let r = W.rnd() * L.reduce((q, x) => q + x[1], 0); for (const [a, g] of L) { r -= g; if (r <= 0) return a; } return null;
}

// Aufträge richten sich nach dem, was du zuletzt geschafft hast (D = Durchschnitt deiner Fahrten)
const AUFTEXT = {
  ware0: 'Hinnerk flickt seinen Zaun und braucht {n} Planken.', ware1: 'Mimi stapelt ihre Brötchen in {n} Kisten.', ware2: 'Berta sucht {n} Fässer für den Apfelsaft.', ware3: 'Frau Krause braucht {n} Truhen für das Schultheater.', ware4: 'Das Heimatmuseum wünscht sich {n} Galionsfiguren.',
  fisch0: 'Ole brät heute {n} Sprotten für alle.', fisch1: 'Berta kocht Suppe aus {n} Makrelen.', fisch2: 'Das Dorffest braucht {n} Thunfische.', fisch3: 'Jonte malt {n} Mondfische und will sie vorher sehen.', fisch4: 'Frau Krause zählt mit der Klasse {n} Sternenrochen.',
  perle: 'Juna bastelt Ohrringe aus {n} Perlen.', bern: 'Oma Grete hängt {n} Stück Bernstein ins Fenster.', stern: 'Jonte wünscht sich {n} Sterne fürs Kinderzimmer.', gabe: 'Piet hat Post für {n} Inselbesuche. Leg dort an, wo die Fahne weht.',
  kette: 'Die Dorfkapelle übt. Halte den Rhythmus bis {n}.', wal: 'Die Schulklasse will wissen, wie es dem Wal geht. Begleite ihn.', tauch: 'Ole hat seine Brille im Meer verloren. Mach einen Tauchgang.', heim: 'Mimi backt Zimtschnecken. Sei zum Feierabend am Heimathafen.'
};
const AUFKURZ = { ware0: 'Planken', ware1: 'Kisten', ware2: 'Fässer', ware3: 'Truhen', ware4: 'Galionsfiguren', fisch0: 'Sprotten', fisch1: 'Makrelen', fisch2: 'Thunfische', fisch3: 'Mondfische', fisch4: 'Sternenrochen', perle: 'Perlen', bern: 'Bernstein', stern: 'Sterne', gabe: 'Inselbesuche', kette: 'Rhythmus', wal: 'Wal begleiten', tauch: 'Tauchgang', heim: 'Abends am Hafen' };
function neuerAuftrag(s, D, schon, rnd = Math.random) {
  const L = []; const m = (t, min) => { if ((D[t] || 0) >= min) L.push([t, 1]); };
  for (let k = 0; k < 5; k++) { m('ware' + k, 3); m('fisch' + k, 3); } m('perle', 3); m('bern', 3); m('stern', 4); m('gabe', 2.5); if (s.fl.kette) m('kette', 10);
  if (s.fl.wal) L.push(['wal', 0]); if (s.fl.tauch) L.push(['tauch', 0]); if (s.fl.glocke) L.push(['heim', 0]); if (!L.length) L.push(['ware0', 1]);
  const F = L.filter(q => !schon.includes(q[0])), [t, menge] = (F.length ? F : L)[Math.floor(rnd() * (F.length || L.length))], h = .45 + rnd() * .5;
  return menge ? { t, z: Math.max(2, Math.round((D[t] || 6) * h)), taler: h > .8 ? 3 : h > .6 ? 2 : 1 } : { t, z: 1, taler: 2 };
}

// Ebbe und Flut: Je größer der Anteil deiner Vorräte an allem je Gesammelten, desto mehr bleibt. Jede weitere Flut bringt etwas weniger.
const FLUTMIN = 4;
function flutGewinn(res, ges, s, flut) { const da = RES.filter(r => ges[r] > 0); if (!da.length) return 0; const teil = da.reduce((a, r) => a + Math.min(1, res[r] / ges[r]), 0) / da.length; return Math.floor(17 * s.flutG * teil / (1 + flut / 70)); }
