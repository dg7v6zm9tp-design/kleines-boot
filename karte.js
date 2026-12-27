'use strict';
// Die Seekarte: alle Skills, Symbole, Flaschenpost. Zeilenformat:
// id | Vorgänger | Name | Symbol | Wirkung (schlüssel:wert je Stufe) | Stufen | Währung(en) | Etappe
const TAU = Math.PI * 2;
const RES = ['w', 'f', 'p', 'a', 's', 'l', 'd'];
const RESN = { w: 'Treibgut', f: 'Fisch', p: 'Perlen', a: 'Bernstein', s: 'Sternlicht', l: 'Morgenlicht', d: 'Tiefenlicht' };
const RESF = { w: '#9a5b2e', f: '#2f74b0', p: '#b0629f', a: '#c96f0c', s: '#6656c9', l: '#d94a7a', d: '#0c8a83' };

const ICON = {
  lupe: 'M10.5 4a6.500 6.500 0 1 1 0 13a6.500 6.500 0 1 1 0-13z M15.500 15.500L20 20',
  regler: 'M4 7h9 M17 7h3 M15 4.500v5 M4 17h3 M11 17h9 M9 14.500v5',
  ziehen: 'M12 4v16 M4 12h16 M9 7l3-3 3 3 M9 17l3 3 3-3 M7 9l-3 3 3 3 M17 9l3 3-3 3',
  ziel: 'M6 21V4 M6 4.500c5-2.500 7 2.500 12 0v8.500c-5 2.500-7-2.500-12 0',
  w: 'M4 7h16v11H4z M4 12.5h16 M9 7v11 M15 7v11',
  f: 'M3 12c3-5 9-6 13-1l4-3v8l-4-3c-4 5-10 4-13-1z M7.5 11h.01',
  p: 'M4 10c1-6 15-6 16 0l-5 8H9z M12 5.6V18 M8 6.6L10.5 18 M16 6.6L13.5 18',
  a: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z M12 17a3 3 0 0 0 3-3',
  s: 'M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z',
  segel: 'M11 3v13H4z M13.5 6l6 10h-6z M3 20h18',
  ruder: 'M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14z M12 2v20 M2 12h20 M5 5l14 14 M19 5L5 19',
  kreis: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z M12 3a9 9 0 0 1 9 9 M12 21a9 9 0 0 1-9-9',
  sonne: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2',
  wind: 'M3 9h11a3 3 0 1 0-3-3 M3 13h15a3 3 0 1 1-3 3 M3 17h7',
  boot: 'M3 14h18l-3 5H6z M12 14V4l6 7h-6',
  katze: 'M5 20v-9L4 5l4 3h8l4-3-1 6v9z M9 13h.01 M15 13h.01 M11 16.5h2',
  netz: 'M4 5h16l-3 12-5 4-5-4z M4 5l13 12 M20 5L7 17 M12 5v16',
  wal: 'M3 13c0-4 4-6 9-6s8 3 8 7c0 3-3 4-7 4H9c-4 0-6-2-6-5z M20 14c1-2 1-4 0-7 M7 12h.01 M9 7c0-2-1-3-3-3',
  delfin: 'M3 16c2-8 10-11 18-7c-3 0-5 1-6 3c-1 4-4 5-9 4z M11 8c0-2 1-4 3-4c0 2 0 3 1 4',
  otter: 'M12 5a7 7 0 0 0-7 7c0 4 3 7 7 7s7-3 7-7a7 7 0 0 0-7-7z M6 8a2 2 0 1 1 2.500-2.500 M18 8a2 2 0 1 0-2.500-2.500 M9 11h.01 M15 11h.01 M10 14h4l-2 2z',
  strom: 'M3 8c3-3 6-3 9 0s6 3 9 0 M3 13c3-3 6-3 9 0s6 3 9 0 M3 18c3-3 6-3 9 0s6 3 9 0',
  insel: 'M3 20c3-4 15-4 18 0z M12 17c0-5 1-7 2-9 M14 8c-3-3-6-2-7 1 M14 8c3-3 6-1 6 2 M14 8c-1-3 1-5 4-5',
  moewe: 'M2 9c4-3 8-1 10 5c2-6 6-8 10-5 M12 14v2',
  flasche: 'M10 2h4v5l3 4v10H7V11l3-4z M10 13.5h4 M10 17h4',
  glocke: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z M10 21h4 M12 5V3',
  regen: 'M6 13a4 4 0 0 1 1-8a5 5 0 0 1 9 1a4 4 0 0 1 2 7z M8 17l-1 3 M13 17l-1 3 M17 17l-1 3',
  bogen: 'M3 18a9 9 0 0 1 18 0 M7 18a5 5 0 0 1 10 0 M11 18a1 1 0 0 1 2 0',
  laterne: 'M8 9h8v10H8z M9 9a3 3 0 0 1 6 0 M12 6V3 M7 21.500h10 M12 12v4',
  turm: 'M9 21l1-12h4l1 12z M9 9h6V6l-3-3-3 3z M3 5l4 1.500 M21 5l-4 1.500 M3 11l4-2 M21 11l-4-2',
  strudel: 'M12 12c1-2 4-1 4 2s-4 5-7 3-4-7-1-10 9-2 11 2',
  note: 'M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0z M9 18V5l10-2v12 M19 15a3 3 0 1 1-6 0a3 3 0 1 1 6 0z',
  kompass: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M15.500 8.500l-2 5-5 2 2-5z',
  hand: 'M4 8h15l-4-4 M20 16H5l4 4',
  bank: 'M3 9.500l9-6 9 6z M5.500 12.500v5 M10 12.500v5 M14 12.500v5 M18.500 12.500v5 M3 20.500h18',
  sparen: 'M5 12.500c0-3.500 3-5.500 7-5.500s7 2 7 5.500c0 2-1 3-2 4V20h-3v-2h-4v2H7v-3.500c-1-1-2-2-2-4z M19 11h2v3h-2.500 M9.500 9.500c1.500-.8 3.500-.8 5 0 M8.500 12h.01 M11 4.500a1.500 1.500 0 1 0 2 0',
  tresor: 'M4 4h16v15H4z M12 8a3.500 3.500 0 1 0 0 7a3.500 3.500 0 1 0 0-7z M12 6.500V8 M12 15v1.500 M15.500 11.500H17 M7 11.500h1.500 M7 19v2 M17 19v2',
  waage: 'M12 4v16 M8 20h8 M5 7h14 M5 7l-3 7c1.500 2 4.500 2 6 0z M19 7l-3 7c1.500 2 4.500 2 6 0z',
  l: 'M12 2c1 5 6 7 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7c2 1 3 2 3.500 4c1-3 1-6 .5-9z M12 20a2.500 2.500 0 0 0 2.500-2.500',
  brett: 'M4 4h16v13H4z M8 17v4 M16 17v4 M7.500 7.500h4v5h-4z M14 8h3 M14 11h3',
  haus: 'M4 11l8-7 8 7 M6 9.500V20h12V9.500 M10 20v-6h4v6',
  taler: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M12 7.500l1.500 3 3 .5-2.200 2.200.5 3.300-2.800-1.500-2.800 1.500.5-3.300L7.500 11l3-.5z',
  helm: 'M12 3a8 8 0 0 0-8 8c0 4 2 6 4 7h8c2-1 4-3 4-7a8 8 0 0 0-8-8z M12 7a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M7 21h10',
  blase: 'M9 9a5 5 0 1 0 0 10a5 5 0 1 0 0-10z M17 4a3 3 0 1 0 0 6a3 3 0 1 0 0-6z M18 15a1.500 1.500 0 1 0 0 3a1.500 1.500 0 1 0 0-3z M6.500 13a3 3 0 0 1 2-2',
  flosse: 'M9 3h5l1 6 5 11H5L8 9z M9 12l-1 7 M12 12v7 M15 12l2 7',
  qualle: 'M4 12a8 8 0 0 1 16 0z M7 12c0 3-2 4-1 8 M12 12c0 3 1 5 0 9 M17 12c0 3 2 4 1 8',
  bluete: 'M12 9.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 1 0 0-5z M12 9.500c-4-6 4-6 0 0z M14.500 11c5-5 7 3 0 1.500z M13.500 14.500c5 5-3 7-1.500 0z M10.500 14.500c-5 5-7-3-.5-1.500z M9.500 11c-6-3-1-8 1.500-1.500z',
  blatt: 'M5 19C4 9 10 4 20 4c0 10-5 16-15 15z M5 19L14 10',
  kuerbis: 'M12 7c-3-2-9 0-9 6s5 8 9 6c4 2 9 0 9-6s-6-8-9-6z M12 7v12 M12 7c0-2 1-3 3-4 M8 7.500c-2 3-2 8 0 11.500 M16 7.500c2 3 2 8 0 11.500',
  eis: 'M8 3h8v11a4 4 0 0 1-8 0z M12 18v4 M10.500 6v7 M13.500 6v7',
  flocke: 'M12 2v20 M3.500 7l17 10 M20.500 7l-17 10 M9 4l3 2 3-2 M9 20l3-2 3 2',
  nebel: 'M3 8h13 M19 8h2 M3 12h4 M10 12h11 M3 16h12 M18 16h3 M7 20h10 M8 4h9',
  kalender: 'M4 5h16v15H4z M4 10h16 M8 3v4 M16 3v4 M8 14h3v3H8z',
  haenge: 'M2 5l3 4c3 9 11 9 14 0l3-4 M5 9h14 M9 15l1-3 M15 15l-1-3',
  pfote: 'M12 12c-3 0-6 4-5 7s4 1 5 1s4 2 5-1s-2-7-5-7z M5 9a1.500 2 0 1 0 .1 0z M9.500 5a1.500 2 0 1 0 .1 0z M14.500 5a1.500 2 0 1 0 .1 0z M19 9a1.500 2 0 1 0 .1 0z',
  herz: 'M12 20C4 14 2 10 4 6.500S10 4 12 8c2-4 6-5 8-1.500S20 14 12 20z',
  album: 'M5 3h14v18H5z M8 3v18 M10.500 12c2-3 4-3 5.500-1l1.500-1v4l-1.500-1c-1.500 2-3.500 2-5.500-1z',
  mond: 'M19 14A8 8 0 1 1 10 4a6.500 6.500 0 0 0 9 10z',
  boje: 'M8 14l2-7h4l2 7z M12 7V4 M10.500 4h3 M5 14h14l-2 4H7z M3 21c2-1.500 4-1.500 6 0s4 1.500 6 0s4-1.500 6 0',
  tasse: 'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M17 10.500h2a2 2 0 0 1 0 5h-2 M8 6c-1-1 1-2 0-3.500 M12.500 6c-1-1 1-2 0-3.500',
  buch: 'M12 6c-2-2-6-2-9-1v14c3-1 7-1 9 1c2-2 6-2 9-1V5c-3-1-7-1-9 1z M12 6v14',
  gans: 'M3 14c4-1 5-5 8-5 M11 9l-3-6c4 1 6 4 7 7 M11 9c1 4 5 6 9 4 M15 10c2-2 4-2 6-1',
  ballon: 'M12 2a7 7 0 0 0-7 7c0 4 4 6 5 8h4c1-2 5-4 5-8a7 7 0 0 0-7-7z M10 17v2 M14 17v2 M9.500 19h5v3h-5z M12 2c-3 4-3 10-1 15 M12 2c3 4 3 10 1 15',
  d: 'M12 2v3 M8 8a5 5 0 0 1 8 0c2 3 0 6-1.500 8h-5C8 14 6 11 8 8z M10 19h4 M11 22h2 M3 9l2 1 M21 9l-2 1 M3.500 16l2-1.500 M20.500 16l-2-1.500',
  angel: 'M4 21L18 3 M18 3c2 4 2 8 1 11 M19 14v2a2.500 2.500 0 0 1-5 0 M7 17l3 2',
  aqua: 'M3 5h18v14H3z M3 9c3-2 6 2 9 0s6-2 9 0 M7 14c2-2 5-2 7 0l2-1.500v3L14 14c-2 2-5 2-7 0z',
  wesen: 'M12 3a6 6 0 0 0-6 6c0 3 2 4 1 7c-1 2-3 2-4 1 M12 3a6 6 0 0 1 6 6c0 3-2 4-1 7c1 2 3 2 4 1 M10 14c0 3-1 5-3 7 M14 14c0 3 1 5 3 7 M10 9h.01 M14 9h.01',
  pokal: 'M7 3h10v6a5 5 0 0 1-10 0z M7 5H3c0 4 2 5 4 5 M17 5h4c0 4-2 5-4 5 M12 14v4 M8 21h8 M10 18h4',
  handel: 'M3 15h18l-3 5H6z M7 15V8h5v7 M12 12h5v3 M9.500 8V3l5 2.500-5 2',
  uboot: 'M3 14c0-3 3-5 8-5s10 2 10 5-5 5-10 5-8-2-8-5z M9 9V5h5v4 M14 5h3 M8 14h.01 M12 14h.01 M16 14h.01',
  akku: 'M4 7h14v10H4z M18 10h3v4h-3 M12 8l-3 4h4l-3 4',
  huelle: 'M12 3l8 3v6c0 5-4 8-8 9c-4-1-8-4-8-9V6z M12 3v18 M4 11h16',
  quelle: 'M4 20c2-1 3-6 5-6h6c2 0 3 5 5 6z M10 11c-2-2 1-3 0-5 M14 11c-2-2 1-4 0-7',
  sonar: 'M12 12h.01 M8.500 15.500a5 5 0 0 1 0-7 M15.500 8.500a5 5 0 0 1 0 7 M5.500 18.500a9 9 0 0 1 0-13 M18.500 5.500a9 9 0 0 1 0 13',
  drohne: 'M8 9h8v7H8z M12 9V5 M8 5h8 M5 11v4 M19 11v4 M10.500 12.500h.01 M13.500 12.500h.01 M10 19h4',
  greif: 'M12 2v7 M8 9h8 M8 9c-4 3-4 7-1 11 M16 9c4 3 4 7 1 11 M7 20l3-2 M17 20l-3-2',
  anker: 'M12 7v14 M12 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4z M4 13c0 5 4 8 8 8s8-3 8-8 M8 10.500h8'
};

