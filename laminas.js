/* Cena da Jett: cinco lâminas pairam, voam até o toque, cravam e voltam. */
window.Laminas = (() => {
  const T = window.TEXTOS, $ = id => document.getElementById(id);
  const tela = $("corte"), x = tela.getContext("2d"), caixa = tela.parentElement, frase = $("laminas-frase"), ace = $("ace");
  const R = Math.random, TAU = Math.PI * 2, TOTAL = 5;
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, dpr = 1, L = 100, ativo = false, travado = false, lancadas = 0, tremor = 0;
  let rastros = [], cacos = [], trincas = [], aneis = [];
  const facas = Array.from({ length: TOTAL }, (_, i) => ({ i, modo: "paira", x: 0, y: 0, a: 0, t: 0, atraso: 0 }));
  frase.textContent = T.laminasInicio;

  function medir(d) {
    w = caixa.clientWidth; h = caixa.clientHeight; dpr = d; L = Math.min(w * .3, h * .2);
    tela.width = w * d; tela.height = h * d; trincas = [];
    facas.forEach(f => { f.modo = "paira"; }); travado = false; lancadas = 0;
  }
  function casa(f, t) {
    const th = (f.i - 2) * .36, b = calmo ? 0 : Math.sin(t * 1.9 + f.i * 1.1) * 7;
    return { x: w / 2 + Math.sin(th) * Math.min(L * 2.1, w * .52), y: h - L * .12 - Math.cos(th) * L * .62 + b, a: th };
  }
  function dizer(txt) { frase.textContent = txt; frase.classList.remove("troca"); void frase.offsetWidth; frase.classList.add("troca"); }

  function lancar(px, py) {
    if (travado) return;
    const perto = facas.filter(f => f.modo === "paira").sort((a, b) => Math.abs(a.x - px) - Math.abs(b.x - px))[0];
    if (!perto) return;
    const piso = caixa.querySelector(".laminas-texto").getBoundingClientRect().bottom - caixa.getBoundingClientRect().top;
    py = Math.max(py, Math.min(piso + L * .55, h * .6)); py = Math.min(py, h - L * 1.15);
    Object.assign(perto, { modo: "voa", t: 0, dx: perto.x, dy: perto.y, da: perto.a, px, py });
    Musica.lamina(); lancadas++;
    if (lancadas === TOTAL) travado = true;
  }
  function cravar(f) {
    f.modo = "preso"; f.x = f.px; f.y = f.py; tremor = 1;
    const n = facas.filter(k => k.modo === "preso").length;
    dizer(T.laminas[n - 1] || T.laminas[T.laminas.length - 1]);
    for (let i = 0; i < 7; i++) {
      const pts = [[f.x, f.y]]; let a = i / 7 * TAU + R() * .7, r = 0;
      for (let k = 0; k < 4; k++) { r += L * (.1 + R() * .2); a += (R() - .5) * .5; pts.push([f.x + Math.cos(a) * r, f.y + Math.sin(a) * r]); }
      trincas.push({ pts, v: 1 });
    }
    for (let i = 0; i < (calmo ? 4 : 26); i++) { const a = R() * TAU, v = 120 + R() * 620; cacos.push({ x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 140, a: R() * 7, va: (R() - .5) * 18, r: 3 + R() * 11, v: 1 }); }
    aneis.push({ x: f.x, y: f.y, t: 0 });
    const c = caixa.getBoundingClientRect(); Particulas.onda(...Palco.paraGL(c.left + f.x, c.top + f.y));
    if (n === TOTAL) setTimeout(fazerAce, 900);
  }
  function fazerAce() {
    ace.classList.remove("vai"); void ace.offsetWidth; ace.classList.add("vai"); Musica.ace();
    setTimeout(() => {
      facas.forEach((f, i) => Object.assign(f, { modo: "volta", t: 0, atraso: i * .07, dx: f.x, dy: f.y, da: f.a }));
      Musica.lamina();
      setTimeout(() => { travado = false; lancadas = 0; }, 1100);
    }, 1500);
  }

  function faca(f) {
    x.save(); x.translate(f.x, f.y); x.rotate(f.a);
    const l = L * .92, g = x.createLinearGradient(-l * .12, 0, l * .12, 0);
    g.addColorStop(0, "#5f7f90"); g.addColorStop(.49, "#eaf6fa"); g.addColorStop(.51, "#8fb3c2"); g.addColorStop(1, "#2c4656");
    x.shadowColor = "#9fe4ff"; x.shadowBlur = f.modo === "preso" ? 6 : 18;
    x.fillStyle = g; x.beginPath(); // a origem é a ponta
    x.moveTo(0, 0); x.lineTo(l * .115, l * .36); x.lineTo(l * .045, l * .5); x.lineTo(-l * .045, l * .5); x.lineTo(-l * .115, l * .36); x.closePath(); x.fill();
    x.shadowBlur = 0;
    x.fillStyle = "#0b0d12"; x.fillRect(-l * .032, l * .5, l * .064, l * .28);
    x.strokeStyle = "#a3121f"; x.lineWidth = l * .018;
    for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-l * .032, l * (.54 + i * .06)); x.lineTo(l * .032, l * (.57 + i * .06)); x.stroke(); }
    x.strokeStyle = "#c3d9e2"; x.lineWidth = l * .026; x.beginPath(); x.arc(0, l * .835, l * .055, 0, TAU); x.stroke();
    x.restore();
  }
  function desenhar(dt, t) {
    if (!ativo || !w) return;
    tremor *= Math.exp(-dt * 9);
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    if (!calmo) x.translate((R() - .5) * tremor * 14, (R() - .5) * tremor * 14);
    const voltando = facas.some(f => f.modo === "volta");
    trincas = trincas.filter(q => (q.v -= dt * (voltando ? 1.6 : .04)) > 0);
    for (const q of trincas) { x.strokeStyle = `rgba(214,238,247,${q.v * .7})`; x.lineWidth = 1.4; x.beginPath(); q.pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }
    aneis = aneis.filter(a => (a.t += dt * 1.5) < 1);
    for (const a of aneis) { x.strokeStyle = `rgba(190,232,247,${(1 - a.t) * .8})`; x.lineWidth = 5 * (1 - a.t); x.beginPath(); x.ellipse(a.x, a.y, L * 1.7 * a.t ** .5, L * .6 * a.t ** .5, -.35, 0, TAU); x.stroke(); }

    for (const f of facas) {
      const c = casa(f, t);
      if (f.modo === "paira") { f.x = c.x; f.y = c.y; f.a = c.a; }
      if (f.modo === "voa") {
        f.t += dt / .15; const k = Math.min(1, f.t), ant = { x: f.x, y: f.y };
        f.x = f.dx + (f.px - f.dx) * k; f.y = f.dy + (f.py - f.dy) * k;
        f.a = Math.atan2(f.py - f.dy, f.px - f.dx) + Math.PI / 2;
        rastros.push({ a: ant, b: { x: f.x, y: f.y }, v: 1 });
        if (k === 1) cravar(f);
      }
      if (f.modo === "volta") {
        f.atraso -= dt; if (f.atraso < 0) {
          f.t = Math.min(1, f.t + dt / .65); const k = 1 - (1 - f.t) ** 3, ant = { x: f.x, y: f.y };
          const arco = Math.sin(k * Math.PI) * L * (f.i - 2) * .7;
          f.x = f.dx + (c.x - f.dx) * k + arco; f.y = f.dy + (c.y - f.dy) * k; f.a = f.da + (c.a - f.da + TAU) * k;
          rastros.push({ a: ant, b: { x: f.x, y: f.y }, v: .7 });
          if (f.t === 1) f.modo = "paira";
        }
      }
    }
    rastros = rastros.filter(r => (r.v -= dt * 2.6) > 0); x.lineCap = "round";
    for (const r of rastros) { x.strokeStyle = `rgba(198,238,252,${r.v * .75})`; x.lineWidth = L * .1 * r.v; x.beginPath(); x.moveTo(r.a.x, r.a.y); x.lineTo(r.b.x, r.b.y); x.stroke(); }
    facas.forEach(faca);
    cacos = cacos.filter(c => (c.v -= dt * .9) > 0);
    for (const c of cacos) {
      c.vy += 900 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt;
      x.save(); x.translate(c.x, c.y); x.rotate(c.a); x.globalAlpha = Math.min(1, c.v * 1.6); x.fillStyle = c.r > 9 ? "#a3121f" : "#d6eef7";
      x.beginPath(); x.moveTo(0, -c.r); x.lineTo(c.r * .5, c.r * .6); x.lineTo(-c.r * .4, c.r * .3); x.fill(); x.restore();
    }
  }
  caixa.addEventListener("click", e => {
    if (e.target.closest("button")) return;
    const c = caixa.getBoundingClientRect(); lancar(e.clientX - c.left, e.clientY - c.top);
  });
  $("lancar").addEventListener("click", () => lancar(w * (.16 + ((lancadas * .618 + .3) % 1) * .68), h * (.5 + R() * .2)));
  new IntersectionObserver(([e]) => ativo = e.isIntersecting).observe(caixa);
  return { medir, desenhar };
})();
