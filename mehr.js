'use strict';
// Meereswesen, besondere Fahrten, Einzelstücke, Bootsteile und die Dorfkapelle
const HERZEN = 5;
const WESEN = [
  { id: 'tintje', name: 'Tintje', art: 'Riesenkrake', see: 0, hilfe: 'Angelt dir ab und zu Treibgut aus dem Wasser.', z: ['Acht Arme winken gleichzeitig. Du weißt nicht, welchem du zurückwinken sollst.', 'Tintje sortiert Planken nach Farbe. Es gibt nur eine Farbe.', 'Heute hat Tintje dir die Schuhe zugebunden. Auch die der Katze.', 'Ein Arm hält jetzt immer dein Ruder. Nur so, zum Festhalten.', 'Tintje hat ein Bild gemalt: ein kleines Boot, zweimal so groß wie alles andere.'] },
  { id: 'moos', name: 'Oma Moos', art: 'Uralte Schildkröte', see: 1, hilfe: 'Bringt dir Perlen mit.', z: ['Du wolltest gerade an einer Insel anlegen. Die Insel hat geblinzelt.', 'Auf ihrem Rücken wachsen drei Palmen. Die mittlere kitzelt.', 'Oma Moos erzählt von früher. Früher war gestern vor dreihundert Jahren.', 'Sie nennt dich jetzt „Kindchen“. Die Katze nennt sie „junger Mann“.', 'Für dich hält sie einen Platz frei, gleich neben den Palmen. Mit Blick aufs Meer.'] },
  { id: 'zapf', name: 'Zapf', art: 'Narwal', see: 2, hilfe: 'Stupst Bernstein nach oben und knackt Eisschollen.', z: ['Ein langes Horn ragt aus dem Wasser und tut so, als wäre es ein Pfosten.', 'Zapf hat Schluckauf. Bei jedem Hicks piekst er ein Loch ins Eis.', 'Er trägt einen Schneeball auf dem Horn spazieren. Er ist sehr stolz darauf.', 'Heute hing deine verlorene Mütze am Horn. Frisch gewaschen.', 'Zapf hat dir ein Fenster ins Eis gebohrt. Darunter winken alle seine Vettern.'] },
  { id: 'nox', name: 'Nox', art: 'Nachtrochen', see: 3, hilfe: 'Trägt dich ein Stück und lässt es Sterne regnen.', z: ['Unter dir zieht ein Stück Nachthimmel vorbei. Es hat einen Schwanz.', 'Nox fliegt lieber, als er schwimmt. Den Unterschied hat ihm nie jemand erklärt.', 'Auf seinem Rücken fehlt ein Stern. Er sagt, er habe ihn verliehen.', 'Wenn Nox gähnt, wird es kurz dunkler. Dann entschuldigt er sich.', 'Der fehlende Stern ist wieder da. Er sieht genauso aus wie deine Laterne.'] },
  { id: 'fauch', name: 'Fauch', art: 'Wolkendrache', see: 4, hilfe: 'Pustet dir Morgenlicht zu.', z: ['Eine Wolke hat geniest. Seitdem weißt du, dass es keine Wolke ist.', 'Fauch kann Feuer spucken. Meistens kommen Seifenblasen.', 'Er hütet einen Schatz: elf Knöpfe und ein Löffel. Du durftest zählen helfen.', 'Heute hat er deinen Tee warm gepustet. Ganz vorsichtig.', 'Im Schatz liegen jetzt zwölf Knöpfe. Der neue ist von deiner Jacke.'] },
  { id: 'brumm', name: 'Opa Brumm', art: 'Laternenfisch', see: 5, hilfe: 'Lockt Tiefenlicht zu dir.', z: ['Erst sah es aus wie eine Straßenlaterne. Dann hat sie „Moin“ gesagt.', 'Opa Brumm liest die Zeitung von 1911. Er will nicht wissen, wie es ausgeht.', 'Seine Zähne sehen schlimm aus. Er benutzt sie nur zum Nüsseknacken.', 'Er brummt ein Lied. Edda sagt, es ist dasselbe, das sie im Dorf spielen.', 'Opa Brumm hat seine Laterne gedimmt, damit du besser schlafen kannst.'] }
];
const freund = (w, id) => (w[id] || 0) >= HERZEN;

