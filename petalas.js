/* Estilhaços, borboletas, explosão e morcegos por cima de tudo. Só desenha quando há algo vivo na tela. */
window.Petalas = (() => {
  const tela = document.getElementById("petalas"), x = tela.getContext("2d");
  const CORES = ["#a3121f", "#6d0c18", "#d9cdbd", "#2a0d18", "#c22a35", "#17080f"];
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches, R = Math.random;
  let lista = [], bando = [], asas = [], bum = null, w = 0, h = 0, dpr = 1, sujo = false;
  const nova = (px, py, vx, vy) => ({ x: px, y: py, vx, vy, r: 6 + R() * 10, a: R() * 7, va: (R() - .5) * 6, f: R() * 7, vf: 2 + R() * 4, c: CORES[R() * CORES.length | 0] });

  function morcego(m) {
    const b = Math.sin(m.f), e = m.r; // b: batida da asa, de -1 a 1
    x.save(); x.translate(m.x, m.y); x.rotate(Math.max(-.5, Math.min(.5, m.vx * .0007))); x.scale(e, e);
    x.fillStyle = m.c; x.beginPath();
    for (const l of [1, -1]) {
      const p = .72 + .28 * Math.abs(b), y = -b * .55;
      x.moveTo(0, -.22);
      x.quadraticCurveTo(l * .35 * p, -.3 + y * .4, l * .62 * p, -.42 + y);
      x.quadraticCurveTo(l * 1.1 * p, -.3 + y, l * 1.5 * p, .2 + y * .7);
      x.quadraticCurveTo(l * 1.18 * p, -.02 + y * .6, l * 1.0 * p, .3 + y * .4);
      x.quadraticCurveTo(l * .78 * p, .05 + y * .4, l * .55 * p, .34 + y * .2);
      x.quadraticCurveTo(l * .36 * p, .12, 0, .42);
    }
    x.fill();
    x.beginPath(); x.ellipse(0, 0, .15, .34, 0, 0, 7);
    x.moveTo(-.15, -.2); x.lineTo(-.15, -.56); x.lineTo(-.01, -.32); x.lineTo(.15, -.56); x.lineTo(.15, -.2); x.fill();
    x.restore();
  }
  const IRIS = [["#ff7ad1", "#7a3cff"], ["#f5a8ff", "#c0308f"], ["#7fe3ff", "#8a4bff"], ["#ffc1ea", "#5a1f9a"]];
  function borboleta(b) {
    x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.scale(b.r, b.r);
    const abre = .18 + .82 * Math.abs(Math.sin(b.f)); x.globalAlpha = Math.min(1, b.v);
    for (const l of [1, -1]) {
      x.save(); x.scale(l * abre, 1);
      x.fillStyle = b.c[0]; x.beginPath(); x.moveTo(0, -.1); x.bezierCurveTo(.3, -1.1, 1.35, -1.15, 1.2, -.4); x.bezierCurveTo(1.1, .05, .5, .15, 0, .1); x.fill();
      x.fillStyle = b.c[1]; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(.7, .05, 1.05, .45, .75, .85); x.bezierCurveTo(.5, 1.15, .15, .6, 0, .25); x.fill();
      x.beginPath(); x.moveTo(.25, -.2); x.bezierCurveTo(.5, -.75, 1, -.8, .95, -.42); x.bezierCurveTo(.85, -.15, .5, -.08, .25, -.2); x.fill();
      x.restore();
    }
    x.fillStyle = "#12060f"; x.beginPath(); x.ellipse(0, 0, .07, .42, 0, 0, 7); x.fill(); x.restore();
  }
  return {
    erguer(n) { if (!calmo) for (let i = 0; i < n && lista.length < 380; i++) { const p = nova(R() * w, h + 20, (R() - .5) * 60, -500 - R() * 900); p.g = -330; lista.push(p); } },
    detonar(px, py) { if (!calmo) bum = { x: px, y: py, t: 0, riscos: Array.from({ length: 46 }, () => ({ a: R() * 7, r: .5 + R() * .8, e: 1 + R() * 3, d: R() * .3 })) }; },
    borboletas(px, py, n = 6) {
      if (calmo) n = 1;
      for (let i = 0; i < n && asas.length < 70; i++) asas.push({ x: px + (R() - .5) * 30, y: py + (R() - .5) * 30, d: -Math.PI / 2 + (R() - .5) * 2.6, vel: 70 + R() * 120, a: 0, r: 9 + R() * 14, f: R() * 7, vf: 9 + R() * 7, o: R() * 7, v: 3.5 + R() * 3, c: IRIS[R() * 4 | 0] });
    },
    medir(W, H, d) { w = W; h = H; dpr = d; tela.width = w * d; tela.height = h * d; },
    explodir(px, py, n = 90, forca = 900) {
      if (calmo) n = Math.min(n, 8);
      for (let i = 0; i < n && lista.length < 380; i++) { const a = R() * Math.PI * 2, f = forca * (.25 + R()); lista.push(nova(px, py, Math.cos(a) * f, Math.sin(a) * f - forca * .35)); }
    },
    chover(n = 60) {
      if (calmo) return;
      for (let i = 0; i < n && lista.length < 380; i++) lista.push(nova(R() * w, -20 - R() * h * .9, 0, 60));
    },
    revoada(px, py, n = 40) { // nascem pequenos no fundo e passam por cima de quem olha
      if (calmo) n = 4;
      for (let i = 0; i < n && bando.length < 110; i++) {
        const a = R() * Math.PI * 2, f = 90 + R() * 260;
        bando.push({ x: px, y: py, vx: Math.cos(a) * f, vy: Math.sin(a) * f * .8 - 60, r: 2 + R() * 3, cresce: 1.25 + R() * .9, f: R() * 7, vf: 15 + R() * 11, o: R() * 7, espera: R() * 1.1, c: R() < .8 ? "#050206" : "#3a0912" });
      }
    },
    desenhar(dt, t) {
      if (!lista.length && !bando.length && !asas.length && !bum) { if (sujo) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, tela.width, tela.height); sujo = false; } return; }
      sujo = true;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
      if (bum) { // .55 s sugando a luz, depois a cupula de energia
        bum.t += dt; const M = Math.hypot(w, h), T = bum.t;
        x.save(); x.translate(bum.x, bum.y); x.globalCompositeOperation = "lighter"; x.lineCap = "round";
        if (T < .6) for (const r of bum.riscos) {
          const k = (T - r.d) / .3; if (k <= 0 || k >= 1) continue;
          const a = M * .45 * r.r * (1 - k * k), b = a * (1 - .3 * k) * .8;
          x.strokeStyle = `rgba(255,120,100,${k * .9})`; x.lineWidth = r.e; x.beginPath(); x.moveTo(Math.cos(r.a) * a, Math.sin(r.a) * a); x.lineTo(Math.cos(r.a) * b, Math.sin(r.a) * b); x.stroke();
        } else {
          const k = Math.min(1, (T - .55) / 1.7), e = 1 - (1 - k) ** 3, rr = M * .62 * e + 1, f = 1 - k;
          const g = x.createRadialGradient(0, 0, rr * .1, 0, 0, rr);
          g.addColorStop(0, `rgba(255,236,214,${f * .5})`); g.addColorStop(.6, `rgba(230,60,50,${f * .3})`); g.addColorStop(.93, `rgba(255,130,105,${f * .75})`); g.addColorStop(1, "rgba(255,80,70,0)");
          x.fillStyle = g; x.beginPath(); x.arc(0, 0, rr, 0, 7); x.fill();
          for (let i = 0; i < 3; i++) { const q = Math.max(0, e - i * .16); x.strokeStyle = `rgba(255,225,205,${f * (.9 - i * .25)})`; x.lineWidth = 9 * f + 1; x.beginPath(); x.ellipse(0, 0, M * .8 * q, M * .17 * q, -.12 + i * .12, 0, 7); x.stroke(); }
          for (const r of bum.riscos) { const a = M * .7 * r.r * e, b = a * (.35 + .6 * k); x.strokeStyle = `rgba(255,150,120,${f * .7})`; x.lineWidth = r.e * f + .3; x.beginPath(); x.moveTo(Math.cos(r.a) * a, Math.sin(r.a) * a); x.lineTo(Math.cos(r.a) * b, Math.sin(r.a) * b); x.stroke(); }
          if (k === 1) bum = null;
        }
        x.restore();
      }
      const freio = Math.exp(-dt * 1.9);
      lista = lista.filter(p => p.y < h + 40 && p.y > -h);
      for (const p of lista) {
        p.vx = p.vx * freio + Math.sin(t * 1.3 + p.f) * 46 * dt; p.vy = p.vy * freio + (p.g || 190) * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; p.f += p.vf * dt;
        x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.scale(1, .25 + .75 * Math.abs(Math.cos(p.f)));
        x.fillStyle = p.c; x.beginPath(); x.moveTo(0, -p.r);
        x.lineTo(p.r * .62, p.r * .1); x.lineTo(p.r * .12, p.r * .95); x.lineTo(-p.r * .4, p.r * .25); x.closePath();
        x.fill(); x.restore();
      }
      asas = asas.filter(b => (b.v -= dt) > 0 && b.y > -60);
      for (const b of asas) {
        b.d += Math.sin(t * 2.1 + b.o) * 2.2 * dt; b.f += b.vf * dt;
        b.x += Math.cos(b.d) * b.vel * dt; b.y += (Math.sin(b.d) * b.vel + Math.sin(t * 6 + b.o) * 40) * dt; b.a = b.d + Math.PI / 2;
        borboleta(b);
      }
      bando = bando.filter(m => m.x > -160 && m.x < w + 160 && m.y > -160 && m.y < h + 160);
      for (const m of bando) {
        if ((m.espera -= dt) > 0) continue;
        const k = Math.exp(dt * m.cresce);
        m.r = Math.min(64, m.r * k); m.vx *= 1 + dt * .7; m.vy *= 1 + dt * .7; m.f += m.vf * dt;
        m.x += (m.vx + Math.sin(t * 5 + m.o) * 90) * dt; m.y += (m.vy + Math.cos(t * 4.3 + m.o) * 80) * dt;
        morcego(m);
      }
    }
  };
})();
