/* Jardim: cada toque faz nascer uma flor procedural, com caule, folhas e pétalas. */
window.Jardim = (() => {
  const T = window.TEXTOS, $ = id => document.getElementById(id);
  const tela = $("flores"), x = tela.getContext("2d"), caixa = tela.parentElement, frase = $("jardim-frase"), conta = $("jardim-conta");
  const R = Math.random, TAU = Math.PI * 2;
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // n pétalas, camadas, largura, ponta, cores de fora para dentro, miolo
  const ESPECIES = [
    { n: 9, cam: 3, l: .34, p: .1, c: ["#5c0913", "#8f101c", "#c22a35"], m: "#1a060b" },
    { n: 13, cam: 2, l: .17, p: .3, c: ["#d9cdbd", "#efe6da"], m: "#3a0912" },
    { n: 7, cam: 3, l: .4, p: .3, c: ["#1d1620", "#2e2433", "#43354a"], m: "#a3121f" },
    { n: 6, cam: 2, l: .36, p: .5, c: ["#4a2a66", "#7a52a0"], m: "#d9cdbd" },
    { n: 16, cam: 3, l: .15, p: .35, c: ["#3a0912", "#6d0c18", "#a3121f"], m: "#d9cdbd" },
    { n: 8, cam: 2, l: .26, p: .4, c: ["#5f7086", "#a9b8c9"], m: "#12060b" }
  ];
  let flores = [], w = 0, h = 0, dpr = 1, total = 0, ativo = false;
  frase.textContent = T.jardimInicio;

  function medir(d) {
    const W = caixa.clientWidth, H = caixa.clientHeight;
    if (w) flores.forEach(f => { f.x *= W / w; f.y *= H / h; f.b *= W / w; });
    w = W; h = H; dpr = d; tela.width = w * d; tela.height = h * d;
  }
  function plantar(px, py) {
    const i = total++;
    const piso = caixa.querySelector(".jardim-texto").getBoundingClientRect().bottom - caixa.getBoundingClientRect().top;
    const tam = Math.min(w, h) * (.085 + R() * .05);
    py = Math.max(py, Math.min(piso + tam + 12, h - tam)); // não nasce em cima do texto
    flores.push({ x: px, y: py, b: px + (R() - .5) * w * .16, t: 0, tam, e: ESPECIES[i % ESPECIES.length], g: R() * TAU, f: R() * 7, lado: R() < .5 ? -1 : 1 });
    if (flores.length > 36) flores.shift();
    flores.sort((a, b) => a.y - b.y);
    const q = T.jardim.length;
    frase.textContent = i < q ? T.jardim[i] : T.jardimFim;
    if (i <= q) { frase.classList.remove("troca"); void frase.offsetWidth; frase.classList.add("troca"); }
    const falta = q - i - 1;
    conta.textContent = falta > 1 ? `Faltam ${falta}` : falta === 1 ? "Falta só uma" : "";
    Musica.nota(i * 2); Musica.nota(i * 2 + 3, .07);
    const c = caixa.getBoundingClientRect();
    Particulas.onda(...Palco.paraGL(c.left + px, c.top + py));
    setTimeout(() => Petalas.borboletas(c.left + px, c.top + py, i === q - 1 ? 26 : 7), 900);
  }
  caixa.addEventListener("click", e => {
    if (e.target.closest("button")) return;
    const c = caixa.getBoundingClientRect(); plantar(e.clientX - c.left, e.clientY - c.top);
  });
  $("plantar").addEventListener("click", () => plantar(w * (.12 + ((total * .618) % 1) * .76), h * (.6 + R() * .25)));

  const ate = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
  const mola = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2 ** (-9 * k) * Math.sin((k * 8 - .75) * TAU / 3) * -1 * -1;

  function petala(tam, l, ponta) {
    const a = tam * l;
    x.beginPath(); x.moveTo(0, 0);
    x.bezierCurveTo(a * 1.1, -tam * .25, a * 1.15, -tam * .85, 0, -tam * (1 + ponta * .25));
    x.bezierCurveTo(-a * 1.15, -tam * .85, -a * 1.1, -tam * .25, 0, 0);
    x.fill();
  }
  function flor(f, t) {
    const vento = calmo ? 0 : Math.sin(t * 1.1 + f.f + f.x * .006) * f.tam * .16;
    const cresce = 1 - (1 - ate(f.t, 0, .95)) ** 3, topo = { x: f.x + vento, y: f.y }, base = { x: f.b, y: h + 10 };
    const c1 = { x: f.b + (f.x - f.b) * .1 + f.lado * f.tam * .7, y: f.y + (h - f.y) * .5 };
    const ponto = k => { const u = 1 - k; return { x: u * u * base.x + 2 * u * k * c1.x + k * k * topo.x, y: u * u * base.y + 2 * u * k * c1.y + k * k * topo.y }; };
    x.strokeStyle = "#2c5244"; x.lineWidth = Math.max(3, f.tam * .075); x.lineCap = "round";
    x.beginPath(); x.moveTo(base.x, base.y);
    for (let i = 1; i <= 18; i++) { const q = ponto(cresce * i / 18); x.lineTo(q.x, q.y); }
    x.stroke();
    [[.45, 1], [.68, -1]].forEach(([k, l]) => {
      const a = mola(ate(f.t, k * .9, k * .9 + .8)); if (!a) return;
      const q = ponto(k); x.save(); x.translate(q.x, q.y); x.rotate(l * f.lado * (1.05 + vento * .004)); x.scale(a, a);
      x.fillStyle = l > 0 ? "#33604f" : "#21443a"; petala(f.tam * .85, .28, .5); x.restore();
    });
    const q = ponto(cresce), e = f.e;
    x.save(); x.translate(q.x, q.y); x.rotate(f.g + vento * .006);
    for (let c = 0; c < e.cam; c++) for (let i = 0; i < e.n; i++) {
      const a = mola(ate(f.t, .8 + c * .16 + i * .028, 1.9 + c * .16 + i * .028)); if (!a) continue;
      x.save(); x.rotate((i + c * .5) / e.n * TAU + (1 - a) * .9); x.scale(a, a);
      x.fillStyle = e.c[c]; petala(f.tam * (1 - c * .27), e.l, e.p);
      x.globalAlpha = .16; x.fillStyle = e.m; petala(f.tam * (1 - c * .27) * .7, e.l * .5, 0);
      x.restore();
    }
    const m = mola(ate(f.t, .75, 1.6)) * f.tam * .24;
    x.fillStyle = e.m; x.beginPath(); x.arc(0, 0, Math.max(0, m), 0, TAU); x.fill();
    x.fillStyle = "rgba(239,230,218,.6)";
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = m * Math.sqrt(i / 9) * .85; x.beginPath(); x.arc(Math.cos(a) * r, Math.sin(a) * r, Math.max(0, m * .09), 0, TAU); x.fill(); }
    x.restore();
  }
  new IntersectionObserver(([e]) => ativo = e.isIntersecting).observe(caixa);
  return {
    medir,
    desenhar(dt, t) {
      if (!ativo || !flores.length) return;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
      for (const f of flores) { f.t += calmo ? 9 : dt; flor(f, t); }
    }
  };
})();