// Besondere Fahrten: eigene Regel, eigene Zählung. ziel = Bronze, Silber, Gold
const RITTE = [
  { id: 'tore', name: 'Regatta', fl: 'regatta', was: 'tor', eh: 'Tore', dauer: 40, icon: 'pokal', text: 'Fahr durch die Bojentore, eins nach dem anderen. Die ersten 20 schenken dir je eine Sekunde.', ziel: [25, 42, 60] },
  { id: 'nebel', name: 'Dichter Nebel', fl: 'regatta', was: 'ware', eh: 'Funde', dauer: 45, icon: 'nebel', text: 'Du siehst kaum über den Bug hinaus. Finde so viel Treibgut wie möglich.', ziel: [150, 320, 560] },
  { id: 'solo', name: 'Nur du und das Boot', fl: 'regatta', was: 'ware', eh: 'Funde', dauer: 45, icon: 'segel', text: 'Keine Möwen, keine Beiboote, keine Otter. Wie viel Treibgut schaffst du allein?', ziel: [120, 260, 480] },
  { id: 'takt', name: 'Schneller Takt', fl: 'kette', was: 'kette', eh: 'im Rhythmus', dauer: 45, icon: 'note', text: 'Der Rhythmus reißt doppelt so schnell ab. Halte ihn trotzdem.', ziel: [60, 160, 320] },
  { id: 'zug', name: 'Großer Fischzug', fl: 'netz', was: 'schwarm', eh: 'Schwärme', dauer: 45, icon: 'f', text: 'Das Meer ist voller Schwärme, und sonst treibt nichts darin.', ziel: [12, 24, 34] },
  { id: 'nacht', name: 'Nur Nacht', fl: 'nacht', was: 'stern', eh: 'Sterne', dauer: 30, icon: 'mond', text: 'Die Sonne macht heute frei. Sammle Sterne, 30 Sekunden lang.', ziel: [12, 40, 70] },
  { id: 'strom', name: 'Reißende Strömung', fl: 'strom', was: 'bern', eh: 'Bernsteine', dauer: 45, icon: 'strom', text: 'Drei Strömungen ziehen mit aller Kraft. Sie sind voller Bernstein.', ziel: [40, 70, 95] },
  { id: 'eis', name: 'Eiszeit', fl: 'jahr', was: 'scholle', eh: 'Schollen', dauer: 45, icon: 'flocke', text: 'Alles ist zugefroren. Knack so viele Eisschollen, wie du kannst.', ziel: [14, 28, 40] },
  { id: 'tief', name: 'Ein Atemzug', fl: 'tauch', was: 'tief', eh: 'Funde', dauer: 45, icon: 'helm', text: 'Ein einziger Tauchgang ohne Luftblasen. Bring mit, was du greifen kannst.', ziel: [10, 14, 18] },
  { id: 'angel', name: 'Angelabend', fl: 'angel', was: 'cm', eh: 'cm', dauer: 40, icon: 'angel', text: 'Überall große Schatten. Gezählt wird die Länge aller Fische zusammen.', ziel: [350, 600, 900] }
];
const MEDN = ['Bronze', 'Silber', 'Gold'];
const medaille = (r, n) => r.ziel.filter(z => n >= z).length;
const medSumme = m => RITTE.reduce((a, r) => a + (m[r.id] || 0), 0);

