/* Pilha de bilhetes: arrasta, joga para o lado, ele volta para o fim da pilha. */
(() => {
  const T = window.TEXTOS, pilha = document.getElementById("pilha");
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("bilhetes-titulo").textContent = T.bilhetesTitulo;
  const TORTO = [-3, 4, -6, 5, -2];
  let ordem = T.bilhetes.map((txt, i) => {
    const el = document.createElement("div"); el.className = "bilhete b" + i % 5; el.textContent = txt; pilha.append(el);
    return { el, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, torto: TORTO[i % 5], solto: false, pego: false };
  });
  let pego = null, ult = 0, rodando = false, n = 0, visivel = false;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) ligar(); }).observe(pilha);

  function arrumar() {
    ordem.forEach((c, i) => { c.i = i; c.el.style.zIndex = 50 - i; c.el.setAttribute("aria-hidden", i > 0); });
    ligar();
  }
  function ligar() { if (!rodando) { rodando = true; ult = performance.now(); requestAnimationFrame(passo); } }
  function paraOFim(c) {
    ordem = ordem.filter(o => o !== c); ordem.push(c);
    c.solto = false; Musica.nota(n++ * 3 + 1); arrumar();
  }
  function jogar(c, vx, vy) { c.solto = true; c.vx = vx; c.vy = vy; c.vr = vx * .05; c.el.style.zIndex = 60; ligar(); }

  function passo(agora) {
    const dt = Math.min(.032, (agora - ult) / 1000); ult = agora;
    let mexeu = !!pego;
    for (const c of ordem) {
      if (c.solto) {
        c.x += c.vx * dt; c.y += c.vy * dt; c.vy -= 700 * dt; c.r += c.vr * dt; mexeu = true;
        if (Math.abs(c.x) > innerWidth * .5 + 260) { paraOFim(c); c.vx *= -.1; c.vy = 0; c.vr = 0; break; }
      } else if (c !== pego) { // mola até o lugar na pilha
        const ax = c.i * 5, ay = c.i * 8, ar = c.torto;
        c.vx += ((ax - c.x) * 130 - c.vx * 15) * dt; c.vy += ((ay - c.y) * 130 - c.vy * 15) * dt; c.vr += ((ar - c.r) * 130 - c.vr * 13) * dt;
        c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt;
        if (Math.abs(c.vx) + Math.abs(c.vy) + Math.abs(c.vr) + Math.abs(ax - c.x) > .4) mexeu = true;
      }
      const f = calmo || c === pego ? 0 : Math.sin(agora / 900 + c.i * .8); // levitacao
      c.el.style.transform = `translate(${c.x.toFixed(1)}px,${(c.y + f * 9).toFixed(1)}px) rotate(${(c.r + f * 1.3).toFixed(2)}deg)`;
    }
    if (mexeu || (visivel && !calmo)) requestAnimationFrame(passo); else rodando = false;
  }

  pilha.addEventListener("pointerdown", e => {
    const c = ordem[0]; if (c.solto || !c.el.contains(e.target)) return;
    pego = c; c.px = e.clientX - c.x; c.py = e.clientY - c.y; c.ux = e.clientX; c.ut = performance.now(); c.vx = c.vy = 0;
    c.giro = e.clientY > c.el.getBoundingClientRect().top + c.el.offsetHeight / 2 ? -1 : 1;
    pilha.setPointerCapture(e.pointerId); ligar();
  });
  pilha.addEventListener("pointermove", e => {
    if (!pego) return; const t = performance.now(), c = pego;
    c.vx = c.vx * .6 + (e.clientX - c.ux) / Math.max(4, t - c.ut) * 1000 * .4; c.ux = e.clientX; c.ut = t;
    c.x = e.clientX - c.px; c.y = (e.clientY - c.py) * .6; c.r = c.torto + c.x * .06 * c.giro;
  });
  const soltar = e => {
    if (!pego) return; const c = pego; pego = null;
    if (e.type === "pointerup" && (Math.abs(c.x) > 95 || Math.abs(c.vx) > 650)) { const d = Math.sign(Math.abs(c.vx) > 650 ? c.vx : c.x); jogar(c, d * Math.max(1300, Math.abs(c.vx)), -180); }
    else ligar();
  };
  pilha.addEventListener("pointerup", soltar); pilha.addEventListener("pointercancel", soltar);
  document.getElementById("proximo").addEventListener("click", () => { const c = ordem[0]; if (c.solto) return; calmo ? paraOFim(c) : jogar(c, (n % 2 ? -1 : 1) * 1500, -420); });
  arrumar();
})();
