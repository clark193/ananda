/* Maestro: liga rolagem, ponteiro, música e todas as camadas num só relógio. */
window.Palco = { paraGL: (x, y) => [(x / innerWidth * 2 - 1) * innerWidth / innerHeight, 1 - y / innerHeight * 2] };
(() => {
  const T = window.TEXTOS, $ = id => document.getElementById(id);
  const corpo = document.body, portal = $("portal"), orbe = $("orbe"), palco = $("palco");
  const cenas = [...document.querySelectorAll(".cena")];
  const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  scrollTo(0, 0);

  /* textos */
  let n = 0;
  T.portal.split(" ").forEach(pal => {
    const g = document.createElement("span"); g.textContent = pal; g.style.setProperty("--i", n); n += pal.length; $("portal-frase").append(g, " ");
  });
  $("nome-frase").textContent = T.nome;
  const palavras = T.sentido.split(" ").map(pal => { const s = document.createElement("span"); s.textContent = pal; $("sentido-texto").append(s, " "); return s; });
  $("final-titulo").textContent = T.finalTitulo; $("final-texto").textContent = T.finalTexto;
  $("apagar").textContent = T.finalBotao; $("voltar").textContent = T.voltar;

  /* grão de filme */
  const gr = document.createElement("canvas"); gr.width = gr.height = 180;
  const gx = gr.getContext("2d"), gi = gx.createImageData(180, 180);
  for (let i = 0; i < gi.data.length; i += 4) { gi.data[i] = gi.data[i + 1] = gi.data[i + 2] = Math.random() * 255; gi.data[i + 3] = 255; }
  gx.putImageData(gi, 0, 0); $("grao").style.backgroundImage = `url(${gr.toDataURL()})`;

  /* medidas */
  let w = 0, h = 0, topos = [], teto = 2, lentos = 0;
  function medir() {
    const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, teto);
    const mudou = W !== w || Math.abs(H - h) > 130; // ignora a barra de endereço do celular
    topos = cenas.map(c => c.offsetTop);
    if (!mudou) return;
    w = W; h = H;
    const alto = $("particulas").clientHeight || h;
    Aura.medir(w, alto); Particulas.medir(w, alto, dpr); Particulas.montar(w / alto); Petalas.medir(w, h, dpr); Jardim.medir(dpr); Laminas.medir(dpr);
  }
  addEventListener("resize", medir);
  const asp = () => w / ($("particulas").clientHeight || h);

  /* ponteiro */
  const alvo = { x: 9, y: 9 }, ptr = { x: 0, y: .0 }, rep = { x: 9, y: 9 };
  addEventListener("pointermove", e => { [alvo.x, alvo.y] = Palco.paraGL(e.clientX, e.clientY); }, { passive: true });
  addEventListener("pointerdown", e => {
    [alvo.x, alvo.y] = Palco.paraGL(e.clientX, e.clientY); rep.x = alvo.x; rep.y = alvo.y;
    if (aberto && !e.target.closest("button,a,#jardim .fixo,#laminas .fixo")) { Particulas.onda(alvo.x, alvo.y); Musica.nota(Math.floor(e.clientX / w * 9), .08); }
  }, { passive: true });
  const some = e => { if (e.pointerType !== "mouse") alvo.x = alvo.y = 9; };
  addEventListener("pointerup", some); addEventListener("pointercancel", some);

  /* portal: segurar para abrir */
  let segurando = false, carga = 0, aberto = false, abertura = 0, catK = 0, apagou = false;
  const pega = () => { if (!aberto) { segurando = true; Musica.iniciar(); $("portal-dica").textContent = "Continua segurando"; } };
  const larga = () => { if (segurando && !aberto) { segurando = false; $("portal-dica").textContent = "Quase. Segura mais um pouco"; } };
  orbe.addEventListener("pointerdown", pega);
  addEventListener("pointerup", larga); addEventListener("pointercancel", larga); addEventListener("blur", larga);
  orbe.addEventListener("contextmenu", e => e.preventDefault());
  orbe.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && !aberto) { e.preventDefault(); Musica.iniciar(); abrir(); } });
  orbe.addEventListener("click", e => { if (e.detail === 0 && !aberto) { Musica.iniciar(); abrir(); } }); // leitores de tela
  function abrir() {
    aberto = true; segurando = false;
    portal.classList.add("aberto"); corpo.classList.remove("fechado"); corpo.classList.add("vivo");
    palco.inert = false; $("som").hidden = false; scrollTo(0, 0);
    Musica.cena(1); Musica.impacto(); Particulas.onda(0, 0); Petalas.explodir(w / 2, h / 2, 60, 1300); Petalas.revoada(w / 2, h / 2, 34);
    navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate([30, 40, 90]);
    medir();
  }

  /* som */
  $("som").addEventListener("click", () => { const on = Musica.alternar(); $("som").setAttribute("aria-pressed", on); $("som-texto").textContent = on ? "Som ligado" : "Som desligado"; });
  const barras = [...document.querySelectorAll(".barras i")];

  /* final: detona a Spike e a explosao monta a catedral */
  const vib = p => navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate(p);
  $("apagar").addEventListener("click", () => {
    apagou = true;
    const c = $("final-corpo"), raio = $("clarao"), lx = w / 2, ly = h * .31;
    $("final-titulo").textContent = T.catedralTitulo; $("final-texto").textContent = T.catedralTexto;
    c.classList.remove("troca"); void c.offsetWidth; c.classList.add("troca");
    $("apagar").hidden = true; $("voltar").hidden = false; $("voltar").focus({ preventScroll: true });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) { raio.classList.remove("raio"); void raio.offsetWidth; raio.classList.add("raio"); }
    Musica.impacto(); Particulas.onda(0, .38); Petalas.revoada(lx, ly, 60);
    setTimeout(() => Petalas.revoada(lx, ly, 30), 1500);
    [2600, 5200].forEach(t => setTimeout(() => Petalas.chover(34), t));
    vib([60, 60, 60, 60, 200]);
  });
  $("voltar").addEventListener("click", () => {
    scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => { // a lua acende de novo para a proxima visita
      apagou = false; catK = 0; $("apagar").hidden = false; $("voltar").hidden = true;
      $("final-titulo").textContent = T.finalTitulo; $("final-texto").textContent = T.finalTexto;
    }, 1800);
  });

  /* em qual cena a rolagem está: 1 a 7, com frações durante a passagem */
  function cenaDaRolagem(y) {
    let s = 1;
    for (let i = 1; i < topos.length; i++) s += limita((y - (topos[i] - h)) / h);
    return s;
  }

  let ant = performance.now(), T0 = ant, s = 0, pulso = 0, musicaEm = 0;
  function quadro(agora) {
    const dt = Math.min(.05, (agora - ant) / 1000), t = (agora - T0) / 1000; ant = agora;
    // aparelho sofrendo? menos pixels e menos particulas, sem ela perceber
    lentos = limita(lentos + (dt > 1 / 38 ? 1 : -1), 0, 100);
    if (lentos > 80 && teto > 1) { lentos = 0; teto = teto > 1.5 ? 1.5 : 1; Particulas.aliviar(); w = 0; medir(); }
    const y = scrollY, niv = Musica.niveis();
    pulso += (Math.max(0, niv[0] - .35) * 1.5 - pulso) * Math.min(1, dt * 14);

    if (!aberto) {
      carga = limita(carga + (segurando ? dt / 1.7 : -dt * .9));
      orbe.style.setProperty("--p", carga.toFixed(3));
      if (segurando) Musica.subida(carga);
      if (carga >= 1) abrir();
    } else {
      abertura = limita(abertura + dt / 2.6);
      const rol = cenaDaRolagem(y);
      catK = limita(catK + (apagou ? dt / 1.8 : 0));
      const destino = rol + (rol > 6.9 ? catK : 0);
      s = abertura < 1 ? abertura : s < 1 ? 1 : s + (destino - s) * Math.min(1, dt * 7);
      const m = apagou && rol > 6.9 ? 8 : Math.round(rol);
      if (m !== musicaEm) Musica.cena(musicaEm = m);
      const prog = (y - topos[1]) / (cenas[1].offsetHeight - h) * 1.15;
      palavras.forEach((p, i) => p.style.setProperty("--o", limita((prog + .12) * palavras.length * .95 - i).toFixed(2)));
    }

    const ax = alvo.x > 5 ? 0 : alvo.x, ay = alvo.y > 5 ? 0 : alvo.y, k = Math.min(1, dt * 4);
    ptr.x += (ax - ptr.x) * k; ptr.y += (ay - ptr.y) * k;
    if (alvo.x > 5) rep.x = rep.y = 9; else if (rep.x > 5) { rep.x = alvo.x; rep.y = alvo.y; } else { const q = Math.min(1, dt * 12); rep.x += (alvo.x - rep.x) * q; rep.y += (alvo.y - rep.y) * q; }

    Aura.desenhar(t + 20, s, asp(), ptr, pulso + carga * .5);
    Particulas.desenhar(t, dt, s, aberto ? rep : { x: 9, y: 9 }, pulso, aberto ? 1 - abertura : carga);
    Jardim.desenhar(dt, t); Laminas.desenhar(dt, t); Petalas.desenhar(dt, t);
    barras.forEach((b, i) => b.style.setProperty("--n", (.15 + niv[i] * .85).toFixed(2)));
    requestAnimationFrame(quadro);
  }

  // espera a fonte para desenhar o nome, mas nunca trava por causa dela
  const fonte = document.fonts ? document.fonts.load("700 100px 'Grenze Gotisch'", "Ananda") : Promise.resolve();
  Promise.race([fonte.catch(() => {}), new Promise(r => setTimeout(r, 2500))]).then(() => {
    medir(); requestAnimationFrame(quadro);
    if (document.fonts) fonte.then(() => Particulas.montar(asp())).catch(() => {});
  });
})();
