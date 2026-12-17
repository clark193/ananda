/* Trilha (arquivo) + efeitos sintetizados na hora. O relógio do clipe é a própria música. */
window.Som = (() => {
  const faixa = document.getElementById("trilha");
  let ac, saida, rev, ruido, ligado = true, rodando = false, rel = 0, livre = false;
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  function preparar() {
    if (ac) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    saida = ac.createGain(); saida.gain.value = ligado ? .8 : 0; saida.connect(comp);
    const n = ac.sampleRate * 2.6, b = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
    const conv = ac.createConvolver(); conv.buffer = b; rev = ac.createGain(); rev.gain.value = .3; rev.connect(conv); conv.connect(saida);
    ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const r = ruido.getChannelData(0); for (let i = 0; i < r.length; i++) r[i] = Math.random() * 2 - 1;
    ac.resume();
  }
  function voz(tipo, f, t, dur, vol, ataque, solta, ate, tempo) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + tempo);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.setValueAtTime(vol, t + Math.max(ataque, dur));
    g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(ataque, dur) + solta);
    o.connect(g); g.connect(saida); g.connect(rev); o.start(t); o.stop(t + Math.max(ataque, dur) + solta + .05);
  }
  function chiado(t, dur, vol, tipo, f, ate) {
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; s.loop = true; q.type = tipo; q.frequency.setValueAtTime(f, t);
    if (ate) q.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(q); q.connect(g); g.connect(saida); g.connect(rev); s.start(t, Math.random() * .4); s.stop(t + dur + .05);
  }
  const EF = {
    bipe: t => voz("square", 1175, t, .045, .06, .002, .05),
    plantar: t => { chiado(t, .4, .4, "lowpass", 700); voz("sine", 120, t, .05, .6, .003, .4, 40, .3); [.18, .3, .42].forEach(a => voz("square", 1175, t + a, .045, .07, .002, .05)); voz("square", 1568, t + .6, .12, .07, .002, .12); },
    lamina: t => { chiado(t - .0, .16, .28, "highpass", 2600); [2093, 3136, 4410].forEach((f, i) => voz("sine", f, t + .1, 0, .06 / (i + 1), .002, .45)); },
    tiro: t => { chiado(t, .16, .5, "bandpass", 1500, 500); chiado(t, .04, .4, "highpass", 4000); voz("sine", 150, t, .02, .5, .002, .14, 45, .1); },
    headshot: t => { EF.tiro(t); [1860, 2790, 4185, 5230].forEach((f, i) => voz("sine", f, t, 0, .14 / (i + 1), .001, .45 - i * .07)); },
    clove: t => [0, 3, 7, 10, 15].forEach((n, i) => voz("sine", hz(84 + n), t + i * .05, .02, .04, .01, .6)),
    hush: t => { voz("sine", 70, t, .3, .25, .05, .5, 330, .5); voz("triangle", 140, t, .3, .07, .05, .5, 660, .5); },
    corte: t => chiado(t, .34, .3, "bandpass", 500, 5200),
    carga: t => { voz("sawtooth", 90, t, .5, .07, .45, .04, 1700, .55); for (let i = 0; i < 7; i++) voz("square", 1175, t + .525 * (1 - .62 ** i), .02, .05, .002, .02); },
    explosao: t => { voz("sine", 110, t, .3, .8, .004, 2.4, 26, 1.6); chiado(t, 2.8, .6, "lowpass", 1100, 120); chiado(t, .5, .35, "highpass", 1800); },
    trovao: t => { chiado(t, 2.2, .4, "lowpass", 420, 60); chiado(t, .12, .16, "highpass", 3000); },
    coracao: t => { voz("sine", 62, t, .05, .5, .005, .16, 38, .1); voz("sine", 54, t + .2, .05, .35, .005, .2, 34, .1); },
    ace: t => [65, 68, 72, 75, 80].forEach((n, i) => { voz("triangle", hz(n + 12), t + i * .075, .05, .11, .003, .5); voz("sawtooth", hz(n), t + i * .075, .03, .03, .003, .25); })
  };
  document.addEventListener("visibilitychange", () => {
    if (!rodando) return;
    if (document.hidden) { faixa.pause(); ac && ac.suspend(); } else { faixa.play().catch(() => {}); ac && ac.resume(); }
  });

  return {
    async baixar(avisa) { // a musica inteira antes de comecar: a internet nao trava mais o clipe
      try {
        const r = await fetch("trilha.mp3"); if (!r.ok || !r.body) throw 0;
        const total = +r.headers.get("content-length") || 9374824, le = r.body.getReader(), partes = []; let n = 0;
        for (;;) { const { done, value } = await le.read(); if (done) break; partes.push(value); avisa(Math.min(99, Math.round((n += value.length) / total * 100))); }
        faixa.src = URL.createObjectURL(new Blob(partes, { type: "audio/mpeg" }));
      } catch (e) { faixa.src = "trilha.mp3"; } // sem fetch, toca enquanto baixa
    },
    comecar(t = 0) { // precisa ser chamado dentro do clique
      preparar(); rodando = true; livre = false; rel = t; faixa.volume = .92; faixa.muted = !ligado;
      try { faixa.currentTime = t; } catch (e) { /* ainda sem metadados: comeca do zero */ }
      const p = faixa.play(); if (p) p.catch(() => { livre = true; });
      faixa.onerror = () => { livre = true; }; // sem musica, o clipe anda sozinho
    },
    relogio(dt) { // suaviza o tempo do audio para nao tremer
      if (!rodando || document.hidden) return rel;
      if (livre || faixa.ended) return rel += dt;
      if (faixa.paused || faixa.readyState < 3) return rel;
      const dif = faixa.currentTime - (rel += dt);
      return rel = Math.abs(dif) > .12 ? faixa.currentTime : rel + dif * .12;
    },
    esperando: () => rodando && !livre && !faixa.ended && faixa.readyState < 3,
    fx(n) { if (ac && ligado && ac.state === "running") EF[n](ac.currentTime + .005); },
    alternar() { ligado = !ligado; faixa.muted = !ligado; if (saida) saida.gain.value = ligado ? .8 : 0; return ligado; }
  };
})();
