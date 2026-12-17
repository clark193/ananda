/* Ela assiste às mensagens sendo digitadas, apagadas e enviadas. */
(() => {
  const T = window.TEXTOS, $ = id => document.getElementById(id);
  const bolhas = $("bolhas"), ras = $("rascunho"), dig = $("digitador");
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const espera = ms => new Promise(r => setTimeout(r, calmo ? Math.min(ms, 60) : ms));
  let visivel = false, acordar = null, comecou = false;
  $("conversa-titulo").textContent = T.conversaTitulo;

  const naTela = () => visivel ? null : new Promise(r => acordar = r);
  async function digitar(txt) {
    for (let i = 1; i <= txt.length; i++) {
      ras.textContent = txt.slice(0, i);
      await espera(26 + Math.random() * 42 + (/[,.?]/.test(txt[i - 1]) ? 190 : 0));
    }
  }
  async function rodar() {
    let k = 0;
    for (const m of T.conversa) {
      await naTela();
      await digitar(m.envia || m.apaga);
      if (m.apaga) {
        await espera(620); dig.classList.add("apagando");
        for (let i = m.apaga.length; i >= 0; i--) { ras.textContent = m.apaga.slice(0, i); await espera(15); }
        dig.classList.remove("apagando"); await espera(380);
      } else {
        await espera(240); ras.textContent = "";
        dig.classList.add("enviou"); setTimeout(() => dig.classList.remove("enviou"), 220);
        const li = document.createElement("li"); li.textContent = m.envia;
        // as bolhas antigas deslizam para cima em vez de pular
        const antes = [...bolhas.children].map(b => [b, b.offsetTop]);
        bolhas.append(li);
        if (!calmo) antes.forEach(([b, y]) => b.animate([{ transform: `translateY(${y - b.offsetTop}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,1.2,.4,1)" }));
        Musica.nota(k++ + 3);
        const c = li.getBoundingClientRect();
        Particulas.onda(...Palco.paraGL(c.left + c.width / 2, c.top));
        await espera(680);
      }
    }
  }
  new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    if (visivel && acordar) { acordar(); acordar = null; }
    if (visivel && !comecou) { comecou = true; rodar(); }
  }, { threshold: .55 }).observe(document.querySelector("#conversa .fixo"));
})();