// Einzelstücke von Kapitänin Zimt, bezahlt mit Talern
const KURIOS = [
  { id: 'uhr', name: 'Uhr ohne Zeiger', icon: 'kalender', eff: [['day', 3]], preis: 55, text: 'Sie geht immer richtig.' },
  { id: 'buddel', name: 'Buddelschiff', icon: 'flasche', eff: [['vAll', 12]], preis: 65, text: 'Darin fährt ein noch kleineres Boot.' },
  { id: 'nadel', name: 'Verliebter Kompass', icon: 'kompass', eff: [['spd', 8]], preis: 65, text: 'Er zeigt immer nach Hause.' },
  { id: 'muschel', name: 'Rauschende Muschel', icon: 'p', eff: [['vP', 60]], preis: 60, text: 'Das Meer am anderen Ende hört auch zu.' },
  { id: 'auge', name: 'Glasauge', icon: 'kreis', eff: [['rad', 10]], preis: 75, text: 'Es zwinkert nur bei Vollmond.' },
  { id: 'kanne', name: 'Kanne mit zwei Tüllen', icon: 'tasse', eff: [['gl', 15]], preis: 65, text: 'Praktisch, wenn man es eilig hat, gemütlich zu sein.' },
  { id: 'udo', name: 'Laterne mit Glühwurm', icon: 'laterne', eff: [['nig', 2]], preis: 75, text: 'Er heißt Udo.' },
  { id: 'seide', name: 'Netz aus Spinnenseide', icon: 'netz', eff: [['cat', 25]], preis: 65, text: 'Die Spinne lässt grüßen.' },
  { id: 'zahn', name: 'Backenzahn eines Wals', icon: 'wal', eff: [['wag', 60]], preis: 70, text: 'Er hat ihn freiwillig hergegeben.' },
  { id: 'feder', name: 'Riesige Möwenfeder', icon: 'moewe', eff: [['gus', 30]], preis: 60, text: 'Die Möwe dazu möchtest du nicht treffen.' },
  { id: 'wuerfel', name: 'Würfel mit sieben Seiten', icon: 's', eff: [['crt', 5]], preis: 90, text: 'Die siebte Seite findet man nur, wenn man nicht hinsieht.' },
  { id: 'spieluhr', name: 'Rostige Spieluhr', icon: 'note', eff: [['cmb', 20]], preis: 75, text: 'Sie kann ein halbes Lied.' },
  { id: 'tatze', name: 'Bernstein mit Pfotenabdruck', icon: 'a', eff: [['vA', 60]], preis: 70, text: 'Deine Katze tut, als wüsste sie von nichts.' },
  { id: 'glasstern', name: 'Stern im Marmeladenglas', icon: 's', eff: [['vS', 60]], preis: 85, text: 'Bitte nicht aufschrauben.' }
];

