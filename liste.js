'use strict';
// Bestenliste für den gesamten Fortschritt. Die Punkte werden jedes Mal frisch aus dem Spielstand gerechnet.
// Pakete aus dem Kiosk und gekaufte Bootsteile zählen nicht. In der App kommt auf Wunsch die weltweite Rangliste
// über Apples Game Center dazu (siehe rang in angebot.js).
const Liste = (() => {
  const anzahl = o => Object.keys(o || {}).length, stufen = (L, o, max) => L.reduce((a, q) => a + Math.max(0, Math.min(max(q), Math.floor(+(o || {})[q.id] || 0))), 0);
  // je = Punkte pro Stück. Aufträge, Fluten und ferne Inseln gehen immer weiter, darum bleibt auch nach dem letzten Skill Bewegung in der Liste.
  const ARTEN_P = [
    { name: 'Skillstufen', je: 10, n: S => stufen(KARTE.filter(q => q.von), S.lv, q => q.max) },
    { name: 'Arten im Album', je: 20, n: S => anzahl(S.album) },
    { name: 'Medaillen', je: 50, n: S => medSumme(S.med || {}) },
    { name: 'Herzen der Meereswesen', je: 20, n: S => stufen(WESEN, S.wesen, () => HERZEN) },
    { name: 'Hausstufen im Dorf', je: 25, n: S => stufen(BAU, S.bau, () => BAUMAX) },
    { name: 'Briefe', je: 20, n: S => (S.briefe || []).length },
    { name: 'Kuriositäten', je: 30, n: S => (S.kurios || []).length },
    { name: 'Festaufgaben', je: 25, n: S => FESTE.reduce((a, f) => a + festFertig(S, f), 0) },
    { name: 'Fluten', je: 25, n: S => S.fluten || 0 },
    { name: 'Aufträge', je: 2, n: S => S.aufN || 0 },
    { name: 'Inseln im weiten Meer', je: 5, n: S => (S.weit || {}).zahl || 0 }
  ];
  const teile = S => ARTEN_P.map(q => { const n = q.n(S); return { name: q.name, je: q.je, n, p: n * q.je }; }).filter(q => q.n > 0), punkte = S => teile(S).reduce((a, q) => a + q.p, 0);
  const wert = p => `${p.toLocaleString('de-DE')} <small>${p === 1 ? 'Punkt' : 'Punkte'}</small>`;

  // --- Weltweit. Vor „Mitmachen“ fragt die App nirgends nach und schickt nichts.
  const MERK = 'kleines-boot-rang', app = () => (window.KleinesBootApp || {}).rang || null; let stand = 'aus', offen = 0, fort = 0, D = {}, letzte = null;
  try { offen = Math.max(0, Math.floor(+localStorage.getItem(MERK)) || 0); } catch { }
  const merke = () => { try { if (offen) localStorage.setItem(MERK, String(offen)); else localStorage.removeItem(MERK); } catch { } };
  async function sende() { // Was ohne Netz liegen blieb, geht beim nächsten Mal mit
    if (stand !== 'an' || !offen) return; const p = offen; let ok = false; try { ok = await app().melde(p) === true; } catch { }
    if (!ok) return; fort = Math.max(fort, p); if (offen === p) offen = 0; D = {}; merke();
  }
  const Welt = {
    get da() { return !!app(); }, get stand() { return stand; }, get offen() { return offen; }, get letzte() { return letzte; },
    async start(p) { if (!app()) return; try { stand = await app().stand(); } catch { stand = 'aus'; } if (stand !== 'aus') await Welt.melde(p); },
    async mit(an, p) { try { stand = await app().mit(an); } catch { stand = an ? 'fehler' : 'aus'; } D = {}; letzte = null; fort = 0; if (an) await Welt.melde(p); else { offen = 0; merke(); } },
    async melde(p) { if (!app() || stand === 'aus') return; if (p > offen && p > fort) { offen = p; merke(); } await sende(); },
    lies: kreis => { const q = D[kreis]; return q && Date.now() - q.um < 6e4 ? q : null; },
    async hole(kreis) {
      let q; try { q = await app().hole(kreis === 'freunde'); } catch { } const f = e => ({ p: +e.p, n: String(e.n || ''), w: +e.w, ich: !!e.ich });
      const d = D[kreis] = { um: Date.now(), ok: !!q, L: q ? q.L.map(f) : [], nah: q ? (q.nah || []).map(f) : [], ich: q && q.ich ? f(q.ich) : null, zahl: q ? +q.zahl || 0 : 0 }; if (d.ok && kreis === 'alle') letzte = d; return d;
    },
    vor: (d, w) => [...d.L, ...d.nah].filter(e => !e.ich && e.w > w).sort((a, b) => a.w - b.w), // Wer noch vor diesem Wert liegt, der Nächste zuerst
    zeig: () => { try { app().auf(); } catch { } }
  };
  return { teile, punkte, wert, Welt };
})();