const LISTE = `
#Werft
seg1|hafen|Geflicktes Segel|segel|spd:6|3|w|1
rud1|seg1|Leichtes Ruder|ruder|trn:20|2|w|1
rumpf1|seg1|Glatter Rumpf|boot|spd:6|3|w|2
boe|rumpf1|Böe|wind|fl:boe|1|wf|3
boe1|boe|Tiefer Atem|wind|bcd:12|3|f|4
boe2|boe1|Frische Brise|wind|bpw:15|3|p|6
boe3|boe2|Zweite Böe|wind|bn:1|1|a|8
boe4|boe3|Sturmkind|wind|bcd:20|3|a|10
seg2|rumpf1|Zweites Segel|segel|spd:7|3|f|4
rud2|seg2|Messingruder|ruder|trn:25|2|f|4
kiel|seg2|Kupferkiel|boot|spd:7|3|p|6
bbo|kiel|Beiboot|boot|fl:bbo,bb:1|1|wp|6
bbo1|bbo|Längere Riemen|kreis|bbr:25|3|w|7
bbo2|bbo1|Zweites Beiboot|boot|bb:1|1|a|8
bbo4|bbo2|Fleißige Ruderer|kreis|bbr:30|3|a|9
bbo3|bbo2|Drittes Beiboot|boot|bb:1|1|s|11
seg3|kiel|Klippersegel|segel|spd:8|3|a|8
seg4|seg3|Segel aus Mondlicht|segel|spd:8|3|s|10
seg5|seg4|Fliegender Rumpf|boot|mAll:1.5|1|s|12
katz|seg1|Schiffskatze|katze|fl:katze,crt:5|1|w|2
katz1|katz|Warmes Körbchen|katze|crt:2|3|f|3
katz2|katz1|Sardinen zum Frühstück|f|crm:1|3|f|5
katz3|katz2|Kapitänskatze|katze|crt:3|3|p|7
katz5|katz2|Zweite Katze|katze|crt:5|2|a|8
katz4|katz3|Neun Leben|katze|crm:2|3|s|10
#Treibgut
hak1|hafen|Enterhaken|kreis|rad:10|3|w|1
holz1|hak1|Trockenes Holz|w|vW:25|4|w|1
kiste|holz1|Kisten|w|fl:ware2,wk:1|1|w|2
holz2|kiste|Sortierte Ladung|w|vW:30|4|w|3
fass|kiste|Fässer|w|fl:ware3,wk:1|1|wf|4
truhe|fass|Truhen|w|fl:ware4,wk:1|1|wp|6
galion|truhe|Galionsfiguren|w|fl:ware5,wk:1|1|a|9
holz3|holz2|Feines Werkzeug|w|vW:40|4|w|5
holz4|holz3|Edelholz|w|mW:2|1|wp|7
holz5|holz4|Antiquitäten|w|vW:60|4|a|9
holz6|holz5|Schatzkammer|w|mW:2|2|s|11
dicht1|holz1|Treibgutlinie|strom|den:12|4|w|2
dicht2|dicht1|Gezeitenkante|strom|den:12|4|f|4
dicht3|dicht2|Nach dem Sturm|strom|den:15|4|p|7
dicht4|dicht3|Überfluss|strom|den:15|4|a|10
strudel|dicht2|Kleiner Strudel|strudel|fl:strudel,str:1|1|f|5
strudel1|strudel|Sanfter Sog|strudel|stk:25|3|p|7
strudel2|strudel1|Zwillingsstrudel|strudel|str:1|1|a|9
hak2|hak1|Langer Haken|kreis|rad:10|3|w|3
hak3|hak2|Wurfleine|kreis|rad:12|3|f|5
hak4|hak3|Magnetstein|kreis|rad:12|3|a|8
hak5|hak4|Arm der Flut|kreis|rad:15|3|s|11
kette|hak2|Rhythmus|note|fl:kette,cmb:20|1|w|3
kette1|kette|Langer Atem|note|cmt:15|3|f|4
kette2|kette|Takt halten|note|cmb:10|4|w|5
kette3|kette2|Seemannslied|note|cmb:15|4|p|7
kette4|kette3|Refrain|note|cmb:20|4|a|9
kette5|kette4|Endlose Melodie|note|cmb:25|4|s|12
#Fischgründe
netz|hafen|Fischernetz|netz|fl:netz,sch:2|1|w|2
fi1|netz|Engere Maschen|f|vF:25|4|f|2
album|fi1|Fischalbum|album|fl:album|1|f|4
al1|album|Scharfe Augen|album|alg:25|3|f|6
al2|al1|Sammelfieber|f|alb:1|3|p|8
al3|al2|Seltene Gäste|album|alg:40|3|a|10
al4|al3|Meisteralbum|album|alp:5|3|s|12
aqua|al1|Aquarium|aqua|fl:aqua|1|wf|6
aq1|aqua|Große Scheiben|aqua|aqt:1|3|p|8
aq2|aq1|Fütterungszeit|f|vF:50|4|a|10
fi2|fi1|Dickere Schwärme|f|fsz:1|3|f|3
fi4|fi2|Makrelen|f|fl:fisch2,fk:1|1|f|4
fi10|fi4|Räucherkammer|f|vF:40|4|f|5
fi11|fi10|Fischmarkt|f|mF:2|1|wf|7
fi12|fi11|Festtagsmahl|f|vF:70|4|a|9
fi13|fi12|Gruß der Tiefe|f|mF:2|2|s|12
fi5|fi4|Thunfische|f|fl:fisch3,fk:1|1|fp|6
fi6|fi5|Mondfische|f|fl:fisch4,fk:1|1|a|9
fi6b|fi6|Sternenrochen|f|fl:fisch5,fk:1|1|s|11
fi3|netz|Flinke Hände|netz|cat:20|3|f|3
fi7|fi3|Neue Schwärme|f|sch:1|2|f|4
fi8|fi7|Reiche Gründe|f|sch:1|2|p|7
fi9|fi8|Wanderzug|f|sch:1|2|a|10
fi14|fi3|Lockruf|netz|cat:25|3|p|6
fi15|fi14|Weites Netz|netz|nra:20|3|a|8
wal|fi7|Walgesang|wal|fl:wal|1|fp|6
wal1|wal|Vertrauen|wal|wag:40|3|f|7
wal2|wal1|Walkalb|wal|waf:30|3|a|9
wal3|wal2|Alte Freunde|wal|wag:60|3|s|11
del|fi3|Delfine|delfin|fl:delfin,dol:1|1|f|5
del1|del|Spielgefährten|delfin|dol:1|3|f|6
del2|del1|Bugwelle|delfin|spd:7|3|p|8
#Perlenriff
ott|fi1|Zahmer Otter|otter|fl:otter,ott:1,bnk:2|1|wf|5
pe1|ott|Muschelmesser|p|vP:25|4|p|5
pe2|ott|Neue Muschelbänke|p|bnk:1|2|f|6
pe3|pe1|Tiefe Lungen|otter|ots:20|3|p|6
pe4|pe3|Zweiter Otter|otter|ott:1|1|fp|7
pe5|pe4|Otterfamilie|otter|ott:1|2|a|9
pe6|pe1|Schwarze Perlen|p|blk:5|3|p|7
pe7|pe6|Perlmutt|p|vP:50|4|p|8
pe8|pe7|Perlenkette|p|mP:2|1|pa|9
pe9|pe8|Herz der Auster|p|mP:2|2|s|11
pe10|pe2|Riffgarten|p|bnk:1|2|p|8
pe11|pe10|Korallenblüte|p|vP:80|3|s|10
#Himmel
tag1|hafen|Frühaufsteher|sonne|day:2|3|w|1
tag2|tag1|Thermoskanne|sonne|day:2|3|w|3
tag3|tag2|Proviantkorb|sonne|day:3|3|f|5
tag4|tag3|Langer Sommer|sonne|day:4|3|p|8
tag5|tag4|Mitternachtssonne|sonne|day:4|3|a|10
gold|tag1|Goldene Stunde|sonne|fl:gold|1|w|3
gold1|gold|Abendrot|sonne|got:2|3|f|5
gold2|gold1|Glühender Horizont|sonne|gom:0.5|3|p|7
gold3|gold2|Letztes Licht|sonne|gom:0.5|4|a|10
glocke|gold|Hafenglocke|glocke|fl:glocke,gl:20|1|f|4
glocke1|glocke|Warmes Abendessen|glocke|gl:10|3|p|6
glocke2|glocke1|Musik am Kai|glocke|gl:15|3|s|10
regen|tag2|Sommerregen|regen|fl:regen|1|f|4
regen1|regen|Regentonne|regen|reg:1|3|f|5
regen2|regen1|Pfützenglück|f|vF:40|3|p|7
bogen|regen|Regenbogen|bogen|fl:bogen|1|p|6
bogen1|bogen|Kräftige Farben|bogen|bot:1.5|3|p|7
bogen2|bogen1|Doppelter Bogen|bogen|bom:1|3|a|9
bogen3|bogen2|Topf voll Gold|bogen|mAll:1.5|1|s|11
#Nachthimmel
lat|tag3|Laterne|laterne|fl:nacht|1|pa|8
na1|lat|Dickerer Docht|laterne|nig:2|3|a|9
na2|na1|Nachtwache|laterne|nig:2|3|s|10
st1|lat|Sternfänger|s|vS:25|4|s|9
st2|st1|Klare Nächte|s|stn:20|4|s|9
st3|st2|Sternschnuppen|s|fl:schnuppe|1|s|10
st4|st3|Wunschzettel|s|snf:30|3|s|11
st5|st1|Sternenstaub|s|vS:60|4|s|10
st6|st5|Sternbild des Bootes|s|mS:2|2|s|11
st7|st6|Milchstraße|s|mS:2|1|s|12
pl|lat|Leuchtplankton|laterne|fl:plankton,nim:50|1|a|10
pl1|pl|Glühende Spur|laterne|nim:25|4|s|11
polar|pl1|Polarlicht|s|mAll:1.5|1|s|12
leucht|st7|Der letzte Leuchtturm|turm|fl:leucht|1|wfpas|13
#Inseln
insel|hafen|Erste Insel|insel|fl:insel,isl:1|1|w|3
in1|insel|Freundliche Nachbarn|insel|gif:30|4|w|4
in2|insel|Zweite Insel|insel|isl:1|1|f|5
in3|in2|Dritte Insel|insel|isl:1|1|p|7
in4|in3|Vierte Insel|insel|isl:1|1|a|9
in5|in4|Fünfte Insel|insel|isl:1|1|s|11
moewe|insel|Möwenfelsen|moewe|fl:moewe,gul:1|1|wf|4
mo1|moewe|Brotkrumen|moewe|gul:1|2|w|5
mo2|mo1|Kräftige Flügel|moewe|gus:20|3|f|6
mo5|mo2|Aufwind|moewe|gus:25|3|a|8
mo3|mo1|Nistkästen|moewe|gul:1|3|p|7
mo4|mo3|Möwenpost|moewe|gul:1|3|a|9
mo6|mo4|Himmel voller Flügel|moewe|gul:1|3|s|11
post|in1|Flaschenpost|flasche|fl:post|1|w|4
po1|post|Gute Augen|flasche|poc:15|3|f|5
po2|po1|Antwortbriefe|flasche|pov:50|3|p|7
po3|po2|Brieffreundschaft|flasche|pob:1|3|a|8
hand1|in2|Tauschhandel|hand|vAll:10|4|p|6
hand2|hand1|Handelsroute|hand|fl:route|1|a|8
hand3|hand2|Netz der Häfen|hand|vAll:20|4|s|10
kor|in3|Koralleninseln|kompass|fl:see2|1|wp|7
nor|kor|Nordlichtmeer|kompass|fl:see3|1|pa|9
ste|nor|Sternensee|kompass|fl:see4|1|as|11
#Gezeiten
strom|seg2|Strömungskarte|strom|fl:strom,cur:1|1|fp|6
am1|strom|Bernsteinauge|a|vA:25|4|a|7
am2|strom|Schnelle Wasser|strom|cus:20|3|p|7
am3|am2|Zweite Strömung|strom|cur:1|1|a|8
am4|am1|Harztropfen|a|amn:20|4|a|8
am5|am4|Eingeschlossene Zeit|a|inc:5|3|a|9
am6|am5|Bernsteinzimmer|a|mA:2|1|wa|10
am7|am6|Urzeitharz|a|vA:80|4|s|11
am8|am3|Golfstrom|strom|cur:1|1|s|10
am9|am8|Fluss im Meer|strom|mA:2|2|s|12
flut|strom|Gezeitentafel|mond|fl:flut|1|pa|8
fl1|flut|Springflut|mond|flg:20|3|a|9
fl2|fl1|Strandgut|w|fl:strandgut|1|a|10
fl3|fl2|Vollmond|mond|flg:30|3|s|12
#Dorfleben
brett|hafen|Anschlagbrett|brett|fl:auftrag,auz:1|1|w|4
au1|brett|Gute Nachbarschaft|hand|aul:4|3|w|5
au2|au1|Zweiter Zettel|brett|auz:1|1|p|7
au3|au2|Fleißige Hände|taler|tal:1|2|a|9
au4|au3|Dritter Zettel|brett|auz:1|1|s|11
bau|brett|Richtfest|haus|fl:bau|1|wf|5
bau1|bau|Baumeisterin|haus|bra:6|3|p|6
bau2|bau1|Dorffest|note|fl:fest|1|a|8
bau3|bau2|Stolzes Städtchen|haus|vBau:1|3|a|10
mk1|brett|Platz am Kai|waage|mkl:1|4|w|6
mk2|mk1|Stammkunde|hand|mkk:2|4|p|8
mk3|mk2|Zweiter Frachtraum|handel|mkl:2|3|s|10
#Hafenbank
bank|bau|Hafenbank|bank|fl:bank|1|wf|6
bk1|bank|Treue Sparer|sparen|bkz:0.3|4|f|7
bk2|bank|Dicke Tresortür|tresor|bkg:1|4|w|7
bk3|bk2|Talerkonto|taler|fl:bktaler|1|p|8
bk4|bk1|Dauerauftrag|kalender|fl:bkauto|1|p|8
bk5|bk4|Dorfanteile|haus|bkd:1|3|a|9
bk6|bk5|Offene Geldsäckchen|sparen|fl:bksack|1|a|10
bk7|bk3|Zahltag am Sonntag|kalender|fl:bksonntag|1|s|10
bk8|bk2|Goldene Schließfächer|tresor|bkg:1|3|a|10
bk9|bk6|Stille Reserve|bank|bkz:0.3|3|s|11
#Tauchgründe
tau|ott|Taucherhelm|helm|fl:tauch|1|fp|7
ta1|tau|Tiefer Atemzug|blase|luf:3|3|p|7
ta2|tau|Schwimmflossen|flosse|sws:10|3|f|8
ta3|ta1|Große Luftblasen|blase|lub:25|3|p|8
ta6|ta3|Schatzkarte|w|fl:schatz|1|pa|8
ta7|ta6|Doppelter Boden|w|tru:50|3|a|10
ta8|ta7|Versunkene Stadt|turm|fl:stadt|1|s|11
ta10|ta3|Perlentaucherin|p|vP:60|4|a|10
ta4|ta2|Stirnlampe|laterne|lam:25|3|a|9
ta5|ta4|Freundliche Quallen|qualle|fl:qualle|1|a|9
ta9|ta5|Zweiter Tauchgang|helm|tan:1|1|a|10
#Jahreszeiten
jahr|tag2|Vier Jahreszeiten|blatt|fl:jahr|1|fp|6
fr1|jahr|Blütenpracht|bluete|blu:25|3|f|7
so1|fr1|Extra Kugel|eis|eit:1|3|p|8
fr2|so1|Duft von Flieder|bluete|blz:0.5|2|a|9
jahr2|jahr|Kalenderblatt|kalender|fl:kalender|1|a|8
he1|jahr|Kürbisernte|kuerbis|kur:30|3|p|7
wi1|he1|Eisbrecher|flocke|fl:brecher|1|a|8
wi2|wi1|Gefrorene Schätze|flocke|eif:1|3|a|10
he2|he1|Nebelbänke|nebel|neb:0.5|3|a|9
jahr3|he2|Erntedank|kuerbis|vAll:15|4|s|11
#Mannschaft
crew|katz|Zwei Hängematten|haenge|fl:crew|1|fp|6
cr1|crew|Papagei Pauline|pfote|fl:papagei|1|p|7
cr3|cr1|Pelikan Bodo|pfote|fl:pelikan|1|a|8
cr5|cr3|Seepferdchen Kringel|pfote|fl:pferd|1|a|9
cr7|cr5|Waschbär Momo|pfote|fl:wasch|1|s|10
cr2|crew|Schildkröte Trude|pfote|fl:schild|1|f|7
cr4|cr2|Pinguin Frack|pfote|fl:pinguin|1|a|9
cr6|cr4|Eule Schuhu|pfote|fl:eule|1|s|10
cr8|cr6|Gute Kameraden|herz|cre:15|3|s|11
#Angelsteg
angel|album|Angelrute|angel|fl:angel|1|wf|5
an1|angel|Ruhige Hand|angel|anb:15|3|f|6
an2|an1|Guter Köder|angel|anf:20|3|p|7
an3|an2|Dicke Brocken|f|anw:50|3|a|9
an4|an3|Seemannsgarn|buch|prb:1|2|s|11
#Meereswesen
wesen|wal|Etwas Großes|wesen|fl:wesen|1|fp|6
wz1|wesen|Leise Ruder|ruder|wst:20|3|p|8
wz2|wz1|Kleine Geschenke|herz|wsw:40|3|a|9
wz3|wz1|Zeit für Freunde|herz|wsf:20|3|a|10
wz4|wz3|Zwei Herzen|herz|wsh:1|1|s|11
wz5|wz2|Große Geschenke|herz|wsw:60|4|s|12
#Regatta
regatta|glocke1|Regattaverein|pokal|fl:regatta|1|fp|8
re1|regatta|Rennsegel|segel|spd:6|3|a|9
re2|re1|Blank poliert|pokal|mdb:1|2|s|11
#Handelsschiff
handel|hand1|Kapitänin Zimt|handel|fl:handel|1|wp|7
ha1|handel|Stammkundschaft|handel|hdc:15|3|p|8
ha2|ha1|Feilschen|taler|hdr:8|3|a|9
ha3|ha2|Guter Kurs|hand|hdk:15|3|s|11
#Dorfkapelle
mu1|kette|Hinnerks Akkordeon|note|fl:m1,vAll:4|1|w|4
mu2|mu1|Mimis Glockenspiel|glocke|fl:m2,vAll:4|1|f|5
mu3|mu2|Oles Kontrabass|note|fl:m3,vAll:4|1|f|6
mu4|mu3|Jontes Trommel|note|fl:m4,vAll:4|1|p|7
mu5|mu3|Piets Gitarre|note|fl:m5,vAll:4|1|p|8
mu6|mu5|Junas Harfe|note|fl:m6,vAll:4|1|a|9
mu7|mu6|Frau Krauses Flöte|note|fl:m7,vAll:4|1|a|10
mu8|mu7|Bertas Geige|note|fl:m8,vAll:4|1|s|11
`;