// Dein Boot: nur fürs Auge. frei = [Bedingung, Zahl], null heißt von Anfang an dabei
const TEILE = {
  rumpf: { titel: 'Rumpf', L: [
    { id: 'rot', name: 'Himbeerrot', f: ['#d62b55', '#9c1c3e'] }, { id: 'blau', name: 'Hafenblau', f: ['#2b7fb8', '#1a5680'] }, { id: 'gruen', name: 'Seegrün', f: ['#3b9a6a', '#246a47'] },
    { id: 'gelb', name: 'Dottergelb', f: ['#f2b632', '#b98212'], frei: ['fahrten', 25] }, { id: 'weiss', name: 'Kreideweiß', f: ['#f4f1e8', '#b9b4a4'], frei: ['arten', 15] }, { id: 'lila', name: 'Fliederlila', f: ['#9a6bc9', '#684391'], frei: ['taler', 20] },
    { id: 'moos', name: 'Moosgrün', f: ['#7f9a3c', '#566a22'], frei: ['freund', 'moos'] }, { id: 'nacht', name: 'Nachtblau', f: ['#2c3270', '#191c47'], frei: ['freund', 'nox'] }, { id: 'rosa', name: 'Wolkenrosa', f: ['#f598b4', '#c5617f'], frei: ['freund', 'fauch'] }, { id: 'gold', name: 'Gold', f: ['#ffcf4a', '#c98a12'], frei: ['gold', 5] }] },
  segel: { titel: 'Segel', L: [
    { id: 'streifen', name: 'Streifen' }, { id: 'uni', name: 'Schlicht' }, { id: 'punkte', name: 'Punkte' },
    { id: 'karo', name: 'Flickenteppich', frei: ['bau', 8] }, { id: 'fisch', name: 'Fischgräte', frei: ['arten', 30] }, { id: 'sonne', name: 'Aufgehende Sonne', frei: ['medaillen', 6] },
    { id: 'herz', name: 'Herz', frei: ['freunde', 1] }, { id: 'sterne', name: 'Sternenhimmel', frei: ['taler', 30] }, { id: 'regenbogen', name: 'Regenbogen', frei: ['medaillen', 15] }, { id: 'karte', name: 'Alte Seekarte', frei: ['ende', 1] }] },
  wimpel: { titel: 'Schmuck', L: [
    { id: 'kein', name: 'Ohne' }, { id: 'wimpel', name: 'Wimpel' }, { id: 'blumen', name: 'Blumenkästen', frei: ['fahrten', 40] },
    { id: 'lichter', name: 'Lichterkette', frei: ['taler', 25] }, { id: 'girlande', name: 'Wimpelkette', frei: ['medaillen', 10] }, { id: 'katzenflagge', name: 'Katzenflagge', frei: ['briefe', 12] }, { id: 'ballon', name: 'Luftballons', frei: ['kurios', 7] }] },
  figur: { titel: 'Galionsfigur', L: [
    { id: 'keine', name: 'Ohne' }, { id: 'fisch', name: 'Fisch', frei: ['arten', 8] }, { id: 'moewe', name: 'Möwe', frei: ['briefe', 6] },
    { id: 'stern', name: 'Stern', frei: ['taler', 25] }, { id: 'krake', name: 'Kleine Krake', frei: ['freund', 'tintje'] }, { id: 'einhorn', name: 'Narwalhorn', frei: ['freund', 'zapf'] }, { id: 'krone', name: 'Krone', frei: ['gold', 10] }, { id: 'tasse', name: 'Teetasse', frei: ['ende', 3] }] }
};
const TEILTEXT = { fahrten: n => `Ab ${n} Fahrten`, arten: n => `Ab ${n} Fischarten`, taler: n => `${n} Taler`, freund: n => `Freundschaft mit ${WESEN.find(w => w.id === n).name}`, freunde: n => n > 1 ? `${n} befreundete Meereswesen` : 'Ein befreundetes Meereswesen', gold: n => `${n} Goldmedaillen`, medaillen: n => `${n} Medaillen`, bau: n => `${n} Ausbaustufen im Dorf`, briefe: n => `${n} Briefe`, ende: n => ['', 'Idas Leuchtturm brennt', 'Der erste Morgen', 'Drei Tassen'][n], kurios: n => `${n} Einzelstücke` };

// Die Dorfkapelle: Reihenfolge wie auf der Seekarte
const KAPELLE = [
  { fl: 'm1', id: 'akk', name: 'Hinnerk', inst: 'Akkordeon' }, { fl: 'm2', id: 'glock', name: 'Mimi', inst: 'Glockenspiel' }, { fl: 'm3', id: 'bass', name: 'Ole', inst: 'Kontrabass' }, { fl: 'm4', id: 'tromm', name: 'Jonte', inst: 'Trommel' },
  { fl: 'm5', id: 'git', name: 'Piet', inst: 'Gitarre' }, { fl: 'm6', id: 'harfe', name: 'Juna', inst: 'Harfe' }, { fl: 'm7', id: 'floete', name: 'Frau Krause', inst: 'Flöte' }, { fl: 'm8', id: 'geige', name: 'Berta', inst: 'Geige' }, { fl: 'chor', id: 'chor', name: 'Alle zusammen', inst: 'Gesang' }
];
