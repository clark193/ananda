/* Um único enxame de partículas que vira cada forma da história.
   Todas as formas ficam na placa de vídeo; a cena só escolhe de qual para qual misturar. */
window.Particulas = (() => {
  const tela = document.getElementById("particulas");
  const gl = tela.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) { document.querySelector("#nome h1").classList.remove("so-leitor"); return { medir() {}, montar() {}, desenhar() {}, onda() {}, aliviar() {} }; }

  const N = Math.min(innerWidth, innerHeight) < 600 ? 15000 : 26000;
  const R = Math.random, TAU = Math.PI * 2;
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const p = GL.programa(gl, `
    attribute vec3 aA,aB;attribute vec4 aR;
    uniform float uMix,uT,uAsp,uPx,uRA,uRB,uSA,uSB,uAgita,uNitA,uNitB,uVitral;
    uniform vec2 uPtr,uOA,uOB;uniform vec3 uOnda;
    varying vec4 vC;
    vec3 giro(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
    void main(){
      float m=clamp(uMix*1.7-aR.x*.7,0.,1.);m=m*m*(3.-2.*m);
      vec3 a=giro(aA,uRA)*uSA;a.xy+=uOA;
      vec3 b=giro(aB,uRB)*uSB;b.xy+=uOB;
      vec3 q=mix(a,b,m);
      float meio=m*(1.-m)*4.;
      float an=aR.y*6.283+uT*.6;
      q+=uAgita*meio*vec3(sin(an+q.y*4.),cos(an*1.3+q.x*4.),sin(an*.7))*(.12+.34*aR.z);
      q.xy+=uAgita*.006*vec2(sin(uT*1.3+aR.y*40.),cos(uT*1.1+aR.x*40.));
      vec2 d=q.xy-uPtr;float l=length(d)+.0001;
      q.xy+=d/l*exp(-l*l*55.)*.075;
      vec2 o=q.xy-uOnda.xy;float r=length(o)+.0001;
      float w=exp(-pow((r-uOnda.z*1.7)*6.,2.))*exp(-uOnda.z*1.6);
      q.xy+=o/r*w*.17;
      float z=1./(1.-q.z*.38);
      gl_Position=vec4(q.x*z/uAsp,q.y*z,0.,1.);
      gl_PointSize=uPx*(.55+aR.z*aR.z*2.1)*z*(1.+w*1.6);
      vec3 c=mix(vec3(.96,.92,.86),vec3(.68,.75,.88),step(.6,aR.w));
      c=mix(c,vec3(.88,.13,.18),step(.93,aR.w));
      // vidro do vitral: a cor vem da posicao dentro da rosacea (z negativo = vidro)
      float rr=length(aB.xy)/.6,gomo=mod(floor((atan(aB.y,aB.x)+.2618)/.5236+12.),2.);
      vec3 vidro=rr>.6?mix(vec3(.16,.34,1.),vec3(.95,.1,.16),gomo):mix(vec3(1.,.6,.16),vec3(.62,.2,.95),gomo);
      vidro=mix(vidro,vec3(1.,.8,.4),step(rr,.17));
      c=mix(c,mix(vec3(.95,.88,.76),vidro,step(aB.z,-.005)),uVitral*m);
      float cin=.72+.28*sin(uT*(1.+aR.x*3.)+aR.y*50.);
      vC=vec4(c,cin*mix(uNitA,uNitB,m)*clamp(.88+(z-1.)*3.4,.1,1.));
    }`, `
    precision mediump float;varying vec4 vC;
    void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.35,d)*vC.a;gl_FragColor=vec4(vC.rgb*a,a);}`);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const at = n => { const l = gl.getAttribLocation(p, n); gl.enableVertexAttribArray(l); return l; };
  const lA = at("aA"), lB = at("aB"), lR = at("aR");
  const sorte = gl.createBuffer(), sd = new Float32Array(N * 4).map(R);
  gl.bindBuffer(gl.ARRAY_BUFFER, sorte); gl.bufferData(gl.ARRAY_BUFFER, sd, gl.STATIC_DRAW); gl.vertexAttribPointer(lR, 4, gl.FLOAT, false, 0, 0);

  const esfera = r => { const u = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - u * u); r *= R() < .75 ? 1 : R() ** .4; return [r * s * Math.cos(a), r * u, r * s * Math.sin(a)]; };

  function letras(asp) {
    const emPe = asp < .85, linhas = emPe ? ["An", "an", "da"] : ["Ananda"];
    const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
    c.width = emPe ? 620 : 1300; c.height = emPe ? 900 : 440;
    let f = 400; x.font = `700 ${f}px "Grenze Gotisch", "Old English Text MT", Georgia, serif`;
    const larg = Math.max(...linhas.map(l => x.measureText(l).width));
    f = Math.min(f * (c.width * .96) / larg, emPe ? 345 : 400);
    x.font = `700 ${f}px "Grenze Gotisch", "Old English Text MT", Georgia, serif`; x.textAlign = "center"; x.textBaseline = "alphabetic";
    linhas.forEach((l, i) => x.fillText(l, c.width / 2, emPe ? 272 + i * 288 : 330));
    const px = x.getImageData(0, 0, c.width, c.height).data, ok = [];
    for (let j = 0; j < c.height; j += 2) for (let i = 0; i < c.width; i += 2) if (px[(j * c.width + i) * 4 + 3] > 130) ok.push(i, j);
    const esc = Math.min(2 * asp * .9 / c.width, (emPe ? 1.5 : 1.25) / c.height);
    return () => {
      const k = (R() * ok.length / 2 | 0) * 2;
      return [(ok[k] + R() * 2 - c.width / 2) * esc, (c.height / 2 - ok[k + 1] - R() * 2) * esc + .05, (R() - .5) * .09];
    };
  }
  function lotus() {
    const cam = [[8, .62, .19, 0], [8, .46, .17, .5], [6, .28, .13, .2]];
    const s = R();
    if (s < .1) { const a = R() * TAU, r = .09 * Math.sqrt(R()); return [r * Math.cos(a), r * Math.sin(a), .16]; }
    const [n, tam, larg, off] = cam[s < .52 ? 0 : s < .83 ? 1 : 2];
    const u = R() ** .75, lado = (R() < .5 ? -1 : 1) * R() ** .35;
    const w = Math.sin(Math.PI * u ** .8) * larg * lado * (1 - u * .12), a = ((R() * n | 0) + off) / n * TAU, r = .06 + u * tam;
    return [Math.cos(a) * r - Math.sin(a) * w, Math.sin(a) * r + Math.cos(a) * w, .2 * (1 - u) + u * u * .22 - Math.abs(lado) * .05];
  }
  const CRATERAS = [[-.12, .12, .1], [.1, .17, .07], [.14, -.04, .12], [-.06, -.12, .08], [-.2, -.05, .05], [.03, .02, .045], [.02, -.25, .06]];
  function lua() {
    for (;;) {
      const a = R() * TAU, r = .34 * Math.sqrt(R()), x = r * Math.cos(a), y = r * Math.sin(a);
      const escuro = CRATERAS.some(([cx, cy, cr]) => Math.hypot(x - cx, y - cy) < cr * (.9 + Math.sin(a * 9) * .08));
      if (escuro && R() < .8) continue;
      return [x, y, Math.sqrt(Math.max(0, .1156 - r * r)) * .5];
    }
  }
  // rosácea de catedral: pedra (z positivo) e vidro (z negativo), raio .6, doze gomos
  function rosacea() {
    const E = .6, k = R(), g = (R() * 12 | 0) / 12 * TAU, pol = (r, a, z) => [Math.cos(a) * r * E, Math.sin(a) * r * E, z];
    const fio = () => (R() - .5) * .016, a = R() * TAU;
    const lanceta = (v, l) => { const s = Math.sin(Math.PI * Math.min(1, v * .5 + .5) ) ** .8; return [.2 + v * .38, l * .098 * s * (.35 + v * .9)]; };
    const noGomo = (r, w, z) => [(Math.cos(g) * r - Math.sin(g) * w) * E, (Math.sin(g) * r + Math.cos(g) * w) * E, z];
    if (k < .15) return pol((R() < .6 ? 1 : .94) + fio(), a, .05);
    if (k < .22) return pol(.6 + fio(), a, .05);
    if (k < .26) return pol(.17 + fio(), a, .07);
    if (k < .31) return pol(.17 + R() * .43, g + TAU / 24 + fio() * .5, .05);
    if (k < .44) { const [r, w] = lanceta(R(), R() < .5 ? 1 : -1); return noGomo(r, w + fio() * .6, .05); }
    if (k < .6) return noGomo(.77 + Math.cos(a) * .155 + fio() * .6, Math.sin(a) * .155 + fio() * .6, .05);
    if (k < .68) { const c = (R() * 4 | 0) / 4 * TAU; return noGomo(.77 + Math.cos(c) * .06 + Math.cos(a) * .058, Math.sin(c) * .06 + Math.sin(a) * .058, .04); }
    if (k < .84) { const r = .14 * Math.sqrt(R()); return noGomo(.77 + Math.cos(a) * r, Math.sin(a) * r, -.01); }
    if (k < .97) { const [r, w] = lanceta(R(), (R() * 2 - 1) * .9); return noGomo(r, w, -.01); }
    return pol(.15 * Math.sqrt(R()), a, -.01);
  }

  let parte = 1, bufs = [], asp = 1, onda = { x: 0, y: 0, t: 9 };
  function montar(a) {
    asp = a;
    const nome = letras(a);
    const formas = [
      () => esfera(.36),
      nome,
      lotus,
      () => [(R() * 2 - 1) * a * 1.1, (R() * 2 - 1) * 1.1, R() * 1.2 - 1],
      () => { // vento da Jett: fios de um redemoinho
        const fio = R() * 9 | 0, y = R() * 2.4 - 1.2, r = (.2 + (y + 1.2) * .24) * (.75 + fio % 3 * .16) * Math.min(1.15, .55 + a * .5), an = fio / 9 * TAU + y * 3.1;
        return [Math.cos(an) * r + (R() - .5) * .16 * R(), y, Math.sin(an) * r];
      },
      () => { const x = (R() * 2 - 1) * a * 1.15, k = R(); return [x, -.98 + k * k * .55 + Math.sin(x * 2.6 + k * 3) * .06, k * -.6]; },
      () => { // Hush: ruinas arrancadas do chao
        const q = R() * 15 | 0, sa = n => { const v = Math.sin(q * 91.7 + n * 37.3) * 4371; return v - Math.floor(v); };
        const an = q / 15 * TAU + sa(1) * .3, raio = .05 + sa(2) * .09, e = esfera(raio), m = raio * .62;
        const lado = v => Math.max(-m, Math.min(m, v)), g = sa(3) * 3, X = lado(e[0]), Y = lado(e[1]) * (.7 + sa(4));
        return [Math.cos(an) * Math.min(1.25, a * .86) + X * Math.cos(g) - Y * Math.sin(g), Math.sin(an) * .84 + X * Math.sin(g) + Y * Math.cos(g), lado(e[2]) + sa(5) * .3 - .15];
      },
      lua,
      rosacea
    ];
    bufs.forEach(b => gl.deleteBuffer(b));
    bufs = formas.map(f => {
      const d = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) d.set(f(), i * 3);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      return b;
    });
  }
  // onde cada forma fica e como se mexe
  function pose(i, t, pulso, aperto) {
    const emPe = asp < 1, bal = calmo ? 0 : 1;
    const o = { g: 0, s: 1, x: 0, y: 0, n: .95 };
    if (i === 0) { o.g = t * .35 * bal + aperto * 5; o.s = (Math.min(1, asp * 1.45)) * (1 - aperto * .62 + pulso * .1 + Math.sin(t * 1.4) * .02); }
    if (i === 1) { o.g = Math.sin(t * .5) * .13 * bal; o.s = 1 + pulso * .025; }
    if (i === 2) { o.g = Math.sin(t * .4) * .5 * bal; o.s = (emPe ? Math.min(.72, asp * 1.3) : .98) * (1 + pulso * .06); o.x = emPe ? 0 : asp * .5; o.y = emPe ? .42 : 0; }
    if (i === 3) o.n = .42;
    if (i === 4) { o.g = t * 1.5 * bal; o.n = .42; }
    if (i === 5) o.n = .6;
    if (i === 6) { o.g = Math.sin(t * .3) * .22 * bal; o.y = Math.sin(t * .8) * .035 * bal; o.n = .4; }
    if (i === 7) { o.g = Math.sin(t * .25) * .12 * bal; o.y = .38; o.s = (emPe ? Math.min(1, asp * 1.9) : 1) * (1 + pulso * .03); }
    if (i === 8) { o.g = Math.sin(t * .45) * .42 * bal; o.y = emPe ? .3 : .31; o.s = (emPe ? Math.min(1.05, asp * 1.5) : 1.02) * (1 + pulso * .05); }
    return o;
  }

  return {
    medir(w, h, dpr) { tela.width = w * dpr; tela.height = h * dpr; gl.viewport(0, 0, tela.width, tela.height); gl.uniform1f(p.u("uPx"), (Math.min(w, h) < 600 ? 2.1 : 2.6) * dpr); },
    montar,
    aliviar() { parte = Math.max(.35, parte * .7); },
    onda(x, y) { onda = { x, y, t: 0 }; },
    desenhar(t, dt, s, ptr, pulso, aperto) {
      if (!bufs.length) return;
      const i = Math.min(7, Math.floor(s)), k = Math.min(1, s - i), a = pose(i, t, pulso, aperto), b = pose(i + 1, t, pulso, 0);
      onda.t += dt;
      const u = (n, ...v) => gl["uniform" + v.length + "f"](p.u(n), ...v);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[i]); gl.vertexAttribPointer(lA, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[i + 1]); gl.vertexAttribPointer(lB, 3, gl.FLOAT, false, 0, 0);
      u("uMix", k); u("uVitral", i === 7 ? 1 : 0); u("uT", t % 1000); u("uAsp", asp); u("uAgita", calmo ? .15 : 1);
      u("uRA", a.g); u("uRB", b.g); u("uSA", a.s); u("uSB", b.s); u("uOA", a.x, a.y); u("uOB", b.x, b.y); u("uNitA", a.n); u("uNitB", b.n);
      u("uPtr", ptr.x, ptr.y); u("uOnda", onda.x, onda.y, calmo ? 9 : onda.t);
      gl.drawArrays(gl.POINTS, 0, N * parte | 0);
    }
  };
})();
