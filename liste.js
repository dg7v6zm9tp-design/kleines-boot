'use strict';
// Bestenlisten. Jeder Spielstand merkt sich seine fünf besten Fahrten je Liste, angezeigt werden alle drei Stände zusammen.
// In der App kommt auf Wunsch die weltweite Rangliste über Apples Game Center dazu (siehe rang in angebot.js).
// Gezählt wird nur, was sich nicht kaufen lässt: Rückenwind und doppelte Ladung ändern an diesen vier Listen nichts.
const Liste = (() => {
  const JE = 5, ZEIGE = 10;
  // welt: So steht der Wert in der Rangliste von Apple, immer als ganze Zahl
  const L = [
    { id: 'tag', name: 'Fahrt des Tages', eh: 'Punkte', ein: 'Punkt', text: 'Alle bekommen dasselbe Leihboot und dieselbe Aufgabe. Wer genau das Ziel für Gold erreicht, bekommt 1.000 Punkte.', welt: w => w, aus: n => n },
    { id: 'regatta', name: 'Regatta', ritt: 'tore', eh: 'Tore', ein: 'Tor', text: 'So viele Bojentore in einer einzigen Fahrt.', welt: w => w, aus: n => n },
    { id: 'takt', name: 'Schneller Takt', ritt: 'takt', eh: 'im Rhythmus', ein: 'im Rhythmus', text: 'Der längste Rhythmus, wenn er doppelt so schnell abreißt.', welt: w => w, aus: n => n },
    { id: 'weit', name: 'Weites Meer', eh: 'Seemeilen', ein: 'Seemeile', text: 'So weit warst du vom Heimathafen entfernt.', welt: w => Math.floor(w / MEILE * 10), aus: n => n * MEILE / 10 }
  ];
  const von = id => L.find(q => q.id === id), punkte = (r, n) => Math.round(n / r.ziel[2] * 1000);
  const zahlText = (id, w) => id === 'weit' ? (Math.floor(w / MEILE * 10) / 10).toLocaleString('de-DE', { maximumFractionDigits: 1 }) : Math.round(w).toLocaleString('de-DE');
  const wert = (id, w) => `${zahlText(id, w)} <small>${zahlText(id, w) === '1' ? von(id).ein : von(id).eh}</small>`;
  // Ein Eintrag ist [Wert, Fahrt oder Datum, Zusatz]. Dieselbe Fahrt und derselbe Tag stehen nur einmal da, mit dem besten Wert.
  function trag(S, id, w, marke, zusatz = '') {
    w = Math.round(w); if (!(w > 0)) return; const T = S.top[id] || [], alt = T.find(q => q[1] === marke); if (alt && alt[0] >= w) return;
    S.top[id] = [...T.filter(q => q !== alt), [w, marke, zusatz]].sort((a, b) => b[0] - a[0]).slice(0, JE);
  }
  function fahrt(S, W, nr) { // nach jeder Fahrt, die im Spielstand zählt
    if (W.weit) trag(S, 'weit', W.weit.weiteste, nr); else if (W.ritt) { const q = L.find(q => q.ritt === W.ritt.id); if (q) trag(S, q.id, W.rittN, nr); }
  }
  function aus(S) { // Stände von früher: Was sie schon wissen, kommt mit. Fahrt 0 heißt „früher einmal“.
    S.top = {}; for (const q of S.tagf.letzte) { try { const r = tagesritt(q.am); if (r.name === q.name) trag(S, 'tag', punkte(r, q.n), q.am, r.name); } catch { } }
    for (const q of L) if (q.ritt) trag(S, q.id, S.best[q.ritt] || 0, 0); trag(S, 'weit', S.weit.rekord, 0);
  }
  const alle = (id, staende) => staende.flatMap(({ n, S }) => ((S.top || {})[id] || []).map(([w, marke, zusatz]) => ({ w, marke, zusatz, n }))).sort((a, b) => b.w - a.w).slice(0, ZEIGE);
  const platz = (id, w, staende) => 1 + alle(id, staende).filter(q => q.w > w).length;

  // --- Weltweit. Vor „Mitmachen“ fragt die App nirgends nach und schickt nichts.
  const MERK = 'kleines-boot-rang', app = () => (window.KleinesBootApp || {}).rang || null, D = {};
  let stand = 'aus', offen = {}; try { const o = JSON.parse(localStorage.getItem(MERK) || 'null'); if (o && typeof o === 'object') offen = o; } catch { }
  const merke = () => { try { localStorage.setItem(MERK, JSON.stringify(offen)); } catch { } };
  async function sende() { // Was ohne Netz liegen blieb, geht beim nächsten Mal mit
    if (stand !== 'an' || !Object.keys(offen).length) return; const P = { ...offen }; let ok = false; try { ok = await app().melde(P) === true; } catch { }
    if (!ok) return; for (const k in P) { if (offen[k] === P[k]) delete offen[k]; } for (const k in D) delete D[k]; merke();
  }
  const Welt = {
    get da() { return !!app(); }, get stand() { return stand; }, get offen() { return { ...offen }; },
    async start() { if (!app()) return; try { stand = await app().stand(); } catch { stand = 'aus'; } await sende(); },
    async mit(an, beste = {}) {
      try { stand = await app().mit(an); } catch { stand = an ? 'fehler' : 'aus'; } for (const k in D) delete D[k];
      if (!an) { offen = {}; merke(); return; } for (const id in beste) Welt.merk(id, beste[id]); await sende();
    },
    merk(id, w) { const n = von(id).welt(Math.round(w)); if (n > 0) { offen[id] = Math.max(offen[id] || 0, n); merke(); } },
    melde(id, w) { if (!app() || stand === 'aus') return; Welt.merk(id, w); sende(); },
    lies: (id, zeit, kreis) => { const q = D[id + zeit + kreis]; return q && Date.now() - q.um < 6e4 ? q : null; },
    async hole(id, zeit, kreis) {
      let q; try { q = await app().hole(id, zeit, kreis === 'freunde'); } catch { } const f = e => ({ p: +e.p, n: String(e.n || ''), w: von(id).aus(+e.w), ich: !!e.ich });
      return D[id + zeit + kreis] = { um: Date.now(), ok: !!q, L: q ? q.L.map(f) : [], ich: q && q.ich ? f(q.ich) : null, zahl: q ? +q.zahl || 0 : 0 };
    },
    zeig: id => { try { app().auf(id); } catch { } }
  };
  return { L, von, punkte, wert, trag, fahrt, aus, alle, platz, Welt };
})();
