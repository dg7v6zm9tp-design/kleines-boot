'use strict';
// Freiwillige Videos und einmalige Käufe.
// Im Browser sind beide nur Platzhalter: keine Werbung, kein Geld, keine Verbindung nach draußen.
// In der App stellt die Hülle window.KleinesBootApp bereit:
//   video(grund)  → Promise<true, wenn das Video zu Ende geschaut wurde>
//   kaufe(id)     → Promise<true, wenn der Kauf bestätigt ist>
//   kaeufe()      → Promise<[id, …]>, alles, was dem Konto im Store gehört
//   preis(id)     → '2,99 €', so wie der Store ihn liefert
const Angebot = (() => {
  const NAME = 'kleines-boot-kauf', app = () => window.KleinesBootApp || null, IDS = ['werbefrei', 'winter', 'laternen'];
  let K = { nr: 0, hab: [] }; const rein = d => d && Array.isArray(d.hab) ? { nr: +d.nr || 0, hab: IDS.filter(i => d.hab.includes(i)) } : null;
  try { K = rein(JSON.parse(localStorage.getItem(NAME) || 'null')) || K; } catch { }
  const merke = () => { try { localStorage.setItem(NAME, JSON.stringify(K)); } catch { } };
  const setze = (id, an) => { if (!IDS.includes(id) || K.hab.includes(id) === an) return; K = { nr: K.nr + 1, hab: IDS.filter(i => i === id ? an : K.hab.includes(i)) }; merke(); };
  return {
    get echt() { return !!app(); }, hat: id => K.hab.includes(id), get stand() { return K; }, setze,
    misch(d) { d = rein(d); if (d && d.nr > K.nr && !app()) { K = d; merke(); return true; } return false; }, // Stand aus dem Konto. In der App gilt nur der Store.
    video: async grund => { try { return !!await app().video(grund); } catch { return false; } },
    kaufe: async id => { try { const ok = !!await app().kaufe(id); if (ok) setze(id, true); return ok; } catch { return false; } },
    zurueck: async () => { if (!app()) return false; try { const L = await app().kaeufe(); for (const i of IDS) setze(i, L.includes(i)); return true; } catch { return false; } },
    preis: id => { try { return app() && app().preis(id) || ''; } catch { return ''; } }
  };
})();
// Pakete: nur fürs Auge. teile = Rumpf, Segel, Schmuck, Galionsfigur
const PAKETE = [
  { id: 'winter', name: 'Winterhafen', text: 'Schnee auf den Dächern, Eis am Steg und ein Pinguin am Bug.', teile: { rumpf: 'eisblau', segel: 'eisblume', wimpel: 'eislichter', figur: 'pinguin' }, insel: ['schneehaus', 'iglu', 'eisbahn', 'pinguin'] },
  { id: 'laternen', name: 'Laternenfest', text: 'Bunte Lampions über dem ganzen Dorf und ein Fuchs, der den Weg leuchtet.', teile: { rumpf: 'glut', segel: 'lampion', wimpel: 'lampions', figur: 'fuchs' }, insel: ['teehaus', 'lichttor', 'lichtbaum', 'fuchs'] }
];
