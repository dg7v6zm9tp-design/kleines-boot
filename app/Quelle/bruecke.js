// Verbindet das Spiel mit der App. Läuft vor allen anderen Skripten. Was das Spiel erwartet, steht in angebot.js.
(() => {
  const STAND = /*STAND*/{}, ruf = (was, daten) => webkit.messageHandlers.boot.postMessage({ was, ...daten });

  // iOS darf den Speicher der Webansicht leeren. Darum liegt jeder Spielstand zusätzlich in einer Datei der App.
  const P = Storage.prototype, setz = P.setItem, weg = P.removeItem, merken = (name, wert) => { ruf('merken', wert === null ? { name } : { name, wert }).catch(() => { }); };
  for (const [k, v] of Object.entries(STAND)) if (localStorage.getItem(k) === null) setz.call(localStorage, k, v);
  P.setItem = function (k, v) { merken(String(k), String(v)); setz.call(this, k, v); };
  P.removeItem = function (k) { merken(String(k), null); weg.call(this, k); };

  let preise = {}; const laden = async () => { preise = await ruf('preise') || {}; };
  window.KleinesBootApp = {
    video: async () => { const r = await ruf('video'); return r === 'leer' ? r : r === 'ja'; },
    kaufe: async id => { const r = await ruf('kaufe', { id }); return r === 'ja' ? true : r === 'nein' ? false : r; },
    kaeufe: neu => ruf('kaeufe', { neu }),
    preis: id => preise[id] || '',
    laden, wahl: () => ruf('wahl'), seite: name => ruf('seite', { name }),
    rang: {
      stand: () => ruf('rangstand'), mit: an => ruf('rangmit', { an }), melde: werte => ruf('rangmelde', { werte }),
      hole: (liste, zeit, freunde) => ruf('ranghole', { liste, zeit, freunde }), auf: liste => ruf('rangauf', { liste })
    }
  };
  laden().catch(() => { });
})();