// Die zweite Karte. Sie öffnet sich, sobald Idas Leuchtturm brennt.
const LISTE2 = `
#Lichter
wolke|ida|Das Wolkenmeer|kompass|fl:see5|1|as|14
li1|wolke|Heller Docht|l|vL:25|4|s|14
li2|li1|Neue Bojen|boje|lan:1|3|l|14
li3|li2|Klares Glas|l|vL:40|4|l|15
li4|li3|Zwei Flammen|l|mL:2|1|l|16
li5|li4|Leuchtfeuer|turm|vL:60|4|l|17
li6|li5|Morgenrot|l|mL:1.5|2|l|18
li7|li6|Das große Leuchten|l|mL:2|1|l|19
morgen|li7|Der erste Morgen|sonne|fl:morgen|1|wfpasl|20
ke1|li1|Lichterkette|boje|fl:lkette,lkz:5|1|l|14
ke2|ke1|Lange Schnur|boje|lkz:1|4|l|15
ke3|ke2|Funkenflug|l|lkm:5|4|l|16
ke4|ke3|Girlande|boje|lkz:1|3|l|17
ke5|ke4|Lichterfest|l|lkm:5|4|l|18
ke6|ke2|Lichtersprung|wind|fl:lsprung|1|l|16
ke7|ke6|Blitzschnell|wind|bpw:8|3|l|17
ke8|ke7|Sausewind|wind|bn:1|2|l|18
fe1|li2|Bojenwärter|boje|lan:1|3|l|16
fe2|fe1|Fernglas|kreis|rad:6|4|l|16
fe3|fe2|Lichtermeer|boje|lan:1|3|l|18
fe4|fe2|Warmer Schein|laterne|nim:20|4|l|17
fe5|fe4|Ewige Flamme|l|mAll:1.3|1|l|19
#Teestube
tee|ida|Ida kommt mit|tasse|fl:ida|1|wf|14
te1|tee|Frische Minze|tasse|tez:1|3|f|14
te2|te1|Honiglöffel|tasse|tem:0.25|3|p|15
te3|te2|Zweite Kanne|tasse|tee:15|3|l|16
te4|te3|Kekse dazu|tasse|tez:1|3|a|17
te5|te4|Der beste Tee der Welt|tasse|tem:0.25|4|l|18
te6|te5|Für immer warm|tasse|mAll:1.3|1|l|19
ge1|te1|Idas Geschichten|buch|vAll:15|4|w|15
ge2|ge1|Vorlesestunde|buch|vAll:20|4|s|16
ge3|ge2|Letztes Kapitel|buch|mAll:1.3|1|l|18
ga1|tee|Idas Garten|bluete|day:1|3|f|15
ga2|ga1|Tomaten am Turm|sonne|day:1|3|w|16
ga3|ga2|Kräuterbeet|sonne|day:1|3|a|17
ga4|ga3|Nachtkerzen|laterne|nig:1|3|s|18
ga5|ga2|Wintergarten|sonne|got:1|3|p|17
ga6|ga5|Goldregen|sonne|gom:0.5|4|l|18
ki1|te2|Kissen für alle|note|cmb:15|4|p|15
ki2|ki1|Gemütlicher Takt|note|cmt:15|3|f|16
ki3|ki2|Schunkellied|note|cmb:20|4|s|17
ki4|ki3|Großer Chor|note|cmb:25|4|l|18
chor|ki3|Das Lied vom kleinen Boot|note|fl:chor,vAll:20|1|l|18
#Zugvögel
zug|ida|Wildgänse|gans|fl:zug|1|wa|15
zu1|zug|Weiche Federn|gans|zuw:30|4|w|15
zu2|zu1|Großer Schwarm|gans|zuw:40|4|a|16
zu3|zu2|Rückkehr im Frühling|gans|zuf:25|3|l|17
zu4|zu3|Flügelschlag|segel|spd:4|3|l|18
zu5|zu4|Weiter Himmel|w|mW:1.5|2|l|19
ba1|zug|Heißluftballon|ballon|fl:ballon|1|wp|16
ba2|ba1|Volle Körbe|ballon|bal:30|4|p|16
ba3|ba2|Zwei Ballons|ballon|baf:30|3|a|17
ba4|ba3|Luftpost|ballon|bal:50|4|l|18
ba5|ba4|Ballonfest|w|mW:2|1|l|19
mo7|zug|Möwenschule|moewe|gul:1|3|w|15
mo8|mo7|Fliegerabzeichen|moewe|gus:20|3|f|16
mo9|mo8|Große Verwandtschaft|moewe|gul:1|3|a|17
mo10|mo9|Möwenkapitän|moewe|gus:20|3|s|18
wo1|zu1|Wolkenwatte|strom|den:12|4|w|16
wo2|wo1|Goldene Fracht|w|vW:80|4|p|17
wo3|wo2|Königliche Fracht|w|mW:2|1|s|18
wo4|wo1|Himmelsdrift|strom|den:12|4|f|17
wo5|wo4|Überall Schätze|w|vW:100|4|l|18
wbank|wo1|Wolkenbank|bank|fl:wbank|1|l|16
wb1|wbank|Himmlische Dividende|sparen|bkz:0.3|3|l|18
wb2|wbank|Tresor über den Wolken|tresor|bkg:1|3|a|17
ha4|zu2|Fliegende Händlerin|handel|fl:handel2|1|l|18
#Wolkentiefe
wow|ida|Wolkenwal|wal|fl:wolkenwal|1|fs|15
ww1|wow|Walkuss|wal|wag:50|4|f|15
ww2|ww1|Walgeflüster|wal|waf:20|3|s|16
ww3|ww2|Walherz|wal|wag:80|4|l|18
wz6|ww2|Freunde fürs Leben|herz|fl:freunde|1|l|17
wz7|wz6|Großes Herz|herz|wsw:80|4|l|18
wz8|wz7|Alle an einem Tisch|herz|mAll:1.3|1|l|19
an5|fs2|Himmelsangel|angel|anf:25|3|f|17
an6|an5|Goldener Haken|angel|anw:80|4|l|18
fs1|wow|Flugfische|f|sch:1|2|f|15
fs2|fs1|Flügelflossen|f|vF:80|4|f|16
fs3|fs2|Fliegender Fischmarkt|f|mF:2|1|a|17
fs4|fs3|Regenbogenschuppen|f|vF:100|4|l|18
fs5|fs4|König der Lüfte|f|mF:2|1|l|19
fs6|fs1|Schnelles Netz|netz|cat:20|3|p|16
fs7|fs6|Riesennetz|netz|nra:15|3|l|17
pn1|wow|Tauperlen|p|vP:80|4|p|15
pn2|pn1|Perlenregen|p|blk:4|3|f|16
pn3|pn2|Perlenhimmel|p|mP:2|1|a|17
pn4|pn3|Mondperlen|p|vP:100|4|l|18
pn9|pn4|Perlmuttmond|p|mP:2|1|l|19
pn5|pn1|Otterkapitän|otter|ots:20|3|w|16
pn6|pn5|Vierter Otter|otter|ott:1|1|s|17
pn7|pn6|Tiefe Träume|helm|luf:3|3|l|18
pn8|pn7|Schätze der Tiefe|helm|tru:60|3|l|19
#Sternwarte
wart|ida|Sternbilder|s|fl:bilder|1|as|15
sb1|wart|Großes Boot|s|bil:30|4|s|15
sb2|sb1|Kleiner Bär|s|bil:50|4|s|16
sb3|sb2|Nordstern|s|mS:2|1|a|17
sb4|sb3|Sternenkarte|s|vS:100|4|l|18
sb5|sb4|Unendlicher Himmel|s|mS:2|1|l|19
na3|wart|Lange Nacht|laterne|nig:1|3|a|16
na4|na3|Polarnacht|laterne|nig:1|3|s|17
na5|na4|Mitternachtstee|tasse|nim:30|4|l|18
be1|wart|Bernsteinregen|a|vA:80|4|a|15
be2|be1|Goldener Fluss|a|amn:20|4|w|16
be3|be2|Herz aus Harz|a|mA:2|1|p|17
be4|be3|Urwaldgold|a|vA:100|4|l|18
be5|be4|Versteinerte Sonne|a|mA:2|1|l|19
be6|be1|Rasende Strömung|strom|cus:20|3|f|16
in6|be6|Himmelsinseln|insel|gif:40|4|w|17
in7|in6|Feste Freunde|insel|gif:60|4|l|18
ri1|wart|Mitternachtsschnurren|katze|crt:3|3|f|16
ri2|ri1|Katzengold|katze|crm:2|3|a|17
ri3|ri2|Glückssträhne|katze|crt:3|3|l|18
`;

