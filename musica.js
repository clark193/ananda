/* Trilha original, tocada ao vivo pelo navegador. As camadas entram conforme a cena. */
window.Musica = (() => {
  const BPM = 76, SEMI = 60 / BPM / 4;
  const ACORDES = [
    { b: 41, n: [56, 60, 65, 67] },  // Fm9
    { b: 37, n: [56, 61, 65, 68] },  // Db
    { b: 34, n: [58, 61, 65, 70] },  // Bbm
    { b: 36, n: [55, 60, 64, 67] }   // C maior, a tensao do menor harmonico
  ];
  const ARP = [0, 2, 1, 3, 2, 0, 3, 1, 0, 2, 3, 1, 2, 3, 1, 2];
  // melodia: [compasso, semicolcheia, nota, duração]
  const MELODIA = [
    [0, 0, 72, 6], [0, 8, 77, 4], [0, 12, 80, 4], [1, 0, 80, 10], [1, 12, 77, 4],
    [2, 0, 77, 6], [2, 8, 73, 4], [2, 12, 70, 4], [3, 0, 76, 14],
    [4, 0, 72, 6], [4, 8, 77, 4], [4, 12, 84, 4], [5, 0, 85, 8], [5, 8, 80, 8],
    [6, 0, 82, 6], [6, 8, 77, 8], [7, 0, 79, 6], [7, 8, 76, 8]
  ];
  const PENTA = [65, 68, 70, 72, 75, 77, 80, 82, 84, 87];
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  let ac, mestre, seco, eco, rev, padFiltro, duck, ruido, analise, dados, timer;
  let bipes = 0, passo = 0, prox = 0, cena = 0, ligado = true;

  function impulso(seg) {
    const n = ac.sampleRate * seg, b = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let lp = 0;
      for (let i = 0; i < n; i++) {
        const k = i / n;
        lp += ((Math.random() * 2 - 1) - lp) * (.65 - k * .5);
        d[i] = lp * (1 - k) ** 2.6;
      }
    }
    return b;
  }
  const ganho = (v, ...saidas) => { const g = ac.createGain(); g.gain.value = v; saidas.forEach(s => g.connect(s)); return g; };

  function iniciar() {
    if (ac) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4;
    mestre = ganho(0); mestre.connect(comp); comp.connect(ac.destination);
    analise = ac.createAnalyser(); analise.fftSize = 256; dados = new Uint8Array(128); mestre.connect(analise);
    seco = ganho(1, mestre);
    const conv = ac.createConvolver(); conv.buffer = impulso(3.6); conv.connect(ganho(.9, mestre));
    rev = ganho(1, conv);
    // eco pingue-pongue
    const d1 = ac.createDelay(1), d2 = ac.createDelay(1);
    d1.delayTime.value = d2.delayTime.value = SEMI * 3;
    const fb = ganho(.42, d1); eco = ganho(.5, d1);
    const pan = v => { if (!ac.createStereoPanner) return ganho(.7, mestre); const p = ac.createStereoPanner(); p.pan.value = v; p.connect(ganho(.7, mestre, rev)); return p; };
    d1.connect(pan(-.7)); d1.connect(d2); d2.connect(pan(.7)); d2.connect(fb);
    // pads passam por um filtro que respira
    duck = ganho(1, seco, rev);
    padFiltro = ac.createBiquadFilter(); padFiltro.type = "lowpass"; padFiltro.frequency.value = 650; padFiltro.Q.value = 1.2; padFiltro.connect(duck);
    const lfo = ac.createOscillator(); lfo.frequency.value = .07; lfo.connect(ganho(260, padFiltro.frequency)); lfo.start();
    const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    ruido = nb;
    ac.resume();
    mestre.gain.linearRampToValueAtTime(ligado ? .62 : 0, ac.currentTime + 2.5);
    prox = ac.currentTime + .08;
    timer = setInterval(agendar, 40);
  }

  function voz(tipo, f, t, dur, vol, ataque, solta, destinos, desafino = 0) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.value = f; o.detune.value = desafino;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + ataque);
    g.gain.setValueAtTime(vol, Math.max(t + ataque, t + dur));
    g.gain.exponentialRampToValueAtTime(.0001, Math.max(t + ataque, t + dur) + solta);
    o.connect(g); destinos.forEach(d => g.connect(d));
    o.start(t); o.stop(Math.max(t + ataque, t + dur) + solta + .05);
    return o;
  }
  function sino(m, t, vol) {
    voz("triangle", hz(m), t, 0, vol, .004, .55, [seco, eco, rev]);
    voz("sine", hz(m + 12), t, 0, vol * .35, .003, .25, [seco, eco]);
  }
  function campana(t, vol) { // sino de igreja: parciais desafinados de proposito
    [[.5, 1, 5], [1, .8, 4], [1.2, .55, 3], [1.5, .35, 2.4], [2, .45, 2], [2.74, .22, 1.3], [4.1, .12, .7]]
      .forEach(([r, v, d]) => voz("sine", 174.6 * r, t, 0, vol * v, .004, d, [seco, rev]));
  }
  function chiado(t, dur, vol, tipo, freq, destinos) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = ruido; f.type = tipo; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); destinos.forEach(d => g.connect(d));
    s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  function bumbo(t) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(125, t); o.frequency.exponentialRampToValueAtTime(43, t + .12);
    g.gain.setValueAtTime(.75, t); g.gain.exponentialRampToValueAtTime(.0001, t + .5);
    o.connect(g); g.connect(seco); o.start(t); o.stop(t + .55);
    duck.gain.cancelScheduledValues(t);
    duck.gain.setValueAtTime(.45, t); duck.gain.linearRampToValueAtTime(1, t + .42);
  }

  function agendar() {
    if (ac.state !== "running") return;
    if (prox < ac.currentTime - .3) prox = ac.currentTime + .05;
    while (prox < ac.currentTime + .2) { tocar(passo, prox); prox += SEMI; passo++; }
  }
  function tocar(p, t) {
    const s = p % 16, comp = Math.floor(p / 16), a = ACORDES[comp % 4], bar = SEMI * 16;
    if (s === 0) {
      a.n.forEach(m => { voz("sawtooth", hz(m), t, bar * .8, .034, .9, 1.6, [padFiltro], -8); voz("sawtooth", hz(m), t, bar * .8, .034, .9, 1.6, [padFiltro], 8); });
      a.n.forEach(m => { voz("sine", hz(m + 12), t, bar * .85, .016, .12, .5, [duck]); voz("sine", hz(m + 19), t, bar * .85, .007, .12, .5, [duck]); }); // orgao
      if (comp % 4 === 0) campana(t, .11);
      voz("sine", hz(a.b), t, bar * .85, cena ? .26 : .12, .06, .5, [duck]);
      if (cena) voz("triangle", hz(a.b), t, bar * .4, .09, .03, .8, [duck]);
    }
    if (cena < 1) { if (s % 8 === 4) sino(a.n[(p >> 3) % 4] + 12, t, .05); return; }
    const calmo = cena === 6;
    if (cena === 7) { const cada = [8, 4, 4, 2][Math.min(3, bipes >> 4)]; bipes++; if (s % cada === 0) voz("square", 1175, t, .05, .035, .002, .04, [seco, rev]); } else bipes = 0;
    if (s === 0 || s === 10 || (s === 7 && comp % 2 && !calmo)) bumbo(t);
    if (s % 2 === 0 || cena >= 3) sino(a.n[ARP[s]] + 12, t + (s % 2) * SEMI * .16, s % 4 === 0 ? .075 : .042);
    if (s === 8 && cena >= 2) { chiado(t, .2, .2, "bandpass", 1700, [seco, rev]); chiado(t + .012, .12, .12, "highpass", 3000, [rev]); }
    if (cena >= 3 && !calmo && s % 2 === 0) chiado(t + (s % 4 ? SEMI * .12 : 0), s === 14 ? .16 : .045, s % 4 ? .07 : .035, "highpass", 7500, [seco]);
    if (cena >= 2) for (const [c, q, m, d] of MELODIA) if (c === comp % 8 && q === s) {
      const o = voz("sine", hz(m), t, d * SEMI * .85, .085, .07, .5, [seco, eco, rev]);
      o.frequency.setValueAtTime(hz(m - 1), t); o.frequency.exponentialRampToValueAtTime(hz(m), t + .09);
      const v = ac.createOscillator(); v.frequency.value = 5.1; v.connect(ganho(hz(m) * .006, o.frequency)); v.start(t + .2); v.stop(t + d * SEMI + .6);
    }
  }

  document.addEventListener("visibilitychange", () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

  return {
    iniciar,
    cena(n) { cena = n; if (ac) padFiltro.frequency.setTargetAtTime([420, 900, 1050, 1300, 1900, 1400, 800, 1100, 2300][n] || 900, ac.currentTime, 1.2); },
    nota(i, vol = .13) { if (ac && ligado) sino(PENTA[Math.abs(i) % PENTA.length], ac.currentTime + .005, vol); },
    lamina() { // vento cortando e metal
      if (!ac || !ligado) return; const t = ac.currentTime + .005;
      chiado(t, .22, .3, "highpass", 2600, [seco, rev]);
      [2093, 3136, 4410].forEach((f, i) => voz("sine", f, t + .13, 0, .035 / (i + 1), .002, .5, [seco, rev]));
    },
    ace() { if (!ac || !ligado) return; const t = ac.currentTime; bumbo(t); campana(t, .2); [72, 77, 80, 84, 89].forEach((m, i) => sino(m, t + i * .075, .13)); },
    subida(k) { if (ac) padFiltro.frequency.setTargetAtTime(420 + k * 2400, ac.currentTime, .05); },
    impacto() {
      if (!ac) return; const t = ac.currentTime;
      passo = 0; prox = t + .02;
      chiado(t, 2.2, .22, "lowpass", 2600, [seco, rev]);
      campana(t, .26); [53, 60, 65, 68, 72].forEach((m, i) => sino(m + 12, t + i * .06, .09));
    },
    alternar() { ligado = !ligado; if (ac) { ac.resume(); mestre.gain.cancelScheduledValues(ac.currentTime); mestre.gain.setTargetAtTime(ligado ? .62 : 0, ac.currentTime, .15); } return ligado; },
    niveis() { // quatro faixas para as barrinhas e o pulso da aura
      if (!ac || !ligado) return [0, 0, 0, 0];
      analise.getByteFrequencyData(dados);
      return [1, 3, 7, 16].map(i => (dados[i] + dados[i + 1]) / 510);
    }
  };
})();
