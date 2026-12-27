'use strict';
// Freiwillige Videos und einmalige Käufe.
// Im Browser sind beide nur Platzhalter: keine Werbung, kein Geld, keine Verbindung nach draußen.
// In der App stellt die Hülle window.KleinesBootApp bereit:
//   video(grund)  → Promise<true, wenn das Video zu Ende geschaut wurde, 'leer', wenn gerade keins da ist>
//   kaufe(id)     → Promise<true, wenn der Kauf bestätigt ist, 'wartet' auf Freigabe durch die Familie, 'fehler' oder false>
//   kaeufe(neu)   → Promise<[id, …]>, alles, was dem Konto im Store gehört. neu: vorher frisch beim Store fragen
//   preis(id)     → '2,99 €', so wie der Store ihn liefert
//   laden()       → Promise, holt die Preise nach, falls der Store beim Start nicht geantwortet hat
//   wahl()        → Promise, öffnet die Einwilligung für Videos noch einmal
//   seite(name)   → zeigt datenschutz, impressum, hilfe oder lizenzen
//   rang          → weltweite Bestenlisten, siehe Welt in liste.js:
//     stand()               → Promise<'aus' | 'an' | 'anmelden'>, bei 'aus' fragt die App nirgends nach
//     mit(an)               → Promise<wie stand>, schaltet das Mitmachen ein oder aus
//     melde(punkte)         → Promise<true, wenn Game Center sie angenommen hat>, dort zählt immer der beste Wert
//     hole(nurFreunde)      → Promise<{L: [{p, n, w, ich}], nah, ich, zahl}>, nah sind die Plätze um ich herum
//     auf()                 → zeigt Apples eigene Ansicht
// Ändert sich im Store etwas von allein, schickt die Hülle das Ereignis 'kleinesboot-kauf' an window.
const Angebot = (() => {
  const NAME = 'kleines-boot-kauf', app = () => window.KleinesBootApp || null, IDS = ['werbefrei', 'winter', 'laternen'];
  let K = { nr: 0, hab: [] }; const rein = d => d && Array.isArray(d.hab) ? { nr: +d.nr || 0, hab: IDS.filter(i => d.hab.includes(i)) } : null;
  try { K = rein(JSON.parse(localStorage.getItem(NAME) || 'null')) || K; } catch { }
  const merke = () => { try { localStorage.setItem(NAME, JSON.stringify(K)); } catch { } };
  const setze = (id, an) => { if (!IDS.includes(id) || K.hab.includes(id) === an) return; K = { nr: K.nr + 1, hab: IDS.filter(i => i === id ? an : K.hab.includes(i)) }; merke(); };
  return {
    get echt() { return !!app(); }, hat: id => K.hab.includes(id), get stand() { return K; }, setze,
    misch(d) { d = rein(d); if (d && d.nr > K.nr && !app()) { K = d; merke(); return true; } return false; }, // Stand aus dem Konto. In der App gilt nur der Store.
    video: async grund => { try { return await app().video(grund); } catch { return 'leer'; } },
    kaufe: async id => { try { const r = await app().kaufe(id); if (r === true) setze(id, true); return r; } catch { return 'fehler'; } },
    zurueck: async neu => { if (!app()) return false; try { const L = await app().kaeufe(!!neu); for (const i of IDS) setze(i, L.includes(i)); return true; } catch { return false; } },
    preis: id => { try { return app() && app().preis(id) || ''; } catch { return ''; } },
    laden: async () => { try { await app().laden(); return true; } catch { return false; } },
    wahl: () => { try { return app().wahl(); } catch { } }, seite: n => { try { app().seite(n); } catch { } }
  };
})();
// In der App reicht das Bild bis an den Rand, die Knöpfe bleiben im sicheren Bereich (siehe .app in stil.css)
if (Angebot.echt) { document.documentElement.classList.add('app'); const m = document.querySelector('meta[name=viewport]'); if (m) m.content += ',viewport-fit=cover'; }
// Pakete: nur fürs Auge. teile = Rumpf, Segel, Schmuck, Galionsfigur
const PAKETE = [
  { id: 'winter', name: 'Winterhafen', text: 'Schnee auf den Dächern, Eis am Steg und ein Pinguin am Bug.', teile: { rumpf: 'eisblau', segel: 'eisblume', wimpel: 'eislichter', figur: 'pinguin' }, insel: ['schneehaus', 'iglu', 'eisbahn', 'pinguin'] },
  { id: 'laternen', name: 'Laternenfest', text: 'Bunte Lampions über dem ganzen Dorf und ein Fuchs, der den Weg leuchtet.', teile: { rumpf: 'glut', segel: 'lampion', wimpel: 'lampions', figur: 'fuchs' }, insel: ['teehaus', 'lichttor', 'lichtbaum', 'fuchs'] }
];