// Die dritte Karte führt nach unten. Sie öffnet sich nach dem ersten Morgen.
const LISTE3 = `
#Maschinenraum
um1|tiefe|Stärkerer Motor|uboot|sbv:8|4|w|21
um2|um1|Neue Schraube|ruder|sbv:10|4|d|22
um3|um2|Stromlinie|uboot|sbv:10|4|d|24
um4|um3|Leiser Antrieb|ruder|sbv:12|3|d|25
um20|um4|Schnittige Finne|segel|spd:5|4|d|25
um5|um1|Zweiter Akku|akku|akk:4|4|f|21
um6|um5|Sparsame Pumpen|akku|akk:4|4|d|22
um7|um6|Großer Akku|akku|akk:5|4|d|23
um8|um7|Kabel zur Sonne|sonne|akk:5|4|d|25
um9|um5|Nieten und Dichtungen|huelle|hul:200|3|wa|21
um10|um9|Doppelte Hülle|huelle|hul:200|3|d|22
um11|um10|Druckkammer|huelle|hul:200|2|d|23
um12|um11|Bis auf den Grund|huelle|hul:400|1|d|24
um13|um12|Der tiefste Punkt|huelle|mD:1.5|1|d|25
um14|um6|Heiße Quellen|quelle|fl:quelle|1|wd|22
um15|um14|Wärmetauscher|quelle|qul:1|3|d|23
um16|um15|Dampfantrieb|quelle|qul:1|3|d|25
um17|um2|Weite Luken|kreis|sbr:12|4|d|22
um18|um17|Saugrüssel|kreis|sbr:12|4|d|24
um19|um18|Magnetrumpf|kreis|sbr:15|3|d|25
#Lichtsuche
ul1|tiefe|Grünes Glimmen|d|vD:30|4|w|21
ul2|ul1|Lichtfalter|d|dnd:12|4|d|21
ul3|ul2|Leuchtende Schleier|d|dnd:15|4|d|23
ul4|ul3|Lichterregen|d|dnd:15|4|d|25
ul5|ul1|Klarer Kolben|d|vD:50|4|d|22
ul6|ul5|Blaue Flamme|d|mD:2|1|d|23
ul7|ul6|Licht im Glas|d|vD:80|4|d|24
ul8|ul7|Sonne des Meeres|d|mD:2|1|d|25
ul17|ul8|Heller als oben|d|vD:120|4|d|25
ul9|ul2|Bugscheinwerfer|laterne|sbl:20|4|d|22
ul10|ul9|Weitblick|laterne|sbl:20|4|d|24
ul11|ul9|Grundlaternen|laterne|fl:laternen|1|fd|23
ul12|ul11|Laternenanzünder|laterne|lgw:40|4|d|24
ul13|ul12|Festbeleuchtung|laterne|fl:festlicht|1|d|25
ul14|ul5|Tiefenrausch|note|cmb:20|4|d|22
ul15|ul14|Lied der Tiefe|note|cmb:25|4|d|24
ul16|ul15|Langes Echo|note|cmt:15|3|d|25
#Sonar
us1|tiefe|Sonar|sonar|fl:sonar|1|wp|21
us2|us1|Lauter Ping|sonar|snr:20|4|p|21
us3|us2|Schneller Ping|sonar|snc:15|4|d|22
us4|us3|Zweites Echo|sonar|snn:1|3|d|23
us5|us4|Goldenes Ohr|sonar|vgw:50|4|d|24
us6|us5|Flüstern im Sand|sonar|snn:2|3|d|25
us7|us2|Tauchdrohne|drohne|fl:drohne,dro:1|1|ad|22
us8|us7|Zweite Drohne|drohne|dro:1|1|d|23
us9|us8|Drohnenschwarm|drohne|dro:1|3|d|24
us10|us7|Flinke Propeller|drohne|drs:25|3|d|23
us11|us10|Kluge Köpfchen|drohne|drs:25|3|d|25
us15|us11|Drohnenpost|drohne|mAll:1.3|1|d|25
us12|us3|Verlorene Ladung|w|vW:100|4|d|22
us13|us12|Versunkene Flotte|w|mW:2|1|d|24
us14|us13|Königsschatz|w|mW:2|1|d|25
#Greifarm
ug1|tiefe|Greifarm|greif|fl:greif|1|fa|21
ug2|ug1|Feste Klaue|greif|grw:30|4|a|21
ug3|ug2|Schnelle Gelenke|greif|grs:20|3|d|22
ug4|ug3|Noch ein Brocken|greif|grn:1|3|d|23
ug5|ug4|Kran am Bug|greif|grw:60|4|d|24
ug6|ug5|Nichts bleibt liegen|greif|grn:1|3|d|25
ug15|ug6|Schatzmeisterin|taler|tal:1|2|d|25
sbank|ug3|Sandbank|bank|fl:sbank|1|d|23
sbk1|sbank|Muschelgeld|tresor|bkg:2|2|d|24
ug7|ug2|Perlen der Nacht|p|vP:100|4|d|22
ug8|ug7|Riesenmuschel|p|mP:2|1|d|23
ug9|ug8|Perlengrotte|p|vP:150|4|d|24
ug10|ug9|Mond aus Perlmutt|p|mP:2|1|d|25
ug11|ug3|Bernsteinader|a|vA:100|4|d|22
ug12|ug11|Versteinerter Wald|a|mA:2|1|d|23
ug13|ug12|Flüssiges Gold|a|vA:150|4|d|24
ug14|ug13|Herz der Erde|a|mA:2|1|d|25
#Tiefseegarten
ut1|tiefe|Laternenfische|f|fl:tfisch|1|f|21
ut2|ut1|Weiches Licht|netz|cat:20|4|f|21
ut3|ut2|Große Familien|f|tfn:1|3|d|22
ut4|ut3|Leuchtender Fang|f|vF:120|4|d|23
ut5|ut4|Festmahl am Grund|f|mF:2|1|d|24
ut6|ut5|Funkelnde Flossen|f|vF:150|4|d|25
ut7|ut1|Assel Egon|pfote|fl:assel|1|wd|22
ut8|ut7|Egons Familie|pfote|asn:1|3|d|23
ut9|ut8|Krabbelkarawane|pfote|asw:60|4|d|24
ut10|ut9|Großer Umzug|pfote|asw:80|4|d|25
ut11|ut2|Scheue Arten|album|alg:40|3|d|22
ut12|ut11|Sammlerglück|album|alb:1|2|d|24
ut18|ut12|Eddas Aquarium|aqua|aqt:1|3|d|25
ut13|ut3|Quallenlift|qualle|fl:lift|1|d|23
ut14|ut13|Quallenballett|qualle|lfw:50|3|d|24
ut17|ut14|Quallengarten|bluete|day:1|3|l|25
ut15|ut8|Nüsse für Opa Brumm|wesen|wsw:50|3|d|24
ut16|ut15|Stille Wasser|wesen|wsf:20|3|d|25
#Eddas Post
ue1|tiefe|Einmachglas|flasche|fl:glas|1|wa|21
ue2|ue1|Eddas Handschrift|buch|vAll:20|4|l|21
ue14|ue2|Lange Gespräche|buch|pob:1|3|l|23
ue3|ue2|Alte Fotos|buch|vAll:20|4|d|22
ue4|ue3|Ein Fenster nach oben|haus|vAll:25|4|d|24
ue5|ue1|Telefonleitung|hand|mAll:1.3|1|d|22
ue6|ue5|Ida hört mit|tasse|tez:1|3|l|23
ue7|ue6|Kuchen durchs Rohr|tasse|tem:0.25|4|d|24
ue8|ue7|Zucker oder Honig|tasse|tee:15|3|d|25
ue9|ue5|Lichtpost|l|vL:100|4|d|23
ue10|ue9|Morgen von unten|l|mL:2|1|d|24
ue11|ue9|Sternenpost|s|vS:100|4|d|23
ue12|ue11|Himmel im Wasser|s|mS:2|1|d|25
ue13|ue4|Die Treppe hinauf|turm|mAll:1.5|1|d|25
tassen|ue13|Drei Tassen|tasse|fl:tassen|1|wfpald|26
`;

