'use strict';
// Das Lied vom kleinen Boot. Ein Walzer in A, jedes Instrument spielt seine eigene Stimme.
const Musik = (() => {
  const SCHLAG = 60 / 104, TAKTE = 16; // Akkorde als Halbtöne über A (220 Hz)
  const AK = [[0, 4, 7], [0, 4, 7], [-3, 0, 4], [-3, 0, 4], [5, 9, 12], [0, 4, 7], [2, 5, 9], [-5, -1, 2], [0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14], [0, 4, 7], [5, 9, 12], [-5, -1, 2], [0, 4, 7]];
  // Melodie: [Schlag, Ton, Länge in Schlägen]
  const MEL = [[0, 7, 2], [2, 9, 1], [3, 12, 2], [5, 9, 1], [6, 7, 2], [8, 4, 1], [9, 4, 3], [12, 5, 1], [13, 9, 1], [14, 12, 1], [15, 7, 2], [17, 4, 1], [18, 2, 1], [19, 5, 1], [20, 4, 1], [21, 2, 3], [24, 7, 2], [26, 9, 1], [27, 12, 2], [29, 9, 1], [30, 14, 1], [31, 12, 1], [32, 9, 1], [33, 11, 2], [35, 7, 1], [36, 12, 2], [38, 7, 1], [39, 9, 1], [40, 7, 1], [41, 5, 1], [42, 4, 1], [43, 2, 1], [44, -1, 1], [45, 0, 3]];
  const GEGEN = [[0, 4, 3], [3, 4, 3], [6, 0, 3], [9, 0, 3], [12, 9, 3], [15, 7, 3], [18, 5, 3], [21, 7, 3], [24, 4, 3], [27, 4, 3], [30, 9, 3], [33, 7, 3], [36, 4, 3], [39, 5, 3], [42, 2, 3], [45, 4, 3]];
  let ac = null, aus = null, filt = null, rausch = null, naechst = 0, schlag = 0, wellen = {};
  const hz = h => 220 * 2 ** (h / 12);
  function auf(kontext, ziel) {
    if (ac === kontext) return; ac = kontext; aus = ac.createGain(); aus.gain.value = 0; filt = ac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 9000; aus.connect(filt); filt.connect(ziel); naechst = 0; schlag = 0;
    const n = ac.createBuffer(1, ac.sampleRate * .4, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; rausch = n;
    wellen = { akk: ac.createPeriodicWave(new Float32Array([0, 0, 0, 0, 0, 0, 0]), new Float32Array([0, 1, .55, .5, .22, .2, .1])), floete: ac.createPeriodicWave(new Float32Array([0, 0, 0, 0]), new Float32Array([0, 1, .16, .07])), geige: ac.createPeriodicWave(new Float32Array(8), new Float32Array([0, 1, .62, .5, .3, .3, .16, .1])), chor: ac.createPeriodicWave(new Float32Array(6), new Float32Array([0, 1, .42, .1, .16, .05])) };
  }
  function ton(t, h, l, v, form, an, ab, zit = 0) { // Ein gehaltener Ton mit An- und Abklingen
    const o = ac.createOscillator(), g = ac.createGain(); if (typeof form === 'string') o.type = form; else o.setPeriodicWave(form); o.frequency.value = hz(h); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + an); g.gain.setValueAtTime(v, t + Math.max(an, l - ab)); g.gain.linearRampToValueAtTime(0, t + l + .02);
    if (zit) { const z = ac.createOscillator(), q = ac.createGain(); z.frequency.value = 5.2; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(zit, t + Math.min(.4, l * .6)); z.connect(q); q.connect(o.detune); z.start(t); z.stop(t + l + .05); }
    o.connect(g); g.connect(aus); o.start(t); o.stop(t + l + .05);
  }
  function zupf(t, h, v, d, form = 'triangle') { const o = ac.createOscillator(), g = ac.createGain(); o.type = form; o.frequency.value = hz(h); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(aus); o.start(t); o.stop(t + d + .03); }
  function wisch(t, v, f, d) { const q = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(); q.buffer = rausch; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = .8; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + d); q.connect(b); b.connect(g); g.connect(aus); q.start(t); q.stop(t + d + .02); }
  function spiele(i, t, da) { // Alles, was auf Schlag i beginnt
    const takt = Math.floor(i / 3), z = i % 3, A = AK[takt], S = SCHLAG, fuehrt = da.has('floete') ? 'floete' : da.has('geige') ? 'geige' : da.has('git') ? 'git' : 'akk';
    if (da.has('akk')) { if (z === 0) for (const h of A) ton(t, h, S * 2.9, .016, wellen.akk, .12, .25); }
    if (da.has('bass')) { if (z === 0) zupf(t, A[0] - 24 + (takt % 2 ? 7 : 0) + (A[0] < -4 ? 12 : 0), .15, 1.1, 'sine'); if (z === 0) zupf(t, A[0] - 12, .03, .5); }
    if (da.has('tromm')) { if (z === 0) { zupf(t, -27, .16, .16, 'sine'); wisch(t, .03, 300, .1); } else wisch(t, z === 1 ? .022 : .016, 3800, .09); if (takt % 4 === 3 && z === 2) wisch(t + S / 2, .016, 3800, .07); }
    if (da.has('git') && z) A.forEach((h, k) => zupf(t + k * .018, h, .034, .7)); else if (da.has('git')) zupf(t, A[0] - 12, .05, .9);
    if (da.has('harfe')) for (let k = 0; k < 2; k++) { const j = z * 2 + k; zupf(t + k * S / 2, A[j % 3] + 12 * Math.floor(j / 3) + 12, .03, 1.5, 'sine'); }
    if (da.has('glock')) { if ((takt % 2 && z === 2) || (takt % 4 === 0 && z === 0)) { const h = A[(takt + z) % 3] + 24; zupf(t, h, .035, 1.6, 'sine'); zupf(t, h + 19, .009, .7, 'sine'); } }
    for (const [b, h, l] of MEL) if (b === i) { const d = l * S;
      if (fuehrt === 'akk' && da.has('akk')) ton(t, h, d * .94, .034, wellen.akk, .05, .1, 9); if (fuehrt === 'git') zupf(t, h + 12, .075, 1.1); if (da.has('floete')) ton(t, h + 12, d * .95, .042, wellen.floete, .06, .1, 15); else if (da.has('geige')) ton(t, h, d * .97, .034, wellen.geige, .08, .1, 16);
      if (da.has('glock') && !da.has('akk')) zupf(t, h + 12, .05, 1.2, 'sine'); if (da.has('chor')) for (const [q, v] of [[0, .034], [-12, .03]]) { ton(t, h + q - .05, d * .98, v * .6, wellen.chor, .1, .14, 12); ton(t + .012, h + q + .07, d * .98, v * .6, wellen.chor, .12, .14, 9); }
      if (da.has('brumm')) ton(t, h - 24, d * .9, .05, wellen.geige, .08, .12, 20); }
    if (da.has('geige') && da.has('floete')) for (const [b, h, l] of GEGEN) if (b === i) ton(t, h, l * S * .98, .022, wellen.geige, .16, .2, 15);
  }
  // Wird jedes Bild aufgerufen und plant eine Viertelsekunde voraus
  function takt(da, laut, dumpf) {
    if (!ac || ac.state !== 'running') return; const t = ac.currentTime; aus.gain.setTargetAtTime(da.size ? laut : 0, t, .5); filt.frequency.setTargetAtTime(dumpf ? 750 : 9000, t, .4); if (!da.size) { naechst = 0; return; }
    if (naechst < t) { naechst = t + .12; if (schlag % 3) schlag += 3 - schlag % 3; } while (naechst < t + .28) { spiele(schlag % (TAKTE * 3), naechst, da); schlag++; naechst += SCHLAG; }
  }
  return { auf, takt };
})();
