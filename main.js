/* Direção do clipe: a música manda no tempo, tudo aqui só obedece. */
(() => {
  const RT = window.ROTEIRO, { c, BOOM, FIM } = RT, $ = id => document.getElementById(id), R = Math.random;
  const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = k => k * k * (3 - 2 * k);
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches, camera = $("camera");
  $("convite").textContent = RT.convite; $("plantar").textContent = RT.botao; $("dica").textContent = RT.dica; $("de-novo").textContent = RT.deNovo;

  let w = 0, h = 0, tremor = 0, soco = 0, chicote = 0, ladoChicote = 1, glitch = 0, clarao = 0;
  window.Palco = {
    paraGL: (x, y) => [(x / innerWidth * 2 - 1) * innerWidth / innerHeight, 1 - y / innerHeight * 2],
    tremer(f) { tremor = Math.max(tremor, f); }
  };

  /* grão de filme */
  const gr = document.createElement("canvas"); gr.width = gr.height = 180; const gx = gr.getContext("2d"), gi = gx.createImageData(180, 180);
  for (let i = 0; i < gi.data.length; i += 4) { gi.data[i] = gi.data[i + 1] = gi.data[i + 2] = R() * 255; gi.data[i + 3] = 255; }
  gx.putImageData(gi, 0, 0); $("grao").style.backgroundImage = `url(${gr.toDataURL()})`;

  /* Qualidade: comeca no maximo e desce sozinha se o aparelho nao acompanhar.
     [pixels no maximo, fracao das particulas, copias coloridas do glitch] */
  const NIVEIS = [[2.4e6, 1, true], [1.2e6, .75, true], [6e5, .55, false], [3e5, .5, false]];
  const unica = $("unica"), ux = unica.getContext("2d", { alpha: false }); let nivel = 0, soma = 0, conta = 0, folga = 1.5;
  function qualidade(n) { nivel = Math.min(3, n); soma = conta = 0; folga = .5; document.body.dataset.nivel = nivel; Particulas.aliviar(NIVEIS[nivel][1], NIVEIS[nivel][2]); medir(true); }
  function semPlaca() { // navegador desenhando sem placa de video
    try { const g = document.createElement("canvas").getContext("webgl"), e = g.getExtension("WEBGL_debug_renderer_info"), n = g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER); g.getExtension("WEBGL_lose_context").loseContext(); return /swiftshader|llvmpipe|softpipe|basic render|software/i.test(n); } catch (e) { return false; }
  }
  function observar(bruto) {
    if (bruto > .7 || (folga -= bruto) > 0 || nivel > 2) return; // aba escondida ou acabou de mudar
    soma += bruto; if (++conta < 12 || (soma < 1 && conta < 45)) return;
    const m = soma / conta; soma = conta = 0; if (m > 1 / 42) qualidade(nivel + (m > .06 ? 2 : 1));
  }

  function medir(forca) {
    const W = innerWidth, H = innerHeight; if (!forca && W === w && H === h) return;
    const novoAsp = Math.abs(W / H - w / h) > .01 || !w; w = W; h = H; const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(NIVEIS[nivel][0] / (w * h)));
    Aura.medir(w, h, nivel > 2); unica.width = w * dpr; unica.height = h * dpr; Particulas.medir(w, h, dpr); if (novoAsp) Particulas.montar(w / h); Petalas.medir(w, h, Math.min(dpr, 1.5)); Efeitos.medir(w, h, dpr);
  }
  let esperaMedir; addEventListener("resize", () => { clearTimeout(esperaMedir); esperaMedir = setTimeout(medir, 120); });

  let escuroExtra = 0;
  function abate(nome) { // Ananda, mira, quem caiu
    const p = document.createElement("p"); p.innerHTML = '<span>Ananda</span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><path d="M12 1v7M12 16v7M1 12h7M16 12h7"/></svg><span></span>'; p.lastChild.textContent = nome; $("feed").append(p); setTimeout(() => p.remove(), 2600);
  }

  /* ---------- deixas: cada acao no seu instante ---------- */
  const deixas = [], em = (t, f) => deixas.push({ t, f });
  const meio = () => [w / 2, h * .46];
  RT.textos.forEach(([t, ...resto]) => em(t, () => Versos.mostrar(...resto)));
  RT.viradas.forEach(([t, q]) => { em(t - .3, () => { Efeitos.virar(q); Som.fx("corte"); }); em(t, () => { Efeitos.limpar(); chicote = 1; ladoChicote *= -1; tremor = Math.max(tremor, .5); }); });

  // de um compasso ate outro, a cada tantas batidas
  const cada = (de, ate, passo, f) => { for (let b = 0, i = 0; de * 4 + b < ate * 4 - .01; b += passo, i++) em(c(de, b), () => f(i, b)); };
  const acaso = (a, b) => a + R() * (b - a), ROSA = "#ff8fd8", GELO = "#cfeefa", OURO = "#ffc871", ROXO = "#a78cff", SANGUE = "#e0303d";
  const lamina = (t, x, y, som = true) => em(t - .14, () => { Efeitos.lamina(x, y); if (som) Som.fx("lamina"); });
  const raio = () => { Efeitos.relampago(); Som.fx("trovao"); clarao = Math.max(clarao, .22); tremor = Math.max(tremor, .6); };
  const tiro = (x, y, forte) => { Som.fx(forte ? "headshot" : "tiro"); Efeitos.tiro(x, y); if (forte) { glitch = 1; clarao = Math.max(clarao, .3); } };

  // a Spike cai e apita, quase sem musica
  em(.02, () => Som.fx("plantar")); em(.3, () => { tremor = 1; Particulas.onda(0, -.5); Efeitos.anel(SANGUE, .22); Efeitos.estilhacar(.5, .74, 46); Petalas.revoada(...meio(), 14); });
  cada(1, 4, 2, () => { Som.fx("bipe"); Efeitos.anel(SANGUE, .3); }); cada(2, 4, 2, () => Som.fx("coracao"));
  // noite: lua, morcegos, olho, estrelas
  cada(4, 8, 8, raio); em(c(4), () => Efeitos.chover(8.5)); cada(6, 8, 2, () => Petalas.revoada(w * R(), h * .5, 12)); cada(8, 10, 4, () => Efeitos.anel(ROSA, .5)); cada(10, 12, 2, () => Efeitos.velocidade(14, ROXO));
  // Jett
  const ALVO = [[.24, .5], [.74, .46], [.5, .62], [.2, .74], [.8, .72]];
  for (let b = 1; b < 8; b++) lamina(c(12, b), ...ALVO[b % 5]); cada(12, 14, 2, () => Efeitos.velocidade(16, GELO));
  for (let b = 0; b < 5; b++) lamina(c(15, b * .5), .12 + b * .19, .16 + (b % 2) * .08); cada(14, 16, 2, () => { soco = .6; Efeitos.anel(GELO, .35); });
  // Clove
  cada(16, 20, 1, b => { const x = .06 + (b * .618 + .3) % 1 * .88; if (b < 11) Efeitos.flor(x, .62 + (b * .37) % 1 * .22, b); if (b % 2 === 0) { Som.fx("clove"); Petalas.borboletas(x * w, h * .75, 8); } });
  em(c(18), () => { tremor = 1; escuroExtra = 1; }); em(c(18, 2), () => { Petalas.borboletas(...meio(), 26); clarao = .25; Efeitos.anel(ROSA, .9); });
  // Hush
  cada(20, 24, 2, () => { Som.fx("hush"); Efeitos.anel("#b9b2d8", .9); Petalas.erguer(16); glitch = Math.max(glitch, .35); });
  cada(24, 27, 1, b => { soco = .4; if (b % 2 === 0) Efeitos.holofotes(2, ["#1fd8b4", "#7a5cff"], 1.4); });
  em(c(27), () => Som.fx("coracao")); em(c(27, 2), () => Som.fx("coracao"));
  // caveira e placar de abates
  RT.abates.forEach(([q, nome], i) => { const a = .3 + (i * .37) % 1 * .4, b = .2 + (i * .61) % 1 * .28; em(q - .5, () => Efeitos.mirar(a, b, .48)); em(q, () => { tiro(a, b, i === 3 || i === 8); abate(nome); }); });
  cada(30, 32, 2, i => { soco = 1; Efeitos.velocidade(24); if (i % 2) Petalas.explodir(...meio(), 24, 1100); });
  cada(32, 34, 1, b => { soco = .7; Efeitos.holofotes(2, ["#ff3f9a", "#7a3cff"], .9); if (b % 4 === 0) Efeitos.anel(ROSA, .6); });
  cada(34, 36, 1, b => { Efeitos.velocidade(26); soco = .8; if (b % 2) glitch = .5; });
  em(c(36), () => Petalas.chover(60)); cada(36, 38, 2, () => Petalas.explodir(...meio(), 20, 900)); cada(38, 40, 2, i => { Efeitos.anel(i % 2 ? ROSA : "#efe6da", .5); if (i === 3) Petalas.revoada(...meio(), 30); });
  // montagens: tudo muda a cada batida
  const golpe = [() => Efeitos.lamina(acaso(.3, .7), acaso(.3, .6)), () => Petalas.borboletas(...meio(), 14), () => Petalas.erguer(20), () => Efeitos.tiro(.5, .4), () => Efeitos.relampago(), () => Petalas.revoada(...meio(), 14)];
  const montagem = b => { Som.fx("corte"); soco = 1; glitch = .7; chicote = .7; ladoChicote *= -1; Efeitos.velocidade(22); golpe[b % 6](); };
  cada(40, 43, 1, montagem); cada(78, 81, 1, montagem); cada(81, 82, .5, b => { montagem(b); chicote = .4; });
  cada(43, 44, 1, () => Som.fx("coracao"));
  // primeiro drop: o nome dela
  em(RT.DROP1, () => { clarao = .6; tremor = 1.8; soco = 1.8; glitch = 1; Petalas.explodir(...meio(), 90, 1600); Petalas.revoada(...meio(), 34); Efeitos.velocidade(50); raio(); });
  const CORES = [["#ff3f9a", "#7a3cff"], ["#e0303d", "#ff8a3a"], ["#39c6ff", "#7a5cff"]];
  const festa = (de, ate) => cada(de, ate, 1, b => { // base dos refroes: luz, linhas e aneis na batida
    const forte = b % 2 === 0, q = CORES[(de + (b >> 3)) % 3]; soco = Math.max(soco, forte ? 1 : .5); if (forte) Efeitos.velocidade(22);
    if (b % 4 === 0) { glitch = Math.max(glitch, .8); Efeitos.anel(q[0], .6); tremor = Math.max(tremor, .8); Efeitos.holofotes(4, q, 2.2); }
    if (b % 8 === 2) Petalas.borboletas((R() < .5 ? .12 : .88) * w, h * .7, 9); if (b % 8 === 6) Petalas.revoada(w * R(), h * .6, 14); if (b % 16 === 8) Petalas.explodir(...meio(), 36, 1300); if (b % 16 === 12) Efeitos.relampago();
  });
  festa(44, 51); festa(52, 60); festa(85, 92);
  for (let b = 0; b < 8; b++) lamina(c(48, b), acaso(.12, .88), acaso(.14, .7), b % 2 === 0);
  em(c(51), () => Petalas.chover(40)); cada(54, 56, 2, () => Petalas.explodir(...meio(), 22, 900)); cada(56, 57, 2, () => Petalas.revoada(...meio(), 26)); em(c(57), () => Petalas.borboletas(...meio(), 30));
  cada(59, 60, 1, () => Efeitos.tiro(acaso(.2, .8), acaso(.15, .6)));
  // parte calma: chuva e trovao longe
  em(c(60), () => { Efeitos.chover(19); tremor = .6; }); [c(62), c(64), c(65, 2)].forEach(q => em(q, raio)); cada(60, 68, 8, () => Petalas.revoada(w * R(), h * .45, 5)); cada(63, 66, 4, () => Efeitos.anel("#a9bdf0", .8));
  em(c(66), () => Petalas.chover(40)); for (let i = 0; i < 5; i++) em(c(66, i), () => Efeitos.flor([.08, .92, .24, .78, .5][i], .84 + (i % 2) * .05, i * 4));
  // uma contra cinco
  cada(68, 70, 2, () => { Som.fx("coracao"); Efeitos.anel(SANGUE, .4); }); cada(70, 75, 1, b => { soco = .35 + b / 20 * .5; if (b % 4 === 2) Efeitos.velocidade(14 + b); });
  RT.faixas.forEach(([q, nome]) => em(q, () => { Som.fx("ace"); const a = $("ace"); a.firstChild.textContent = nome; a.firstChild.className = nome.length > 5 ? "longa" : ""; a.classList.remove("vai"); void a.offsetWidth; a.classList.add("vai"); }));
  em(c(75), () => { Petalas.explodir(...meio(), 80, 1500); clarao = .3; Efeitos.holofotes(6, ["#ffb84a", "#e0303d"], 2.4); });
  // a Spike volta e acelera
  cada(76, 78, 1, () => { Som.fx("bipe"); Efeitos.anel(SANGUE, .3); }); cada(82, 83, .25, i => { Som.fx("bipe"); if (i % 2 === 0) Efeitos.anel(SANGUE, .4); });
  for (let b = 0; b < 3; b++) em(c(83, b), () => { Som.fx("bipe"); Som.fx("coracao"); Efeitos.anel(SANGUE, .5); });
  em(BOOM - .55, () => { Som.fx("carga"); Petalas.detonar(w / 2, h * .46); });
  // BOOM
  em(BOOM, () => { Som.fx("explosao"); clarao = 1; tremor = 2.8; soco = 2; glitch = 1; Petalas.explodir(...meio(), 160, 1900); Efeitos.velocidade(70); Efeitos.relampago(); navigator.vibrate && navigator.vibrate([300, 60, 120]); });
  em(BOOM + .6, () => Petalas.revoada(...meio(), 50)); em(c(84, 2), () => Efeitos.holofotes(6, ["#ff3f9a", "#7a3cff"], 2.6)); em(c(84, 3), () => Petalas.chover(50));
  for (let b = 0; b < 4; b++) lamina(c(88, b), ...[[.2, .3], [.8, .28], [.28, .78], [.74, .76]][b], false);
  cada(90, 91, 1, () => Petalas.explodir(...meio(), 18, 1000)); for (let b = 0; b < 4; b++) em(c(91, b), () => Efeitos.flor([.06, .94, .2, .8][b], .82 + (b % 2) * .06, b + 2));
  // fim
  em(FIM, () => { clarao = .75; tremor = 1.6; soco = 1.6; glitch = 1; Efeitos.limpar(); Efeitos.anel("#efe6da", .6); Petalas.explodir(...meio(), 110, 1500); Petalas.revoada(...meio(), 40); });
  em(c(93), () => Petalas.chover(60)); em(c(94), () => Petalas.borboletas(w * .5, h * .9, 26));
  em(RT.BOTAO_FINAL, () => { $("de-novo").hidden = false; document.body.classList.remove("tocando"); });
  deixas.sort((a, b) => a.t - b.t);

  /* ---------- relogio ---------- */
  let tocando = false, T = 0, prox = 0, ant = performance.now(), t0 = ant, esperandoHa = 0;
  function comecar(t = 0) {
    Som.comecar(t); tocando = true; T = t; prox = deixas.findIndex(d => d.t >= t); if (prox < 0) prox = deixas.length;
    Versos.limpar(); Efeitos.limpar(true); $("feed").replaceChildren(); $("inicio").classList.add("foi"); $("inicio").inert = true; $("de-novo").hidden = true; $("som").hidden = false; document.body.classList.add("tocando");
  }
  const inicioTeste = () => ["localhost", "127.0.0.1"].includes(location.hostname) ? +new URLSearchParams(location.search).get("t") || 0 : 0;
  $("plantar").addEventListener("click", () => comecar(inicioTeste())); $("de-novo").addEventListener("click", () => comecar(0));
  $("som").addEventListener("click", () => { const on = Som.alternar(); $("som").setAttribute("aria-pressed", on); $("som").textContent = on ? "Som ligado" : "Som desligado"; });

  const ordem = Object.fromEntries(Particulas.NOMES.map((n, i) => [n, i]));
  function formaEm(t) { let i = 0; while (i + 1 < RT.formas.length && RT.formas[i + 1][0] <= t) i++; const f = RT.formas[i], a = RT.formas[Math.max(0, i - 1)]; return { de: ordem[a[1]], para: ordem[f[1]], k: limita((t - f[0]) / f[2]) }; }
  function energia(t) { const E = window.ENERGIA; if (!E || t < 0) return 0; const i = t * 25, a = Math.floor(i), v = n => n < E.length ? parseInt(E[n], 36) / 35 : 0; return v(a) + (v(a + 1) - v(a)) * (i - a); }

  // forca de cada compasso: cenas calmas respiram, refroes batem
  const forca = Array.from({ length: 100 }, (_, k) => { let s = 0; for (let i = 0; i < 24; i++) s += energia(c(k) + i * .1); return limita(s / 24 * 1.25); });

  let pulso = 0, espectro = 0;
  function quadro(agora) {
    const bruto = (agora - ant) / 1000, dt = Math.min(.05, bruto), t = (agora - t0) / 1000; ant = agora;
    observar(bruto);
    if (tocando) {
      T = Som.relogio(Math.min(bruto, .25));
      while (prox < deixas.length && deixas[prox].t <= T) { const d = deixas[prox++]; if (T - d.t < .5 || d.t > FIM) d.f(); }
      esperandoHa = Som.esperando() ? esperandoHa + dt : 0; $("carregando").hidden = esperandoHa < .8;
    }
    const pos = (T - c(0)) / 2.4, comp = Math.floor(pos), fb = tocando ? T < c(0) ? .99 : (pos * 4) % 1 : (t / 1.2) % 1, calado = tocando && T > c(83) && T < BOOM, f1 = tocando ? forca[limita(comp, 0, 99)] : .3;
    const batida = calado ? 0 : Math.exp(-fb * 5) * f1;
    pulso += ((tocando ? energia(T) * .55 + batida * .5 : batida) - pulso) * Math.min(1, dt * 18);

    // camera
    tremor *= Math.exp(-dt * 4.5); soco *= Math.exp(-dt * 7); chicote *= Math.exp(-dt * 9); glitch *= Math.exp(-dt * 5.5); clarao *= Math.exp(-dt * 2.6);
    const f = calmo ? 0 : 1, rampa = (a, b) => tocando && T > c(a) && T < c(b) ? (pos - a) / (b - a) : 0, sub = Math.max(rampa(40, 43), rampa(78, 83)) * .14, suga = Math.max(rampa(43, 44), rampa(83, 84)) ** 3 * -.05;
    const esc = 1.07 + f * (batida * .045 + soco * .07 + sub + suga), gi = f * (Math.sin(t * .6) * .6 + Math.sin(t * 61) * tremor * .9 + chicote * ladoChicote * 5);
    const cx = f * (Math.sin(t * 73) * tremor * 13 + chicote * ladoChicote * w * .16), cy = f * Math.cos(t * 67) * tremor * 12, zoom = esc + Math.abs(chicote) * .25 * f;
    camera.style.transform = nivel > 2 ? "none" : `translate3d(${cx}px, ${cy}px, 0) rotate(${gi}deg) scale(${zoom})`;
    $("clarao").style.opacity = calmo ? 0 : Math.min(.92, clarao);

    const F = tocando ? formaEm(T) : { de: 0, para: 0, k: 1 };
    const queda = tocando && T < .3 ? .55 * (1 - (T / .3) ** 2) : 0;
    const aperto = tocando && T < BOOM + .2 && T > BOOM - 1.2 ? limita((T - (BOOM - 1.2)) / 1.2) ** 2 : tocando && T >= BOOM && T < c(88) ? 1 : 0;
    const expl = tocando && T >= BOOM && T < BOOM + 2.2 ? limita((T - BOOM) / .07) * (1 - suave(limita((T - BOOM - .7) / 1.3))) : 0;
    const raioX = .1 + 1.5 * (1 - (1 - limita((T - BOOM) / 1.1)) ** 3); escuroExtra *= Math.exp(-dt * 1.6);
    const base = i => i === 7 ? .62 : i === 3 ? .5 : i === 15 ? .7 : 1, escuro = (calado ? .25 + .2 * Math.exp(-fb * 3.6) : base(F.de) + (base(F.para) - base(F.de)) * F.k) * (1 - escuroExtra * .75) * (tocando && T < c(4) ? .55 : 1);
    const ritmo = T > c(82, 2) && T < c(83) ? .15 : T > c(82) && T < c(83) ? .3 : .6, bipe = Math.exp(-(tocando ? (Math.max(0, T - c(0)) / ritmo) % 1 : fb) * 4);
    const som = tocando && ((T > c(32) && T < c(34)) || (T > c(44) && T < c(46)) || (T > c(50) && T < c(51)) || (T > c(88) && T < c(91))) ? 1 : 0; espectro += (som - espectro) * Math.min(1, dt * 5);
    Efeitos.espectro(calmo ? 0 : espectro, pulso, T > c(86) ? "#ffc871" : "#ff8fd8");
    Aura.desenhar(t + 20 + (tocando ? T * .8 : 0), F.de, F.para, suave(F.k), w / h, pulso, escuro);
    Particulas.desenhar({ t, dt, ...F, pulso, aperto, expl, raio: raioX, bipe, glitch: calmo ? 0 : glitch, queda, entrada: tocando ? limita(T / .6) : 0 });
    Efeitos.desenhar(dt, t); Petalas.desenhar(dt, t); Versos.passo(dt, batida);
    if (nivel > 2) { // sem placa: junta tudo numa tela so, com a camera feita aqui dentro
      const e = unica.width / w; ux.setTransform(1, 0, 0, 1, 0, 0); ux.imageSmoothingQuality = "low"; ux.translate(unica.width / 2 + cx * e, unica.height / 2 + cy * e); ux.rotate(gi * Math.PI / 180); ux.scale(zoom * e, zoom * e);
      for (const n of ["aura", "particulas", "cena", "petalas"]) ux.drawImage($(n), -w / 2, -h / 2, w, h);
    }
    requestAnimationFrame(quadro);
  }
  window.Clipe = { tempo: () => T, comecar, nivel: () => nivel };

  const fonte = document.fonts ? document.fonts.load("800 100px 'Grenze Gotisch'", "Ananda") : Promise.resolve();
  Promise.race([fonte.catch(() => {}), new Promise(r => setTimeout(r, 2500))]).then(() => { qualidade(semPlaca() ? 3 : 0); folga = 1.5; requestAnimationFrame(quadro); });
  const bt = $("plantar"); bt.disabled = true; bt.textContent = "Carregando";
  Som.baixar(n => { bt.textContent = `Carregando ${n}%`; }).then(() => { bt.disabled = false; bt.textContent = RT.botao; });
})();