// Texte für gewöhnliche Wirkungen: Funktion bekommt den Gesamtwert
const pz = t => n => `+${zahl(n)} % ${t}`;
const WIRK = {
  spd: pz('Fahrt'), trn: pz('Wendigkeit'), rad: pz('Reichweite'), day: n => `+${zahl(n)} s Tageslicht`,
  vW: pz('Treibgut-Wert'), vF: pz('Fisch-Wert'), vP: pz('Perlen-Wert'), vA: pz('Bernstein-Wert'), vS: pz('Sternlicht-Wert'), vAll: pz('auf alles'),
  den: pz('Treibgut im Wasser'), crt: pz('Chance auf Glücksfunde'), crm: n => `Glücksfunde +${zahl(n)}-fach`,
  cmb: n => `Rhythmus bis +${zahl(n)} %`, cmt: pz('Zeit bis zum nächsten Fund'),
  sch: n => `+${zahl(n)} Schwärme`, cat: pz('Fanggeschwindigkeit'), fsz: n => `+${zahl(n)} Fische je Schwarm`, nra: pz('Netzweite'),
  wag: pz('Walgeschenke'), waf: pz('Walbesuche'), dol: n => `+${zahl(n)} Delfine (je +4 % Fahrt)`,
  ott: n => `+${zahl(n)} Otter`, bnk: n => `+${zahl(n)} Muschelbänke`, ots: pz('Tauchtempo'), blk: pz('Chance auf schwarze Perlen (8-fach)'),
  cur: n => `+${zahl(n)} Strömungen`, cus: pz('Schub in Strömungen'), amn: pz('Bernstein in den Strömungen'), inc: pz('Chance auf Einschlüsse (8-fach)'),
  isl: n => `+${zahl(n)} Inseln`, gif: pz('Inselgeschenke'), gul: n => `+${zahl(n)} Möwen`, gus: pz('Flugtempo'),
  bcd: pz('Tempo beim Luftholen'), bpw: pz('Böenstärke'), bn: n => `+${zahl(n)} Böe auf Vorrat`,
  bb: n => `+${zahl(n)} Beiboote`, bbr: pz('Reichweite der Beiboote'), str: n => `+${zahl(n)} Strudel`, stk: pz('Sog'),
  got: n => `+${zahl(n)} s Goldene Stunde`, gom: n => `Goldene Stunde +${zahl(n)}-fach`, gl: n => `Hafenglocke +${zahl(n)} %`,
  reg: n => `+${zahl(n * 2)} s Regen, öfter Schauer`, bot: n => `+${zahl(n)} s Regenbogen`, bom: n => `Regenbogen +${zahl(n)}-fach`,
  nig: n => `+${zahl(n)} s Nacht`, stn: pz('Sterne im Wasser'), snf: pz('Sternschnuppen'), nim: pz('auf alles bei Nacht'),
  poc: pz('Chance auf Flaschenpost'), pov: pz('Wert der Flaschenpost'), pob: n => `+${zahl(n)} % auf alles je gefundenem Brief`,
  alg: pz('Glück bei neuen Arten'), alb: n => `+${zahl(n)} % Fisch-Wert je Art im Album`, alp: n => `+${zahl(n)} % auf alles je voller Albumseite`,
  flg: pz('Gezeitenbonus'), aul: n => `+${zahl(n)} % Ladung je erfülltem Auftrag`, tal: n => `+${zahl(n)} Taler je Auftrag`, auz: n => `+${zahl(n)} Zettel am Brett`, bra: n => `−${zahl(n)} % Baukosten`, vBau: n => `+${zahl(n)} % auf alles je Ausbaustufe im Hafen`,
  luf: n => `+${zahl(n)} s Luft beim Tauchen`, sws: pz('Schwimmtempo'), lub: pz('Luft aus Blasen'), lam: pz('Lampenschein'), tru: pz('Truhenwert unter Wasser'), tan: n => `+${zahl(n)} Tauchstelle je Fahrt`,
  blu: pz('Blüten'), blz: n => `+${zahl(n)} s Tageslicht je Blüte`, eit: n => `+${zahl(n)} s Sommerlaune je Eis`, kur: pz('Kürbiswert'), neb: n => `Nebelbänke +${zahl(n)}-fach`, eif: n => `+${zahl(n)} Funde je Eisscholle`, cre: pz('Wirkung der Mannschaft'),
  vL: pz('Morgenlicht-Wert'), lan: n => `+${zahl(n)} Laternenbojen`, lkz: n => `+${zahl(n)} s Zeit für die Lichterkette`, lkm: n => `Lichterkette: +${zahl(n)} % je Glied`,
  tez: n => `+${zahl(n)} s Teepause`, tem: n => `Teepause +${zahl(n)}-fach`, tee: pz('Teepausen'), zuw: pz('Federwert'), zuf: pz('Wildgänse'), bal: pz('Paketwert'), baf: pz('Ballonpakete'), bil: pz('Wert der Sternbilder'),
  anb: pz('breiteres Ziel beim Angeln'), anf: pz('große Schatten'), anw: pz('Wert geangelter Fische'), prb: n => `+${zahl(n)} % Fisch-Wert je Prachtexemplar`, aqt: n => `+${zahl(n)} Taler Eintritt je Fahrt`,
  wst: pz('Tempo, das Meereswesen nicht erschreckt'), wsw: pz('Wert der Geschenke von Meereswesen'), wsf: pz('Besuche von befreundeten Meereswesen'), wsh: n => `+${zahl(n)} Herz je Begegnung`,
  mdb: n => `+${zahl(n)} % auf alles je Medaille`, hdc: pz('Chance auf das Händlerschiff'), hdr: n => `−${zahl(n)} % Preise bei Kapitänin Zimt`, hdk: pz('besserer Tauschkurs'),
  sbv: pz('Fahrt unter Wasser'), akk: n => `+${zahl(n)} s Strom`, hul: n => `+${zahl(n / 10)} m Tauchtiefe`, qul: n => `+${zahl(n)} s Strom je heißer Quelle`, sbr: pz('Reichweite des U-Boots'), vD: pz('Tiefenlicht-Wert'), dnd: pz('Tiefenlichter'), sbl: pz('Scheinwerfer'), lgw: pz('Wert der Grundlaternen'),
  snr: pz('Sonarweite'), snc: pz('Tempo beim Aufladen des Sonars'), snn: n => `+${zahl(n)} vergrabene Schätze`, vgw: pz('Wert vergrabener Schätze'), dro: n => `+${zahl(n)} Drohnen`, drs: pz('Drohnentempo'),
  grw: pz('Wert großer Fundstücke'), grs: pz('Tempo des Greifarms'), grn: n => `+${zahl(n)} große Fundstücke`, tfn: n => `+${zahl(n)} Laternenschwärme`, asn: n => `+${zahl(n)} Asseln`, asw: pz('Wert der Asselgeschenke'), lfw: pz('Dauer des Quallenlifts'),
  bkz: n => `+${zahl(n)} % Dividende je Fahrt`, bkg: n => `+${zahl(n)} ${n === 1 ? 'Ladung' : 'Ladungen'} Platz im Tresor`, bkd: n => `+${zahl(n)} % höhere Dividende je Ausbaustufe im Hafen`, mkl: n => `Händler Muskat tauscht sonntags +${zahl(n)} Ladungen`, mkk: n => `+${zahl(n)} % besserer Kurs auf dem Sonntagsmarkt`
};
const MULN = { mW: 'Treibgut', mF: 'Fisch', mP: 'Perlen', mA: 'Bernstein', mS: 'Sternlicht', mL: 'Morgenlicht', mD: 'Tiefenlicht', mAll: 'Alles' };

