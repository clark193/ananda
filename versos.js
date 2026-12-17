/* Tipografia do clipe: cada frase ocupa a tela e entra de um jeito. */
window.Versos = (() => {
  const caixa = document.getElementById("versos"), leitor = document.getElementById("leitor"), R = Math.random;
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let vivos = [];
  const anima = (el, q, o) => el.animate(calmo ? [{ opacity: 0 }, { opacity: 1 }] : q, { fill: "both", ...o });

  function caber(el, lugar) { // maior corpo que cabe, quebrando linha se precisar
    const W = innerWidth * .88, H = innerHeight * (lugar === "meio" ? .42 : .25);
    el.style.fontSize = "100px"; const largura = el.offsetWidth, palavras = el.dataset.t.split(" ");
    let f = Math.min(100 * W / largura, H / .9);
    if (palavras.length > 1) { // testa em duas linhas
      let melhor = Infinity, corte = 1; const cs = [...el.children], larg = cs.map(c => c.offsetWidth), esp = 24;
      for (let i = 1; i < cs.length; i++) { const s = a => a.reduce((x, y) => x + y + esp, -esp), m = Math.max(s(larg.slice(0, i)), s(larg.slice(i))); if (m < melhor) { melhor = m; corte = i; } }
      const f2 = Math.min(100 * W / melhor, H / 1.75);
      if (f2 > f * 1.12) { f = f2; el.insertBefore(document.createElement("br"), cs[corte]); }
    }
    el.style.fontSize = Math.min(f, 330) + "px";
  }
  function sair(v) { if (v.saiu) return; v.saiu = true; const a = v.el.animate(calmo ? [{ opacity: 1 }, { opacity: 0 }] : v.saida, { duration: 170, easing: "cubic-bezier(.6,0,1,.6)", fill: "forwards" }); a.onfinish = () => v.el.remove(); }

  function mostrar(texto, jeito, lugar, dura, cor) {
    vivos.forEach(sair); vivos = [];
    leitor.textContent = texto;
    if (jeito === "esteira") { // fileiras da mesma palavra correndo pela tela
      const c = document.createElement("div"), n = 6; c.className = "esteira";
      for (let i = 0; i < n; i++) { const f = document.createElement("p"); f.textContent = (texto + " ").repeat(9); if (i % 2) f.className = "oco"; c.append(f); if (!calmo) f.animate([{ transform: `translateX(${i % 2 ? -45 : -8}%)` }, { transform: `translateX(${i % 2 ? -8 : -45}%)` }], { duration: 5200, fill: "both" }); }
      caixa.append(c); anima(c, [{ opacity: 0, transform: "rotate(-9deg) scale(1.9)" }, { opacity: 1, transform: "rotate(-9deg) scale(1.15)" }], { duration: 260, easing: "cubic-bezier(.1,.9,.2,1)" });
      vivos.push({ el: c, fim: dura, t: 0, saida: [{ opacity: 1, transform: "rotate(-9deg) scale(1.15)" }, { opacity: 0, transform: "rotate(-9deg) scale(1.7)" }] }); return;
    }
    const el = document.createElement("p"); el.className = "verso " + lugar; el.dataset.t = texto; if (cor) el.style.color = cor;
    const letras = [];
    texto.split(" ").forEach(pal => { const g = document.createElement("span"); g.className = "pal"; for (const l of pal) { const s = document.createElement("i"); s.textContent = l; g.append(s); letras.push(s); } el.append(g, " "); });
    caixa.append(el); caber(el, lugar);
    const v = { el, fim: dura, t: 0, saida: [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.82)" }] };
    if (jeito === "bate") {
      anima(el, [{ transform: "scale(3.1) rotate(-7deg)", opacity: 0 }, { transform: "scale(.93) rotate(1deg)", opacity: 1, offset: .55 }, { transform: "none", opacity: 1 }], { duration: 230, easing: "cubic-bezier(.2,.8,.3,1)" });
      v.saida = [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(1.5)" }];
    }
    if (jeito === "letras") {
      letras.forEach((s, i) => anima(s, [{ transform: `translateY(${i % 2 ? 1.3 : -1.3}em) rotate(${(R() - .5) * 90}deg)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 430, delay: i * 26, easing: "cubic-bezier(.2,1.4,.4,1)" }));
      v.saida = [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-.5em) scaleY(1.6)" }];
    }
    if (jeito === "flutua") letras.forEach((s, i) => anima(s, [{ transform: `translate(${(R() - .5) * .8}em, .7em) scale(.6)`, opacity: 0, filter: "blur(9px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }], { duration: 620, delay: i * 32, easing: "cubic-bezier(.2,.8,.2,1)" }));
    if (jeito === "corta" && !calmo) { // duas metades que se encontram, como um golpe
      const b = el.cloneNode(true); b.className = "metade"; el.append(b);
      [...el.children].filter(c => c !== b).forEach(c => { if (c.tagName !== "BR") c.classList.add("cima"); });
      const cima = [...el.querySelectorAll(":scope > .cima")];
      cima.forEach(c => anima(c, [{ transform: "translateX(-110vw) skewX(-30deg)" }, { transform: "none" }], { duration: 330, easing: "cubic-bezier(.1,.9,.2,1)" }));
      anima(b, [{ transform: "translateX(110vw) skewX(-30deg)" }, { transform: "none" }], { duration: 330, easing: "cubic-bezier(.1,.9,.2,1)" });
      v.saida = [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(40vw) skewX(-30deg)" }];
    }
    if (jeito === "glitch") {
      const s = "0 2px 24px rgb(4 2 6 / .9)", q = (a, b) => ({ textShadow: `${a}em 0 #ff2b4a, ${-a}em 0 #37e0ff, ${s}`, transform: `translate(${b}px, ${-b / 3}px) skewX(${b / 2}deg)` });
      anima(el, [{ ...q(.16, -30), opacity: 0 }, { ...q(-.1, 18), opacity: 1 }, q(.07, -12), q(-.05, 7), q(.03, -3), { textShadow: `0 0 #ff2b4a, 0 0 #37e0ff, ${s}`, transform: "none", opacity: 1 }], { duration: 520, easing: "steps(7)" });
    }
    if (jeito === "gira") { el.style.perspective = "900px"; letras.forEach((s, i) => anima(s, [{ transform: "rotateY(-110deg) translateY(.3em)", opacity: 0 }, { transform: "rotateY(22deg)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }], { duration: 640, delay: i * 34, easing: "ease-out" })); v.saida = [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "rotateX(80deg)" }]; }
    if (jeito === "cai") { letras.forEach((s, i) => anima(s, [{ transform: `translateY(-80vh) rotate(${(R() - .5) * 160}deg)`, opacity: 1 }, { transform: "translateY(0) scaleY(.7)", offset: .55 }, { transform: `translateY(-.22em) rotate(${(R() - .5) * 14}deg)`, offset: .76 }, { transform: "none" }], { duration: 560, delay: i * 40, easing: "ease-in" })); v.saida = [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(50vh) rotate(6deg)" }]; }
    if (jeito === "eco" && !calmo) {
      const base = el.cloneNode(true); anima(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 90 });
      for (let i = 1; i < 5; i++) { const b = base.cloneNode(true); b.className = "copia"; b.style.fontSize = "1em"; el.append(b); const s = lugar === "topo" ? 1 : -1; anima(b, [{ transform: "none", opacity: 0 }, { transform: `translateY(${s * i * .62}em) scale(${1 + i * .07})`, opacity: .75 - i * .14, offset: .4 }, { transform: `translateY(${s * i * .5}em)`, opacity: .6 - i * .12 }], { duration: 900, delay: i * 45, easing: "cubic-bezier(.1,.9,.2,1)" }); }
      v.saida = [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scaleY(2.4)" }];
    }
    vivos.push(v);
  }
  return {
    mostrar,
    passo(dt, batida) { vivos = vivos.filter(v => { v.t += dt; if (v.t > v.fim) { sair(v); return false; } return true; }); caixa.style.transform = calmo ? "" : `scale(${1 + batida * .045})`; },
    limpar() { caixa.replaceChildren(); vivos = []; }
  };
})();
