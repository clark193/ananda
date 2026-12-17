/* Efeitos de cena (lâminas, flores, tiros) e viradas que cobrem a tela. */
window.Efeitos = (() => {
  const $ = id => document.getElementById(id), R = Math.random, TAU = Math.PI * 2;
  const tela = $("cena"), x = tela.getContext("2d"), tv = $("virada"), v = tv.getContext("2d");
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, L = 100, dpr = 1, sujoV = false, sujoC = false;
  let facas = [], trincas = [], cacos = [], aneis = [], flores = [], tiros = [], raios = [], raiosCeu = [], feixes = [], gotas = [], chuva = 0, miras = [], anelSom = 0, virada = null;
  const ate = (k, a, b) => Math.min(1, Math.max(0, (k - a) / (b - a)));
  const mola = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2 ** (-9 * k) * Math.sin((k * 8 - .75) * TAU / 3);

  function estilhacar(px, py, n, cor) {
    for (let i = 0; i < (calmo ? 4 : n) && cacos.length < 260; i++) { const a = R() * TAU, f = 120 + R() * 760; cacos.push({ x: px, y: py, vx: Math.cos(a) * f, vy: Math.sin(a) * f - 160, a: R() * 7, va: (R() - .5) * 18, r: 3 + R() * 12, v: 1, c: R() < .3 ? "#c01a29" : cor }); }
  }
  function trincar(px, py, esc = 1) {
    for (let i = 0; i < 8; i++) {
      const pts = [[px, py]]; let a = i / 8 * TAU + R() * .6, r = 0;
      for (let k = 0; k < 5; k++) { r += L * (.1 + R() * .24) * esc; a += (R() - .5) * .5; pts.push([px + Math.cos(a) * r, py + Math.sin(a) * r]); }
      trincas.push({ pts, v: 1 });
    }
  }

  /* Jett: a lâmina sai de fora da tela e crava em .14 s */
  function lamina(fx, fy) {
    const px = fx * w, py = fy * h, lado = R() < .5 ? -1 : 1;
    facas.push({ dx: w / 2 + lado * w * (.4 + R() * .4), dy: h + L, px, py, x: 0, y: h * 2, a: 0, t: 0, cravou: false, v: 1, rastro: [] });
  }
  function desenhaFaca(f) {
    x.save(); x.translate(f.x, f.y); x.rotate(f.a); x.globalAlpha = Math.min(1, f.v * 3);
    const l = L, g = x.createLinearGradient(-l * .12, 0, l * .12, 0);
    g.addColorStop(0, "#5f7f90"); g.addColorStop(.49, "#eaf6fa"); g.addColorStop(.51, "#8fb3c2"); g.addColorStop(1, "#2c4656");
    x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(l * .115, l * .36); x.lineTo(l * .045, l * .5); x.lineTo(-l * .045, l * .5); x.lineTo(-l * .115, l * .36); x.closePath(); x.fill();
    x.fillStyle = "#0b0d12"; x.fillRect(-l * .032, l * .5, l * .064, l * .28);
    x.strokeStyle = "#c01a29"; x.lineWidth = l * .018; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-l * .032, l * (.54 + i * .06)); x.lineTo(l * .032, l * (.57 + i * .06)); x.stroke(); }
    x.strokeStyle = "#c3d9e2"; x.lineWidth = l * .026; x.beginPath(); x.arc(0, l * .835, l * .055, 0, TAU); x.stroke(); x.restore();
  }

  /* Clove: flores procedurais */
  const ESPECIES = [
    { n: 9, cam: 3, l: .34, p: .1, c: ["#5c0913", "#8f101c", "#c22a35"], m: "#1a060b" }, { n: 13, cam: 2, l: .17, p: .3, c: ["#d9cdbd", "#efe6da"], m: "#3a0912" },
    { n: 7, cam: 3, l: .4, p: .3, c: ["#1d1620", "#2e2433", "#43354a"], m: "#c01a29" }, { n: 6, cam: 2, l: .36, p: .5, c: ["#4a2a66", "#7a52a0"], m: "#d9cdbd" },
    { n: 16, cam: 3, l: .15, p: .35, c: ["#3a0912", "#6d0c18", "#a3121f"], m: "#d9cdbd" }, { n: 8, cam: 2, l: .26, p: .4, c: ["#8c2f78", "#d77cc6"], m: "#12060b" }
  ];
  function petala(t, l, p) { const a = t * l; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(a * 1.1, -t * .25, a * 1.15, -t * .85, 0, -t * (1 + p * .25)); x.bezierCurveTo(-a * 1.15, -t * .85, -a * 1.1, -t * .25, 0, 0); x.fill(); }
  function flor(fx, fy, i) { flores.push({ x: fx * w, y: fy * h, b: fx * w + (R() - .5) * w * .16, t: 0, tam: Math.min(w, h) * (.1 + R() * .06), e: ESPECIES[i % 6], g: R() * TAU, f: R() * 7, lado: R() < .5 ? -1 : 1, v: 1 }); flores.sort((a, b) => a.y - b.y); }
  function desenhaFlor(f, t) {
    const vento = calmo ? 0 : Math.sin(t * 1.4 + f.f) * f.tam * .16, cr = 1 - (1 - ate(f.t, 0, .55)) ** 3, e = f.e;
    const c1 = { x: f.b + (f.x - f.b) * .1 + f.lado * f.tam * .7, y: f.y + (h - f.y) * .5 }, desce = (1 - f.v) ** 2 * h * .7;
    const pt = k => { const u = 1 - k; return { x: u * u * f.b + 2 * u * k * c1.x + k * k * (f.x + vento), y: u * u * (h + 10) + 2 * u * k * c1.y + k * k * f.y + desce }; };
    x.strokeStyle = "#2c5244"; x.lineWidth = Math.max(3, f.tam * .075); x.lineCap = "round"; x.beginPath(); x.moveTo(f.b, h + 10 + desce);
    for (let i = 1; i <= 14; i++) { const q = pt(cr * i / 14); x.lineTo(q.x, q.y); } x.stroke();
    [[.45, 1], [.68, -1]].forEach(([k, l]) => { const a = mola(ate(f.t, k * .5, k * .5 + .6)); if (!a) return; const q = pt(k); x.save(); x.translate(q.x, q.y); x.rotate(l * f.lado * 1.05); x.scale(a, a); x.fillStyle = l > 0 ? "#33604f" : "#21443a"; petala(f.tam * .85, .28, .5); x.restore(); });
    const q = pt(cr); x.save(); x.translate(q.x, q.y); x.rotate(f.g + vento * .006);
    for (let c = 0; c < e.cam; c++) for (let i = 0; i < e.n; i++) {
      const a = mola(ate(f.t, .42 + c * .1 + i * .015, 1.2 + c * .1 + i * .015)); if (!a) continue;
      x.save(); x.rotate((i + c * .5) / e.n * TAU + (1 - a) * .9); x.scale(a, a); x.fillStyle = e.c[c]; petala(f.tam * (1 - c * .27), e.l, e.p); x.restore();
    }
    x.fillStyle = e.m; x.beginPath(); x.arc(0, 0, mola(ate(f.t, .4, 1)) * f.tam * .24, 0, TAU); x.fill(); x.restore();
  }

  function raioCeu() { // galho de relampago, de cima para baixo
    const galho = (a, b, dir, n, e) => { const pts = [[a, b]]; for (let i = 0; i < n; i++) { a += Math.cos(dir + (R() - .5) * 1.5) * h * .075; b += Math.sin(dir + (R() - .5) * .9) * h * .085; pts.push([a, b]); if (e > 1.6 && R() < .3) galho(a, b, dir + (R() - .5) * 1.6, 4, e * .45); } raiosCeu.push({ pts, e, v: 1 }); };
    galho(w * (.15 + R() * .7), -10, Math.PI / 2, 9, 4.5);
  }
  function maisCena(dt, t) {
    if (anelSom > .01) { // espectro em volta do centro, reage a musica
      const r = Math.min(w, h) * .47, n = 72; x.strokeStyle = corSom; x.lineWidth = Math.max(2, w * .004); x.globalAlpha = Math.min(1, anelSom) * .8; x.beginPath();
      for (let i = 0; i < n; i++) { const a = i / n * TAU + t * .25, l = r * (.04 + nivel * .34 * Math.abs(Math.sin(i * 1.7 + t * 7) * Math.sin(i * .61 - t * 4))); x.moveTo(w / 2 + Math.cos(a) * r, h * .42 + Math.sin(a) * r); x.lineTo(w / 2 + Math.cos(a) * (r + l), h * .42 + Math.sin(a) * (r + l)); } x.stroke(); x.globalAlpha = 1;
    }
    feixes = feixes.filter(f => (f.v -= dt * f.q) > 0); // holofotes de show
    if (feixes.length) { x.globalCompositeOperation = "lighter"; for (const f of feixes) { const a = f.a + Math.sin(t * f.s + f.o) * .5, M = h * 1.3, l = .07, px = f.x * w, py = f.cima ? -20 : h + 20, s = f.cima ? 1 : -1; const g = x.createLinearGradient(px, py, px + Math.sin(a) * M, py + s * Math.cos(a) * M); g.addColorStop(0, f.c); g.addColorStop(1, "rgba(0,0,0,0)"); x.globalAlpha = Math.min(1, f.v * 2) * .42; x.fillStyle = g; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.sin(a - l) * M, py + s * Math.cos(a - l) * M); x.lineTo(px + Math.sin(a + l) * M, py + s * Math.cos(a + l) * M); x.fill(); } x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; }
    nivelChuva += ((chuva > 0 ? 1 : 0) - nivelChuva) * Math.min(1, dt * 2); chuva = Math.max(0, chuva - dt);
    if (nivelChuva > .02 && !calmo) { while (gotas.length < 90) gotas.push({ x: R() * 1.3, y: R(), v: 1 + R() * 1.1 }); x.strokeStyle = "rgba(190,205,235,.42)"; x.lineWidth = 1.2; x.beginPath(); for (const g of gotas.slice(0, 90 * nivelChuva | 0)) { g.y += g.v * dt * 1.5; g.x -= g.v * dt * .22; if (g.y > 1.05) { g.y = -.08; g.x = R() * 1.3; } x.moveTo(g.x * w, g.y * h); x.lineTo(g.x * w + 5 * g.v, g.y * h - 30 * g.v); } x.stroke(); }
    raiosCeu = raiosCeu.filter(q => (q.v -= dt * 2.3) > 0);
    for (const q of raiosCeu) for (const [e, c] of [[q.e * 4, "rgba(150,130,255," + q.v * .25 + ")"], [q.e, "rgba(240,236,255," + q.v + ")"]]) { x.strokeStyle = c; x.lineWidth = e; x.beginPath(); q.pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }
    miras = miras.filter(m => (m.t += dt) < m.d + .25); // mira que procura o alvo
    for (const m of miras) { const k = Math.min(1, m.t / m.d), e = k * k * (3 - 2 * k), px = (m.x0 + (m.x - m.x0) * e + Math.sin(k * 9) * .1 * (1 - k)) * w, py = (m.y0 + (m.y - m.y0) * e) * h, r = L * (.9 - .45 * e); x.save(); x.translate(px, py); x.rotate((1 - e) * 2.4); x.globalAlpha = Math.min(1, k * 5, (m.d + .25 - m.t) * 5); x.strokeStyle = k < 1 ? "#efe6da" : "#ff3b48"; x.lineWidth = 3; for (let i = 0; i < 4; i++) { const b = i * TAU / 4; x.beginPath(); x.arc(0, 0, r, b + .3, b + TAU / 4 - .3); x.stroke(); x.beginPath(); x.moveTo(Math.cos(b) * r * .5, Math.sin(b) * r * .5); x.lineTo(Math.cos(b) * r * 1.3, Math.sin(b) * r * 1.3); x.stroke(); } x.restore(); }
    x.globalAlpha = 1;
  }
  let nivelChuva = 0, nivel = 0, corSom = "#ff8fd8";

  function desenharCena(dt, t) {
    if (!facas.length && !trincas.length && !cacos.length && !aneis.length && !flores.length && !tiros.length && !raios.length && !raiosCeu.length && !feixes.length && !miras.length && chuva < .02 && anelSom < .02) { if (sujoC) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, tela.width, tela.height); sujoC = false; } return; }
    sujoC = true; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); x.lineCap = "round";
    raios = raios.filter(r => (r.v -= dt * 2.4) > 0); // linhas de velocidade
    for (const r of raios) { const k = 1 - r.v, M = Math.hypot(w, h) * .6, a = M * (.2 + k * r.f), b = a + M * .35 * r.v; x.strokeStyle = r.c; x.globalAlpha = r.v * .8; x.lineWidth = r.e; x.beginPath(); x.moveTo(w / 2 + Math.cos(r.a) * a, h / 2 + Math.sin(r.a) * a); x.lineTo(w / 2 + Math.cos(r.a) * b, h / 2 + Math.sin(r.a) * b); x.stroke(); }
    x.globalAlpha = 1; maisCena(dt, t);
    flores = flores.filter(f => f.v > 0); for (const f of flores) { f.t += calmo ? 9 : dt; if (f.sai) f.v -= dt * 2; desenhaFlor(f, t); }
    trincas = trincas.filter(q => (q.v -= dt * .55) > 0);
    for (const q of trincas) { x.strokeStyle = `rgba(226,240,247,${q.v * .75})`; x.lineWidth = 1.5; x.beginPath(); q.pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }
    aneis = aneis.filter(a => (a.t += dt * 1.7) < 1);
    for (const a of aneis) { x.strokeStyle = a.c; x.globalAlpha = (1 - a.t) * .85; x.lineWidth = 6 * (1 - a.t) + .5; x.beginPath(); x.ellipse(a.x, a.y, a.r * a.t ** .5, a.r * a.k * a.t ** .5, -.3, 0, TAU); x.stroke(); }
    x.globalAlpha = 1;
    for (const f of facas) {
      f.t += dt;
      if (!f.cravou) {
        const k = Math.min(1, f.t / .14); f.rastro.push([f.dx + (f.px - f.dx) * Math.max(0, k - .45), f.dy + (f.py - f.dy) * Math.max(0, k - .45)]);
        f.x = f.dx + (f.px - f.dx) * k; f.y = f.dy + (f.py - f.dy) * k; f.a = Math.atan2(f.py - f.dy, f.px - f.dx) + Math.PI / 2;
        if (k === 1) { f.cravou = true; trincar(f.px, f.py); estilhacar(f.px, f.py, 22, "#d6eef7"); aneis.push({ x: f.px, y: f.py, t: 0, r: L * 1.9, k: .35, c: "#bee8f7" }); Particulas.onda(...Palco.paraGL(f.px, f.py)); Palco.tremer(.5); }
      } else if (f.t > 1.5 || f.sai) f.v -= dt * 2.5;
      const r = Math.max(0, 1 - f.t * 3.4); if (r) { const [a, b] = f.rastro[f.rastro.length - 1]; x.strokeStyle = `rgba(205,240,252,${r * .8})`; x.lineWidth = L * .12 * r; x.beginPath(); x.moveTo(a, b); x.lineTo(f.x, f.y); x.stroke(); }
      desenhaFaca(f);
    }
    facas = facas.filter(f => f.v > 0);
    tiros = tiros.filter(s => (s.v -= dt * 3.2) > 0);
    for (const s of tiros) { // clarao em estrela e marca da mira
      x.save(); x.translate(s.x, s.y); x.rotate(s.a); x.globalAlpha = s.v; x.fillStyle = "#fff1dc"; x.beginPath();
      for (let i = 0; i < 16; i++) { const r = (i % 2 ? .16 : .55 + (i % 4 ? .35 : 0)) * L * (.5 + s.v); x.lineTo(Math.cos(i / 16 * TAU) * r, Math.sin(i / 16 * TAU) * r); } x.fill(); x.rotate(-s.a);
      x.strokeStyle = "#ff3b48"; x.lineWidth = 4; const g = L * (.5 + (1 - s.v) * .5); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; x.beginPath(); x.moveTo(Math.cos(a) * g, Math.sin(a) * g); x.lineTo(Math.cos(a) * g * 1.5, Math.sin(a) * g * 1.5); x.stroke(); }
      x.restore();
    }
    cacos = cacos.filter(c => (c.v -= dt * .95) > 0);
    for (const c of cacos) { c.vy += 900 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt; x.save(); x.translate(c.x, c.y); x.rotate(c.a); x.globalAlpha = Math.min(1, c.v * 1.6); x.fillStyle = c.c; x.beginPath(); x.moveTo(0, -c.r); x.lineTo(c.r * .5, c.r * .6); x.lineTo(-c.r * .4, c.r * .3); x.fill(); x.restore(); }
  }

  /* viradas: fase 0 a 1, tela toda coberta em .5 (o instante do compasso) */
  const VIRADAS = {
    portas(k) { // portoes de catedral batendo
      const f = k < .5 ? ate(k, 0, .44) ** 2.2 : 1 - ate(k, .56, 1) ** 1.8, m = w / 2 * f; if (f <= 0) return;
      for (const l of [0, 1]) {
        v.save(); v.translate(l ? w : 0, 0); v.scale(l ? -1 : 1, 1); v.translate(m - w / 2, 0);
        v.fillStyle = "#0c0609"; v.fillRect(-w * .1, 0, w * .6 + 1, h); v.strokeStyle = "#6d1420"; v.lineWidth = 4;
        const nc = Math.max(1, Math.round(w / 2 / (h * .3))), lc = w / 2 / nc; // vitrais ogivais, altos e estreitos
        for (let j = 0; j < nc; j++) {
          const a = j * lc + lc * .14, b = (j + 1) * lc - lc * .14, c = (a + b) / 2, l = b - a, topo = h * .1, omb = topo + l * 1.15, base = h * .94;
          const ogiva = (a, b, y0, y1, y2) => { const m = (a + b) / 2; v.moveTo(a, y2); v.lineTo(a, y1); v.quadraticCurveTo(a, y0 + (y1 - y0) * .35, m, y0); v.quadraticCurveTo(b, y0 + (y1 - y0) * .35, b, y1); v.lineTo(b, y2); };
          v.beginPath(); ogiva(a, b, topo, omb, base); v.closePath(); v.fillStyle = "#1c0a12"; v.fill(); v.stroke();
          v.beginPath(); ogiva(a + l * .06, c - l * .03, omb + l * .1, omb + l * .65, base - l * .08); ogiva(c + l * .03, b - l * .06, omb + l * .1, omb + l * .65, base - l * .08); v.stroke();
          v.beginPath(); v.arc(c, omb - l * .2, l * .2, 0, TAU); for (let q = 0; q < 6; q++) { const g = q / 6 * TAU; v.moveTo(c, omb - l * .2); v.lineTo(c + Math.cos(g) * l * .2, omb - l * .2 + Math.sin(g) * l * .2); }
          for (let y = omb + l * .8; y < base - l * .2; y += l * .42) { v.moveTo(a + l * .06, y); v.lineTo(c - l * .03, y); v.moveTo(c + l * .03, y); v.lineTo(b - l * .06, y); } v.stroke();
        }
        v.fillStyle = "#c01a29"; v.fillRect(w / 2 - 5, 0, 6, h); v.restore();
      }
    },
    persiana(k) { const n = 11; for (let i = 0; i < n; i++) { const q = k < .5 ? ate(k, i / n * .2, i / n * .2 + .24) ** .6 : 1 - ate(k, .54 + i / n * .2, .78 + i / n * .2) ** 1.6; if (q <= 0) continue; v.fillStyle = i % 4 === 1 ? "#c01a29" : i % 5 === 3 ? "#efe6da" : "#0b0509"; v.fillRect(i * w / n - 1, i % 2 ? h * (1 - q) : 0, w / n + 2, h * q); } },
    fumaca(k) { // smoke: bolhas que incham e somem
      for (let i = 0; i < 26; i++) { const a = (i * .618) % 1, b = (i * .381 + .1) % 1, at = i % 7 * .022, q = k < .5 ? ate(k, at, at + .32) ** .7 : 1 - ate(k, .54 + at, .84 + at) ** 1.5; if (q <= 0) continue; v.fillStyle = ["#171024", "#221635", "#0d0814", "#33204d"][i % 4]; v.beginPath(); v.arc(a * w, b * h, Math.max(w, h) * .27 * q, 0, TAU); v.fill(); }
      if (k > .34 && k < .62) { v.globalAlpha = k < .5 ? ate(k, .34, .46) : 1 - ate(k, .54, .62); v.fillStyle = "#171024"; v.fillRect(0, 0, w, h); v.globalAlpha = 1; }
    },
    vidro(k) { // a tela trinca, fecha e estoura em cacos
      const nx = 5, ny = Math.max(4, Math.round(nx * h / w)), pt = (i, j) => { const s = Math.sin(i * 12.9 + j * 78.2) * 437.5, q = Math.sin(i * 39.3 + j * 11.1) * 758.5, b = i > 0 && i < nx && j > 0 && j < ny ? .7 : 0; return [(i + (s - Math.floor(s) - .5) * b) * w / nx, (j + (q - Math.floor(q) - .5) * b) * h / ny]; };
      const f = k < .5 ? 0 : ate(k, .5, 1);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (const t of [0, 1]) {
        const id = (i * 5 + j * 3 + t * 7) % 12, P = t ? [pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)] : [pt(i, j), pt(i + 1, j), pt(i, j + 1)]; if (k < id / 12 * .42) continue;
        const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3, e = f * f;
        v.save(); v.translate(cx + (cx - w / 2) * e * 2.4, cy + (cy - h / 2) * e * 2 + e * h * .5); v.rotate(e * (id - 6) * .5); v.scale(1 + e * .8, 1 + e * .8); v.fillStyle = id === 4 ? "#c01a29" : id === 9 ? "#efe6da" : ["#100810", "#1b0d18", "#0a0509"][id % 3];
        v.beginPath(); P.forEach(([a, b]) => v.lineTo(a - cx, b - cy)); v.closePath(); v.fill(); v.strokeStyle = f ? "#efe6da" : "#7d1b29"; v.lineWidth = 1.2; v.stroke(); v.restore();
      }
    },
    talho(k) { // faixas diagonais
      const inc = h * .35; ["#c01a29", "#efe6da", "#0b0508", "#c01a29", "#0b0508"].forEach((cor, i) => {
        const a = ate(k, i * .05, .5), s = ate(k, .5, .8 + i * .05), e1 = 1 - (1 - a) ** 3, e2 = s ** 2.4, lado = i % 2 ? -1 : 1, y0 = i * h / 5 - inc / 2, larg = w + inc * 2;
        const xx = lado > 0 ? -larg + larg * e1 + e2 * larg : larg - larg * e1 - e2 * larg;
        v.fillStyle = cor; v.beginPath(); v.moveTo(xx - inc, y0 + inc * .5); v.lineTo(xx + larg, y0 - inc * .5); v.lineTo(xx + larg, y0 + h / 5 + inc * .55); v.lineTo(xx - inc, y0 + h / 5 + inc * 1.55); v.fill();
      });
    },
    mira(k) { // iris com reticulo
      const M = Math.hypot(w, h) / 2 * 1.05, a = k < .5 ? 1 - ate(k, 0, .46) ** .7 : ate(k, .54, 1) ** 2, r = M * a;
      v.fillStyle = "#070307"; v.beginPath(); v.rect(0, 0, w, h); v.arc(w / 2, h / 2, Math.max(0, r), 0, TAU, true); v.fill();
      v.strokeStyle = "#e0303d"; v.lineWidth = 5; v.save(); v.translate(w / 2, h / 2); v.rotate((k - .5) * 3); const q = Math.max(r, L * .16);
      for (let i = 0; i < 4; i++) { v.beginPath(); v.arc(0, 0, q, i * TAU / 4 + .25, (i + 1) * TAU / 4 - .25); v.stroke(); const b = i * TAU / 4; v.beginPath(); v.moveTo(Math.cos(b) * q * .8, Math.sin(b) * q * .8); v.lineTo(Math.cos(b) * q * 1.25, Math.sin(b) * q * 1.25); v.stroke(); } v.restore();
    },
    grade(k) { // mosaico de losangos que vira por onda
      const T = Math.max(w, h) / 9, nx = Math.ceil(w / T) + 1, ny = Math.ceil(h / T * 2) + 1;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const cx = i * T + (j % 2 ? T / 2 : 0), cy = j * T / 2, d = (cx / w + cy / h) / 2.3, a = k < .5 ? ate(k, d * .25, d * .25 + .24) : 1 - ate(k, .52 + d * .25, .76 + d * .25); if (a <= 0) continue;
        const r = T * .56 * a; v.fillStyle = (i * 7 + j * 3) % 11 === 0 ? "#c01a29" : (i + j * 5) % 13 === 0 ? "#efe6da" : "#0b0509"; v.beginPath(); v.moveTo(cx, cy - r); v.lineTo(cx + r, cy); v.lineTo(cx, cy + r); v.lineTo(cx - r, cy); v.fill();
      }
    }
  };
  function desenharVirada(dt) {
    if (!virada) { if (sujoV) { v.setTransform(1, 0, 0, 1, 0, 0); v.clearRect(0, 0, tv.width, tv.height); sujoV = false; } return; }
    sujoV = true; virada.t += dt; v.setTransform(dpr, 0, 0, dpr, 0, 0); v.clearRect(0, 0, w, h);
    const k = virada.t / .6; if (k >= 1) { virada = null; return; } VIRADAS[virada.q](k);
  }

  return {
    medir(W, H, d) { w = W; h = H; dpr = Math.min(d, 1.5); L = Math.min(w * .3, h * .2); for (const c of [tela, tv]) { c.width = w * dpr; c.height = h * dpr; } },
    lamina, flor, estilhacar: (fx, fy, n) => estilhacar(fx * w, fy * h, n, "#efe6da"),
    tiro(fx, fy) { tiros.push({ x: fx * w, y: fy * h, a: R() * 7, v: 1 }); trincar(fx * w, fy * h, .8); estilhacar(fx * w, fy * h, 14, "#efe6da"); Particulas.onda(...Palco.paraGL(fx * w, fy * h)); Palco.tremer(.8); },
    anel(cor = "#e0303d", k = .4) { aneis.push({ x: w / 2, y: h * .45, t: 0, r: Math.hypot(w, h) * .55, k, c: cor }); },
    velocidade(n = 26, cor) { if (!calmo) for (let i = 0; i < n; i++) raios.push({ a: R() * TAU, f: .5 + R(), e: 1 + R() * 4, v: .6 + R() * .4, c: cor || (R() < .4 ? "#ff5a64" : "#efe6da") }); },
    relampago() { if (!calmo) raioCeu(); }, chover(s) { chuva = Math.max(chuva, s); },
    holofotes(n, cores, dura = 1.2) { if (!calmo) for (let i = 0; i < n && feixes.length < 14; i++) feixes.push({ x: (i + .5) / n, cima: i % 2 === 0, a: (R() - .5) * .9, s: 1 + R() * 2, o: R() * 7, v: 1, q: 1 / dura, c: cores[i % cores.length] }); },
    mirar(mx, my, d) { miras.push({ x0: R(), y0: R() < .5 ? .05 : .95, x: mx, y: my, t: 0, d }); },
    espectro(forca, n, cor) { anelSom = forca; nivel = n; corSom = cor; },
    virar(q) { virada = { q: calmo ? "mira" : q, t: 0 }; },
    limpar(tudo) { flores.forEach(f => f.sai = true); facas.forEach(f => f.sai = true); if (tudo) { flores = []; facas = []; trincas = []; cacos = []; raiosCeu = []; feixes = []; miras = []; chuva = 0; virada = null; } },
    desenhar(dt, t) { desenharCena(dt, t); desenharVirada(dt); }
  };
})();