// Neue Spielmechaniken: Beschreibung auf der Karte
const NEU = {
  boe: 'Der Wind-Knopf oder die Leertaste lassen dich kurz nach vorn schießen. Unterwegs reichst du weiter.',
  bbo: 'Ein kleines Beiboot hängt an deiner Leine und sammelt mit ein.',
  katze: 'Eine Katze zieht ein. Sie bringt Glück: Manche Funde sind 3-mal so viel wert.',
  strom: 'Strömungen ziehen durch das Meer. Mit ihnen fährst du schneller, und nur in ihnen treibt Bernstein.',
  ware2: 'Kisten treiben im Wasser. Sie sind 4-mal so viel wert wie Planken.',
  ware3: 'Fässer tauchen auf, 14-mal so viel wert wie Planken.',
  ware4: 'Truhen tauchen auf, 50-mal so viel wert wie Planken.',
  ware5: 'Vergoldete Galionsfiguren tauchen auf, 200-mal so viel wert wie Planken.',
  strudel: 'Ab und zu entsteht ein sanfter Strudel und zieht Treibgut auf einen Haufen.',
  kette: 'Sammle ohne lange Pause, und jeder Fund steigert den Wert um 1 %.',
  netz: 'Schwärme ziehen durchs Wasser. Bleib dicht bei einem Schwarm, bis der Ring voll ist.',
  fisch2: 'Makrelen ziehen ein, 4-mal so viel wert wie Sprotten.', fisch3: 'Thunfische ziehen ein, 14-mal so viel wert wie Sprotten.',
  fisch4: 'Mondfische ziehen ein, 50-mal so viel wert wie Sprotten.', fisch5: 'Sternenrochen ziehen ein, 200-mal so viel wert wie Sprotten.',
  wal: 'Ein Wal zieht vorbei. Begleite ihn ein Stück, dann bedankt er sich mit einer Fontäne voller Geschenke.',
  delfin: 'Delfine schwimmen mit und ziehen dich voran.',
  otter: 'Ein Otter fährt mit. Bleib über einer Muschelbank, und er taucht nach Perlen.',
  gold: 'In den letzten 8 Sekunden Tageslicht zählt alles doppelt.',
  glocke: 'Sei am Heimathafen, wenn die Fahrt endet. Dann gibt es einen Zuschlag auf die ganze Ladung.',
  regen: 'Manchmal zieht ein Schauer durch. Dann beißen die Fische doppelt so schnell und bringen mehr.',
  bogen: 'Nach dem Regen steht ein Regenbogen auf dem Wasser. Fahr hindurch: 6 Sekunden zählt alles doppelt.',
  nacht: 'Eine Laterne am Bug: Nach Sonnenuntergang geht die Fahrt weiter, und Sterne spiegeln sich zum Aufsammeln im Wasser.',
  schnuppe: 'Nachts fallen Sternschnuppen ins Meer. Wo der Ring leuchtet, landet gleich eine.',
  plankton: 'Dein Kielwasser leuchtet. Nachts ist alles mehr wert.',
  insel: 'Eine Insel taucht auf. Leg an, solange die Fahne weht, und du bekommst ein Geschenk.',
  moewe: 'Eine Möwe hilft dir und holt Treibgut selbstständig aus dem Wasser.',
  post: 'Manchmal treibt eine Flaschenpost vorbei. Die Briefe sammelst du im Logbuch.',
  route: 'Hast du auf einer Fahrt alle Inseln besucht, zählt 10 Sekunden lang alles doppelt.',
  see2: 'Ein neues Meer: Koralleninseln. Alles ist 3-mal so viel wert, Perlen 6-mal.',
  see3: 'Ein neues Meer: Nordlichtmeer. Alles ist 9-mal so viel wert, Bernstein 18-mal.',
  see4: 'Ein neues Meer: Sternensee. Alles ist 27-mal so viel wert, Sternlicht 54-mal.',
  see5: 'Ein neues Meer hoch über dem Wasser. Alles ist 81-mal so viel wert. Entzünde dort Laternenbojen, sie schenken dir Morgenlicht.',
  album: 'Jeder Fang kann eine neue Art fürs Album sein. Jede Art bringt 1 % mehr Fisch-Wert, jede volle Seite 10 % auf alles.',
  flut: 'Lass die Flut herein: Sie nimmt deine Vorräte mit und lässt dafür einen dauerhaften Bonus auf alles da. Die Karte bleibt, wie sie ist.',
  strandgut: 'Auf der ersten Fahrt nach einer Flut zählt alles doppelt.',
  auftrag: 'Die Leute im Dorf bitten dich um kleine Gefallen. Jeder erfüllte Auftrag bringt Taler und 10 % mehr Ladung.',
  bank: 'Frau Groschen eröffnet die Hafenbank. Zahl ein, was du gerade nicht brauchst: Nach jeder Fahrt fällt dafür Dividende ab. Abheben kannst du jederzeit.',
  bktaler: 'Die Hafenbank nimmt jetzt auch Taler an und zahlt darauf Dividende in Talern.', bkauto: 'Auf Wunsch wandert ein Teil jeder Ladung von selbst aufs Konto, und die Dividende gleich hinterher.',
  bksack: 'Frau Groschen bekommt die Säcke nicht mehr zu. Bei jeder Ausfahrt übers Wasser treiben fünf Geldsäckchen am Hafen, und jedes macht die nächste Dividende um 10 % größer.', bksonntag: 'Sonntags zahlt die Hafenbank die doppelte Dividende.',
  wbank: 'Eine Wolkenbank mit Schalter und Klingel. Dein Konto nimmt jetzt auch Morgenlicht an.', sbank: 'Eine Sandbank mit Tresor. Dein Konto nimmt jetzt auch Tiefenlicht an.',
  bau: 'Mit Talern baust du den Hafen aus. Jedes Haus hilft dir auf See, und man sieht das Dorf wachsen.',
  fest: 'Sind alle Zettel einer Fahrt erledigt, feiert das Dorf: 10 Sekunden zählt alles doppelt.',
  tauch: 'Halte über einer dunklen Stelle mit Blasen, und du springst hinein: Wracks und Höhlen voller Perlen, solange die Luft reicht. Oben bleibt so lange die Zeit stehen.',
  schatz: 'Am Grund jedes Tauchgangs wartet eine Schatztruhe.', stadt: 'Manche Tauchstellen führen jetzt in eine versunkene Stadt. Dort ist alles doppelt so viel wert.',
  qualle: 'Quallen brennen nicht mehr. Sie schenken dir im Vorbeischweben eine Perle.',
  jahr: 'Das Meer folgt jetzt dem Kalender, und jede Ausfahrt ist ein Tag. Blüten verlängern im Frühling den Tag, Eis am Stiel macht im Sommer flott, im Herbstnebel liegen Kürbisse und im Winter stecken Schätze in den Eisschollen.',
  brecher: 'Eisschollen zerspringen schon bei der ersten Berührung.', kalender: 'Reise dem Wetter hinterher: Such dir vor jeder Fahrt selbst aus, in welche Jahreszeit du segelst.',
  crew: 'Zwei Tiere dürfen mitfahren. Krabbe Zwick zieht gleich ein. Wer an Bord ist, bestimmst du im Logbuch.',
  papagei: 'Neu für die Mannschaft: Pauline hält den Rhythmus.', pelikan: 'Neu für die Mannschaft: Bodo macht Fische wertvoller.', pferd: 'Neu für die Mannschaft: Kringel kennt jede Strömung und findet mehr im Bernstein.', wasch: 'Neu für die Mannschaft: Momo putzt Treibgut blank und handelt mehr Taler heraus.',
  schild: 'Neu für die Mannschaft: Trude hat es nicht eilig. Der Tag dauert länger, dafür fährst du etwas langsamer.', pinguin: 'Neu für die Mannschaft: Frack macht dich schneller und knackt Eisschollen.', eule: 'Neu für die Mannschaft: Schuhu verlängert die Nacht und sieht mehr Sterne.',
  lkette: 'Entzünde die nächste Boje, bevor 5 Sekunden um sind. Jedes Glied der Kette macht das Morgenlicht wertvoller.', lsprung: 'Jede entzündete Boje schenkt dir eine Böe.',
  ida: 'Ida fährt mit. Alle 20 Sekunden schenkt sie Tee ein, dann zählt 5 Sekunden lang alles doppelt.',
  zug: 'Wildgänse ziehen vorbei. Fahr unter ihnen mit und sammle ihre Federn.', ballon: 'Ein Heißluftballon wirft Pakete ab. Wo der Kreis erscheint, landet gleich eins.',
  wolkenwal: 'Der Wal ist jetzt ein Wolkenwal, und seine Geschenke sind dreimal so groß.', bilder: 'Nachts verbinden sich fünf Sterne zu einem Bild. Sammle alle fünf, und es leuchtet auf.',
  angel: 'Große Schatten ziehen unter dem Boot vorbei. Halte an und triff dreimal den richtigen Moment, mit einem Tipp oder der Leertaste. Die Zeit steht dabei still, und das Album merkt sich den größten Fang.',
  aqua: 'Ein Haus mit Glaswänden im Hafen. Alle Arten aus deinem Album schwimmen dort herum, und die Besucher zahlen Eintritt: 1 Taler je Fahrt und einen mehr je 15 Arten.',
  wesen: 'In jedem Meer lebt etwas Großes und Scheues. Fahr langsam heran und bleib bei ihm, dann schenkt es dir ein Herz. Nach fünf Herzen seid ihr Freunde, und es hilft dir auf jeder Fahrt.',
  regatta: 'Besondere Fahrten mit eigenen Regeln, zu finden im Logbuch. Jede Medaille bringt 2 % auf alles.',
  handel: 'Manchmal kreuzt Kapitänin Zimt deinen Weg. Leg längsseits an: Sie tauscht Vorräte und verkauft Einzelstücke gegen Taler.', handel2: 'Kapitänin Zimt hat jetzt Flügel am Schiff und kommt auf jeder Fahrt vorbei.',
  m1: 'Hinnerk holt das Akkordeon vom Dachboden. Aus einzelnen Tönen wird ein Lied. Dazu 4 % auf alles.', m2: 'Mimi spielt Glockenspiel, seit ihr die Backbleche zu laut wurden. Dazu 4 % auf alles.', m3: 'Ole hat den Kontrabass selbst gebaut. Er riecht noch etwas nach Fisch. Dazu 4 % auf alles.', m4: 'Jonte darf endlich trommeln. Aber nur leise. Dazu 4 % auf alles.',
  m5: 'Piet kann auf der Gitarre genau ein Lied. Zum Glück ist es dieses. Dazu 4 % auf alles.', m6: 'Juna hat ihre Harfe mit Angelschnur bespannt. Dazu 4 % auf alles.', m7: 'Frau Krause spielt Flöte, und plötzlich pfeift das ganze Dorf mit. Dazu 4 % auf alles.', m8: 'Berta stimmt die Geige und wischt sich eine Träne ab. Zwiebeln, sagt sie. Dazu 4 % auf alles.',
  chor: 'Alle kennen jetzt den Text. Das ganze Dorf singt mit, bis hinauf in die Wolken. Dazu 20 % auf alles.', freunde: 'Befreundete Meereswesen kommen jetzt zu zweit und helfen gemeinsam.',
  sonar: 'Der Sonar-Knopf oder die Leertaste schicken einen Ping los. Er macht vergrabene Schätze sichtbar.', greif: 'Große Fundstücke liegen auf Felsen und am Grund. Bleib dicht dabei, bis der Greifarm sie gepackt hat.', tfisch: 'Schwärme von Laternenfischen ziehen durch die Tiefe. Leuchte sie an, bis der Ring voll ist.',
  glas: 'Edda verschickt ihre Post in Einmachgläsern. Die sinken nämlich. Du findest sie tief unten.', quelle: 'Aus heißen Quellen steigen Blasen auf. Fahr hindurch und lade den Akku um 2 Sekunden auf. Jede Quelle reicht einmal je Tauchfahrt.', drohne: 'Eine kleine Drohne sammelt Tiefenlicht für dich ein.', assel: 'Assel Egon spaziert über den Grund. Besuch ihn, er hat immer etwas in der Tasche.',
  laternen: 'Am Grund stehen Eddas Laternen. Fahr dicht vorbei und zünde sie an.', festlicht: 'Brennen vier Laternen, wird es festlich: 10 Sekunden zählt alles doppelt.', lift: 'Leuchtquallen nehmen dich mit: 4 Sekunden bist du anderthalbmal so schnell.',
  tassen: 'Eine Treppe, zwei Schwestern und du. Stell noch eine Tasse dazu.',
  morgen: 'Ganz oben auf Idas Karte ist noch ein leerer Fleck. Sie sagt, dort geht die Sonne auf.',
  leucht: 'Irgendwo hinter den Sternen wartet Ida mit zwei Tassen Tee. Zünde ihr Licht an.'
};

const SEEN = [
  { id: 'heimat', name: 'Heimatbucht', mult: 1, plus: null, fl: null },
  { id: 'koralle', name: 'Koralleninseln', mult: 3, plus: 'p', fl: 'see2' },
  { id: 'nord', name: 'Nordlichtmeer', mult: 9, plus: 'a', fl: 'see3' },
  { id: 'stern', name: 'Sternensee', mult: 27, plus: 's', fl: 'see4' },
  { id: 'wolke', name: 'Wolkenmeer', mult: 81, plus: 'l', fl: 'see5' },
  { id: 'tiefe', name: 'Die Tiefe', mult: 2187, plus: null, fl: 'see6' },
  { id: 'weit', name: 'Weites Meer', mult: 90, plus: null, fl: 'see7' }
];

const BRIEFE = [
  'An wen auch immer das findet: Das Meer ist heute spiegelglatt. Ich habe zwei Tassen hingestellt. Nur für den Fall.',
  'Mein Licht ist seit dem Herbst aus. Die Linse ist heil, nur der Mut fehlt ihr. Ida, vom Leuchtturm',
  'Falls du eine Katze an Bord hast: Grüß sie. Falls nicht: Du bekommst bald eine. So ist das mit Booten.',
  'Die Möwen klauen meine Kekse und bringen Kartoffeln zurück. Ich verstehe den Wechselkurs nicht.',
  'Auf keiner Karte bin ich eingezeichnet. Zeichne ruhig drauflos, irgendwann stößt dein Stift an meinen Felsen.',
  'Heute kam deine Antwort an. Du schreibst, dein Boot sei klein. Kleine Boote kommen überall an, sagt man hier.',
  'Im Riff singt etwas, sobald es dämmert. Ich glaube, es sind die Muscheln. Sie treffen fast jeden Ton.',
  'Ein Otter hat mir einen Stein geschenkt. Ich habe ihm einen zurückgegeben. Wir sind jetzt wohl verlobt.',
  'Ich lese abends laut vor, damit das Meer etwas zum Einschlafen hat.',
  'Rezept gegen Fernweh: Zwiebeln, Kartoffeln, ein Fisch. Den Topf ans offene Fenster stellen.',
  'Als Kind dachte ich, Korallen seien versunkene Gärten. Heute weiß ich es besser: Sie sind es wirklich.',
  'Von hier oben sehe ich manchmal ein Segel mit rotem Streifen. Bist du das? Wink mal.',
  'Hier oben knackt das Eis wie ein alter Dielenboden. Ich sage dann immer: Herein.',
  'Der Wal war wieder da. Er blieb genau so lange, wie ein Tee zum Ziehen braucht.',
  'Im Bernstein von letzter Woche steckt eine Mücke. Sie sieht aus, als hätte sie es eilig gehabt.',
  'Das Nordlicht hat heute die ganze Arbeit gemacht. Ich saß nur da und habe es beaufsichtigt.',
  'Ich habe die Linse geputzt. Nur so. Man weiß ja nie, wer vorbeikommt.',
  'Dein letzter Brief roch nach Rauch und Fisch. Ich habe ihn an die Wand gehängt.',
  'Wenn das Meer still ist, liegen die Sterne doppelt da. Nimm ruhig von den unteren, es merkt keiner.',
  'Eine Sternschnuppe ist in den Regeneimer gefallen. Das Wasser schmeckt jetzt nach Dezember.',
  'Ich habe Öl für eine Nacht. Ich hebe es auf, bis ich dein Boot höre.',
  'Weißt du noch, die zwei Tassen? Sie stehen noch da.',
  'Die Treppe hat 164 Stufen. Ich habe auf jede ein Kissen gelegt, falls du außer Atem bist.',
  'Der Docht ist neu, die Linse klar. Jetzt fehlt nur noch jemand, der das Streichholz hält. Komm bald. Ida',
  'Hier schreibt das Meer. Ida hat mir das Alphabet beigebracht. Entschuldige die Wasserflecken.',
  'Ich habe dein Boot vom ersten Tag an getragen. Es wiegt fast nichts. Nur die Katze ist schwer.',
  'Alle fragen, wie tief ich bin. Niemand fragt, wie es mir geht. Gut, danke.',
  'Die Wolken sind Meer, das sich etwas getraut hat.',
  'Manchmal spüle ich Dinge an Land, die mir gefallen. Das ist meine Art, Postkarten zu schreiben.',
  'Wenn du müde bist, mach die Augen zu. Ich kenne den Weg und bringe dich heim.',
  'Endlich Post, die sinkt! Flaschen steigen ja immer nach oben, darum kam nie eine Antwort bei dir an. Edda, vom Grund',
  'Ida und ich hatten als Kinder ein Stockbett. Sie schlief oben, ich unten. Dabei ist es geblieben.',
  'Hier unten ist es nie ganz dunkel. Man muss nur lange genug hinschauen, dann geht überall ein Lichtlein an.',
  'Ida stellt immer zwei Tassen hin, schreibst du. Ich auch. Meine zweite schwimmt nur ständig weg.',
  'Egon trägt neuerdings einen Fingerhut auf dem Kopf. Er findet, das steht ihm. Ich widerspreche nicht.',
  'Das Telefonkabel reicht jetzt bis in Idas Küche. Wir sagen nicht viel. Man hört nur zwei Kessel pfeifen.'
];

function zahl(n) {
  if (n < 1000) return (n < 100 ? Math.round(n * 10) / 10 : Math.round(n)).toString().replace('.', ',');
  if (n < 1e6) return Math.floor(n).toString().replace(/\B(?=(\d{3})+$)/g, '.');
  const st = ['Mio', 'Mrd', 'Bio', 'Brd', 'Trio', 'Trd', 'Quad'];
  let i = -1; let m = n / 1000;
  while (m >= 1000 && i < st.length - 1) { m /= 1000; i++; }
  return (m < 10 ? m.toFixed(2) : m < 100 ? m.toFixed(1) : Math.floor(m).toString()).replace('.', ',') + ' ' + st[i];
}

const KARTE = [], REGION = [];
[['hafen', 'Heimathafen', 'anker', LISTE], ['ida', 'Idas Leuchtturm', 'turm', LISTE2], ['tiefe', 'Die Luke', 'uboot', LISTE3]].forEach(([w, titel, ic, liste], k) => {
  KARTE.push({ id: w, von: null, name: titel, icon: ic, eff: [], max: 1, cur: '', et: [0, 13, 20][k], reg: titel, fl: null, k: k + 1 }); let reg = '';
  for (const z of liste.trim().split('\n')) {
    if (z[0] === '#') { reg = z.slice(1); REGION.push(reg); continue; }
    const [id, von, name, icon, e, max, cur, et] = z.split('|');
    const eff = [], n = { id, von, name, icon, eff, max: +max, cur, et: +et, reg, fl: null, k: k + 1 };
    for (const t of e.split(',')) { const [a, v] = t.split(':'); if (a === 'fl') n.fl = v; else eff.push([a, +v]); }
    KARTE.push(n);
  }
});
const KN = Object.fromEntries(KARTE.map(n => [n.id, n]));
for (const n of KARTE) n.kinder = KARTE.filter(m => m.von === n.id);

const STUFE = 1.32;
function rund(x) { if (x < 10) return Math.max(1, Math.round(x)); const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; }
function preis(n, l) { const o = {}, b = PREISE[n.id] || {}; for (const c in b) o[c] = rund(b[c] * STUFE ** l); return o; }

// Alle Boni zusammenrechnen: Stufen auf der Karte, dazu Dorf, Mannschaft, Album, Briefe und Gezeiten (E)
function werte(lv, E = {}) {
  const s = {}, m = { mW: 1, mF: 1, mP: 1, mA: 1, mS: 1, mL: 1, mD: 1, mAll: 1 }, fl = {}, g = k => s[k] || 0, pc = k => 1 + g(k) / 100, dazu = (k, v) => { s[k] = g(k) + v; };
  for (const n of KARTE) {
    const l = lv[n.id] || 0; if (!l) continue;
    if (n.fl) fl[n.fl] = 1;
    for (const [k, v] of n.eff) if (k in m) m[k] *= v ** l; else dazu(k, v * l);
  }
  if (lv.tiefe) fl.see6 = 1; if (lv.tassen) fl.see7 = 1; if (fl.handel) for (const id of E.kurios || []) { const q = KURIOS.find(x => x.id === id); if (q) for (const [k, v] of q.eff) dazu(k, v); }
  let bauN = 0; if (fl.bau) for (const b of BAU) { const l = (E.bau || {})[b.id] || 0; bauN += l; for (const [k, v] of b.eff) dazu(k, v * l); }
  const kam = pc('cre'); if (fl.crew) for (const id of E.crew || []) { const t = TIERE.find(q => q.id === id); if (!t || !fl[t.fl]) continue; for (const [k, v] of t.eff) if (k in m) m[k] *= 1 + v * kam / 100; else dazu(k, v > 0 ? v * kam : v); if (t.id === 'pinguin') fl.brecher = 1; }
  const alles = pc('vAll') * m.mAll * (1 + g('pob') * (E.briefe || 0) / 100) * (1 + (E.flut || 0) / 100) * (1 + g('vBau') * bauN / 100) * (fl.album ? 1 + (E.seiten || 0) * (10 + g('alp')) / 100 : 1) * (1 + (E.medal || 0) * (2 + g('mdb')) / 100), album = (fl.album ? 1 + (E.arten || 0) * (1 + g('alb')) / 100 : 1) * (fl.angel ? 1 + (E.pracht || 0) * (2 + g('prb')) / 100 : 1);
  return {
    fl, fahrt: 125 * (1 + (g('spd') + g('dol') * 4) / 100), wende: 2.7 * pc('trn'), rad: 42 * pc('rad'), tag: 30 + g('day'), hafenR: 86 + Math.min(36, bauN * 1.6),
    mult: { w: pc('vW') * m.mW * alles, f: pc('vF') * m.mF * alles * album, p: pc('vP') * m.mP * alles, a: pc('vA') * m.mA * alles, s: pc('vS') * m.mS * alles, l: pc('vL') * m.mL * Math.sqrt(alles), d: pc('vD') * m.mD * Math.sqrt(alles) },
    dichte: 60 * pc('den'), ware: 1 + g('wk'), crt: g('crt') / 100, crm: 3 + g('crm'),
    kMax: g('cmb'), kZeit: 1.6 * pc('cmt'), schwarm: g('sch'), fang: pc('cat') * (1 + g('dol') * .05), fische: 3 + g('fsz'), fart: 1 + g('fk'), netz: 82 * pc('nra'),
    walG: pc('wag') * (fl.wolkenwal ? 3 : 1), walF: pc('waf'), delf: g('dol'), otter: g('ott'), bank: g('bnk'), otT: pc('ots'), schwarz: g('blk') / 100,
    strom: g('cur'), schub: pc('cus'), bern: pc('amn'), einschl: g('inc') / 100, insel: g('isl'), gabe: pc('gif'), moewe: g('gul'), moT: pc('gus'),
    boeC: 8 / pc('bcd'), boeK: pc('bpw'), boeN: 1 + g('bn'), bei: g('bb'), beiR: 32 * pc('bbr'), strudel: g('str'), sog: pc('stk'),
    goldT: 8 + g('got'), goldM: 2 + g('gom'), glocke: g('gl') / 100, regen: g('reg'), bogT: 6 + g('bot'), bogM: 2 + g('bom'),
    nacht: fl.nacht ? 8 + g('nig') : 0, sterne: pc('stn'), schnup: pc('snf'), nachtM: pc('nim'), postC: .35 + g('poc') / 100, postW: pc('pov'),
    zettel: g('auz'), aufL: (10 + g('aul')) / 100, taler: Math.round(g('tal')), bauR: 1 - g('bra') / 100, luft: 14 + g('luf'), schwimm: pc('sws'), blasen: pc('lub'), lampe: pc('lam'), truhe: pc('tru'), tauchN: fl.tauch ? 1 + g('tan') : 0,
    blueten: pc('blu'), blueteT: 1.5 + g('blz'), kuerbis: pc('kur'), eisT: 5 + g('eit'), nebelM: 1.5 + g('neb'), scholle: 3 + g('eif'), artG: pc('alg'), flutG: pc('flg'),
    bojen: fl.see5 ? 6 + g('lan') : 0, lkZ: g('lkz'), lkM: .1 + g('lkm') / 100, teeT: 5 + g('tez'), teeM: 2 + g('tem'), teeF: pc('tee'), zugW: pc('zuw'), zugF: pc('zuf'), balW: pc('bal'), balF: pc('baf'), bildW: pc('bil'),
    wesT: 125 * (1 + (g('spd') + g('dol') * 4) / 100) * .55 * pc('wst'), wesW: pc('wsw'), wesF: pc('wsf'), wesH: 1 + g('wsh'), freunde: fl.wesen ? WESEN.filter(w => freund(E.wesen || {}, w.id) && (w.id !== 'brumm' || fl.see6)).map(w => w.id) : [],
    angB: .24 * pc('anb'), angF: pc('anf'), angW: pc('anw'), aquaT: fl.aqua ? 1 + Math.floor((E.arten || 0) / 15) + g('aqt') : 0, handC: fl.handel2 ? 1 : fl.handel ? .35 + g('hdc') / 100 : 0, rabatt: 1 - g('hdr') / 100, kurs: 1.25 + g('hdk') / 100,
    akku: 48 + g('akk'), subV: 165 * pc('sbv'), subR: 52 * pc('sbr'), huelle: 700 + g('hul'), schein: pc('sbl'), lichtN: pc('dnd'), quelT: 2 + g('qul'), latW: pc('lgw'), sonR: 380 * pc('snr'), sonC: 6 / pc('snc'), grabN: fl.sonar ? 6 + g('snn') : 0, grabW: pc('vgw'), drohne: g('dro'), droT: pc('drs'),
    bankZ: (3 + g('bkz')) * (1 + g('bkd') * bauN / 100), bankG: 4 + g('bkg'), marktN: 4 + g('mkl'), marktK: .9 + g('mkk') / 100,
    grossN: fl.greif ? 4 + g('grn') : 0, grossW: pc('grw'), grossT: pc('grs'), tfisch: fl.tfisch ? 4 + g('tfn') : 0, assel: fl.assel ? 1 + g('asn') : 0, asselW: pc('asw'), liftT: 4 * pc('lfw')
  };
}
