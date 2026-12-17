/* Um único enxame de partículas que vira cada forma da história.
   Todas as formas ficam na placa de vídeo; a cena só escolhe de qual para qual misturar. */
window.Particulas = (() => {
  const tela = document.getElementById("particulas");
  const gl = tela.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) { return { medir() {}, montar() {}, desenhar() {}, onda() {}, aliviar() {}, NOMES: [] }; }

  const N = Math.min(innerWidth, innerHeight) < 600 ? 15000 : 26000;
  const R = Math.random, TAU = Math.PI * 2;
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const p = GL.programa(gl, `
    attribute vec3 aA,aB;attribute vec4 aR,aC;
    uniform float uRtA,uRtB,uPonto,uMix,uT,uAsp,uPx,uRA,uRB,uSA,uSB,uAgita,uNitA,uNitB,uVitral,uXA,uXB,uSpA,uSpB,uBipe,uExpl,uRaio;
    uniform vec2 uOA,uOB,uDesl;uniform vec4 uTinta;uniform float uGlitch,uVitA,uMoA,uMoB,uPul;uniform vec4 uTomA,uTomB;uniform vec3 uOnda;
    varying vec4 vC;varying float vR;
    float nucleo(vec3 p){return step(length(p.xz),.078)*step(abs(p.y-.14),.135);}
    vec3 giro(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
    vec3 modo(vec3 p,float o){
      if(o>1.5){float d=fract(p.z-uT*.45),a=uT*.35+d*1.4,c=cos(a),s=sin(a);p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c)/(.16+d*2.1);p.z=(1.-d)*.9;}
      else if(o>.5){float k=floor(p.x*13.+.5);p.y*=.16+uPul*(.75+.45*sin(k*2.3+uT*6.)+.25*sin(k*5.1-uT*9.));}
      return p;}
    void main(){
      float m=clamp(uMix*1.7-aR.x*.7,0.,1.);m=m*m*(3.-2.*m);float rt=mix(uRtA,uRtB,m);
      vec3 a=giro(modo(aA,uMoA)*vec3(uXA,1.,1.),uRA)*uSA;a.xy+=uOA;
      vec3 b=giro(modo(aB,uMoB)*vec3(uXB,1.,1.),uRB)*uSB;b.xy+=uOB;
      vec3 q=mix(a,b,m);
      // explosao da Spike: cada ponto tem sua direcao e velocidade
      vec3 ex=normalize(aR.xyz-.5+vec3(.001))*(aR.w<.6?1.:.25+aR.w*1.1)*uRaio;ex.xy+=uOA;ex.z*=.5;
      q=mix(q,ex,uExpl);
      float meio=m*(1.-m)*4.;
      float an=aR.y*6.283+uT*.6;
      q+=uAgita*meio*vec3(sin(an+q.y*4.),cos(an*1.3+q.x*4.),sin(an*.7))*(.12+.34*aR.z);
      q.xy+=uAgita*.006*(1.-rt)*vec2(sin(uT*1.3+aR.y*40.),cos(uT*1.1+aR.x*40.));
      float fx=floor(q.y*13.+floor(uT*24.)*3.7);q.x+=uGlitch*(fract(sin(fx*78.2)*437.5)-.5)*step(.55,fract(sin(fx*12.9)*758.5))*.5;
      q.xy+=uDesl;
      vec2 o=q.xy-uOnda.xy;float r=length(o)+.0001;
      float w=exp(-pow((r-uOnda.z*1.7)*6.,2.))*exp(-uOnda.z*1.6);
      q.xy+=o/r*w*.17;
      float z=1./(1.-q.z*.38);
      gl_Position=vec4(q.x*z/uAsp,q.y*z,0.,1.);
      gl_PointSize=uPx*(.75+aR.z*aR.z*2.4)*z*(1.+w*1.6+uExpl*.9);
      vec3 c=mix(vec3(.96,.92,.86),vec3(.68,.75,.88),step(.6,aR.w));
      c=mix(c,vec3(.88,.13,.18),step(.93,aR.w));
      vec4 tom=mix(uTomA,uTomB,m);c=mix(c,tom.rgb*(.5+.7*aR.y),tom.a*step(aR.x,.86));
      float nuc=mix(nucleo(aA)*uSpA,nucleo(aB)*uSpB,m);
      c=mix(c,mix(vec3(.75,.08,.12),vec3(1.,.62,.5),uBipe),nuc);
      c=mix(c,mix(vec3(1.,.9,.75),vec3(1.,.28,.2),aR.x),uExpl);
      vec3 pv=uVitA>.5?aA:aB;float pesoV=uVitA>.5?1.-m:uVitral*m;
      // vidro do vitral: a cor vem da posicao dentro da rosacea (z negativo = vidro)
      float rr=length(pv.xy)/.6,gomo=mod(floor((atan(pv.y,pv.x)+.2618)/.5236+12.),2.);
      vec3 vidro=rr>.6?mix(vec3(.16,.34,1.),vec3(.95,.1,.16),gomo):mix(vec3(1.,.6,.16),vec3(.62,.2,.95),gomo);
      vidro=mix(vidro,vec3(1.,.8,.4),step(rr,.17));
      c=mix(c,mix(vec3(.95,.88,.76),vidro,step(pv.z,-.005)),pesoV);
      float cin=.72+.28*sin(uT*(1.+aR.x*3.)+aR.y*50.);
      vR=rt;
      gl_PointSize=mix(gl_PointSize,uPonto*aC.a*z*(1.+w*.8),rt);
      c=mix(c,aC.rgb,rt);cin=mix(cin,step(.01,aC.a)/max(.05,clamp(.88+(z-1.)*3.4,.1,1.)),rt);
      c=mix(c,uTinta.rgb,uTinta.a);
      vC=vec4(c,cin*mix(uNitA,uNitB,m)*clamp(.88+(z-1.)*3.4,.1,1.));
    }`, `
    precision mediump float;varying vec4 vC;varying float vR;
    void main(){vec2 q=abs(gl_PointCoord-.5)*2.;float a=mix(smoothstep(1.,.6,q.x*1.25+q.y),smoothstep(1.,.72,length(q)),vR)*vC.a;gl_FragColor=vec4(vC.rgb*a,a);}`);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const at = n => { const l = gl.getAttribLocation(p, n); gl.enableVertexAttribArray(l); return l; };
  const lA = at("aA"), lB = at("aB"), lR = at("aR"), lC = at("aC");
  const sorte = gl.createBuffer(), sd = new Float32Array(N * 4).map(R);
  gl.bindBuffer(gl.ARRAY_BUFFER, sorte); gl.bufferData(gl.ARRAY_BUFFER, sd, gl.STATIC_DRAW); gl.vertexAttribPointer(lR, 4, gl.FLOAT, false, 0, 0);

  function letras(asp) {
    const emPe = asp < .85, linhas = emPe ? ["An", "an", "da"] : ["Ananda"];
    const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
    c.width = emPe ? 620 : 1300; c.height = emPe ? 900 : 440;
    let f = 400; x.font = `800 ${f}px "Grenze Gotisch", "Old English Text MT", Georgia, serif`;
    const larg = Math.max(...linhas.map(l => x.measureText(l).width));
    f = Math.min(f * (c.width * .96) / larg, emPe ? 345 : 400);
    x.font = `800 ${f}px "Grenze Gotisch", "Old English Text MT", Georgia, serif`; x.textAlign = "center"; x.textBaseline = "alphabetic";
    linhas.forEach((l, i) => x.fillText(l, c.width / 2, emPe ? 272 + i * 288 : 330));
    const px = x.getImageData(0, 0, c.width, c.height).data, ok = [];
    for (let j = 0; j < c.height; j += 2) for (let i = 0; i < c.width; i += 2) if (px[(j * c.width + i) * 4 + 3] > 130) ok.push(i, j);
    const esc = Math.min(2 * asp * .9 / c.width, (emPe ? 1.5 : 1.25) / c.height);
    return () => {
      const k = (R() * ok.length / 2 | 0) * 2;
      return [(ok[k] + R() * 2 - c.width / 2) * esc, (c.height / 2 - ok[k + 1] - R() * 2) * esc + .05, (R() - .5) * .09];
    };
  }
  /* Spike em 3D: corpo sextavado, nucleo aceso, tres garras e a ponta cravada */
  function spike() {
    const hex = (a, r) => { const g = TAU / 6, k = ((a % g) + g) % g - g / 2; return r * Math.cos(g / 2) / Math.cos(k); };
    const anel = (y, r, a) => { const q = hex(a, r); return [Math.cos(a) * q, y, Math.sin(a) * q]; };
    const quina = () => (R() * 6 | 0) / 6 * TAU, k = R();
    const casco = pts => { // pontos no contorno de um perfil, com as quinas marcadas
      const s = R() * (pts.length - 1), i = s | 0, f = R() < .35 ? (R() < .5 ? 0 : 1) : s - i, [y0, r0] = pts[i], [y1, r1] = pts[i + 1];
      return anel(y0 + (y1 - y0) * f, r0 + (r1 - r0) * f, R() < .45 ? quina() + (R() - .5) * .05 : R() * TAU);
    };
    if (k < .3) return casco([[.54, .05], [.5, .12], [.34, .155], [.29, .115]]);
    if (k < .46) { const a = R() * TAU, r = .07 * Math.sqrt(R()); return [Math.cos(a) * r, .01 + R() * .26, Math.sin(a) * r]; }
    if (k < .56) { const a = (R() * 3 | 0) / 3 * TAU; return [Math.cos(a) * .13 + (R() - .5) * .025, R() * .3, Math.sin(a) * .13 + (R() - .5) * .025]; }
    if (k < .74) return casco([[.01, .12], [-.03, .16], [-.12, .14], [-.17, .07]]);
    if (k < .85) return casco([[-.17, .06], [-.36, .04], [-.56, .002]]);
    const g = (R() * 3 | 0) / 3 * TAU + TAU / 6, f = R(), lado = (R() - .5) * .035 * (1.2 - f); // garras
    const r = f < .45 ? .14 + f / .45 * .15 : .29 - (f - .45) / .55 * .07, y = f < .45 ? -.07 - f / .45 * .1 : -.17 - (f - .45) / .55 * .3;
    return [Math.cos(g) * r - Math.sin(g) * lado, y + (R() - .5) * .035 * (1.2 - f), Math.sin(g) * r + Math.cos(g) * lado];
  }
  /* desenha num canvas escondido e devolve um sorteador de pontos dentro do desenho */
  function carimbo(pinta) { // espaco de -1 a 1, y para cima
    const c = document.createElement("canvas"); c.width = c.height = 420;
    const x = c.getContext("2d", { willReadFrequently: true }); x.setTransform(210, 0, 0, -210, 210, 210);
    x.fillStyle = x.strokeStyle = "#fff"; x.lineCap = "butt"; pinta(x, f => { x.globalCompositeOperation = "destination-out"; f(); x.globalCompositeOperation = "source-over"; });
    const px = x.getImageData(0, 0, 420, 420).data, ok = [];
    for (let j = 0; j < 420; j += 2) for (let i = 0; i < 420; i += 2) if (px[(j * 420 + i) * 4 + 3] > 130) ok.push((i - 210) / 210, (210 - j) / 210);
    return () => { const k = (R() * ok.length / 2 | 0) * 2; return [ok[k] + R() * .0095, ok[k + 1] + R() * .0095]; };
  }
  /* retrato: decodifica os pontos e guarda a cor de cada particula */
  const RT = window.RETRATO, cores = new Float32Array(N * 4); let postos = null;
  if (RT) {
    const b = Uint8Array.from(atob(RT.dados), c => c.charCodeAt(0)), M = b.length / 6; postos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const k = i % M * 6, e = 2 / RT.linhas / .866; // altura total = 2
      postos.set([(b[k] + (b[k + 1] % 2 ? .5 : 0) - RT.colunas / 2) * e, 1 - b[k + 1] * 2 / RT.linhas, 0], i * 3);
      cores.set([b[k + 2] / 255, b[k + 3] / 255, b[k + 4] / 255, i < M ? b[k + 5] / 255 : 0], i * 4);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, cores, gl.STATIC_DRAW); gl.vertexAttribPointer(lC, 4, gl.FLOAT, false, 0, 0);
  }
  const poli = (x, ...p) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); x.fill(); };

  const caveira = carimbo((x, corta) => { // headshot: caveira no centro da mira
    x.beginPath(); x.ellipse(0, .14, .46, .43, 0, 0, TAU); x.fill();
    poli(x, -.4, .05, .4, .05, .34, -.2, .25, -.27, .22, -.5, .1, -.56, -.1, -.56, -.22, -.5, -.25, -.27, -.34, -.2);
    corta(() => {
      poli(x, -.36, .12, -.08, .02, -.1, -.13, -.23, -.17, -.34, -.08); poli(x, .36, .12, .08, .02, .1, -.13, .23, -.17, .34, -.08);
      poli(x, 0, -.1, .065, -.25, 0, -.22, -.065, -.25);
      x.lineWidth = .022; for (const a of [-.14, -.07, 0, .07, .14]) { x.beginPath(); x.moveTo(a, -.35); x.lineTo(a, -.56); x.stroke(); }
      x.lineWidth = .018; x.beginPath(); x.moveTo(.1, .57); x.lineTo(.16, .42); x.lineTo(.1, .36); x.lineTo(.19, .24); x.stroke();
    });
    x.lineWidth = .035; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(0, 0, .8, i * TAU / 4 + .2, (i + 1) * TAU / 4 - .2); x.stroke(); }
    x.lineWidth = .06; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { x.beginPath(); x.moveTo(a * .68, b * .68); x.lineTo(a * .97, b * .97); x.stroke(); }
  });
  const asaBorboleta = carimbo((x, corta) => {
    for (const l of [1, -1]) {
      x.beginPath(); x.moveTo(0, .05); x.bezierCurveTo(l * .2, .8, l * .95, .95, l * .93, .45); x.bezierCurveTo(l * .9, .1, l * .5, -.05, 0, -.05); x.fill();
      x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(l * .55, -.02, l * .8, -.3, l * .62, -.6); x.bezierCurveTo(l * .5, -.95, l * .36, -.6, l * .3, -.5); x.bezierCurveTo(l * .2, -.35, l * .05, -.3, 0, -.2); x.fill();
    }
    corta(() => {
      x.lineWidth = .022;
      for (const l of [1, -1]) {
        for (const [a, b] of [[.45, .78], [.68, .78], [.86, .6], [.88, .36]]) { x.beginPath(); x.moveTo(l * .06, .04); x.quadraticCurveTo(l * a * .5, b * .7, l * a, b); x.stroke(); }
        for (const [a, b] of [[.66, -.22], [.6, -.55], [.42, -.62]]) { x.beginPath(); x.moveTo(l * .04, -.06); x.lineTo(l * a, b); x.stroke(); }
        x.beginPath(); x.arc(l * .66, .5, .085, 0, TAU); x.arc(l * .46, -.36, .06, 0, TAU); x.fill();
        x.beginPath(); x.moveTo(l * .035, .6); x.lineTo(l * .035, -.5); x.stroke();
      }
    });
    x.beginPath(); x.ellipse(0, -.02, .035, .34, 0, 0, TAU); x.fill();
    x.lineWidth = .016; for (const l of [1, -1]) { x.beginPath(); x.moveTo(0, .3); x.quadraticCurveTo(l * .05, .55, l * .2, .68); x.stroke(); }
  });
  const ARMAS = [
    carimbo((x, corta) => { // rifle
      poli(x, -.95, .12, -.55, .14, -.5, .2, .32, .2, .36, .13, .95, .13, .95, .06, .4, .06, .36, -.03, -.46, -.03, -.62, -.02, -.8, -.2, -.95, -.2);
      poli(x, -.36, -.02, -.2, -.02, -.28, -.36, -.43, -.36); poli(x, -.06, -.02, .13, -.02, .24, -.4, .07, -.46);
      poli(x, -.25, .2, -.2, .3, .02, .3, .07, .2); poli(x, .78, .13, .81, .24, .86, .24, .86, .13);
      corta(() => { x.lineWidth = .022; for (const a of [.12, .19, .26]) { x.beginPath(); x.moveTo(a, .14); x.lineTo(a + .03, .03); x.stroke(); } x.beginPath(); x.moveTo(-.48, .08); x.lineTo(.04, .08); x.stroke(); });
    }),
    carimbo((x, corta) => { // revolver
      poli(x, -.5, .3, .85, .3, .85, .14, .2, .12, .16, -.06, -.2, -.08, -.3, -.6, -.68, -.6, -.56, -.1, -.66, .12);
      corta(() => { x.lineWidth = .025; for (const a of [-.16, -.05, .06]) { x.beginPath(); x.moveTo(a, .2); x.lineTo(a, .02); x.stroke(); } x.beginPath(); x.moveTo(.22, .22); x.lineTo(.8, .22); x.stroke(); });
      x.lineWidth = .04; x.beginPath(); x.arc(-.08, -.14, .13, Math.PI * .95, TAU); x.stroke();
    }),
    carimbo((x, corta) => { // sniper
      poli(x, -.97, .04, -.6, .08, -.5, .1, .15, .1, .2, .06, .97, .055, .97, .015, .2, 0, .1, -.06, -.42, -.06, -.56, -.2, -.66, -.2, -.6, -.04, -.97, -.16);
      poli(x, -.38, .15, -.3, .23, .02, .23, .12, .27, .12, .13, .02, .17, -.3, .17); poli(x, -.18, .1, -.14, .18, -.1, .18, -.1, .1); poli(x, -.14, -.05, .02, -.05, 0, -.22, -.14, -.22);
      corta(() => { x.lineWidth = .02; x.beginPath(); x.moveTo(-.46, .03); x.lineTo(.1, .03); x.stroke(); });
    }),
    carimbo(x => { // faca
      poli(x, .95, .02, .6, .17, -.12, .15, -.12, -.05, .5, -.07); poli(x, -.12, .22, -.18, .22, -.18, -.14, -.12, -.14); poli(x, -.2, .12, -.75, .09, -.85, .02, -.75, -.06, -.2, -.03);
    })
  ];

  const anelar = (x, a, b, r, e) => { x.lineWidth = e; x.beginPath(); x.arc(a, b, r, 0, TAU); x.stroke(); };
  const lua = carimbo((x, corta) => { // castelo na frente da lua
    x.beginPath(); x.arc(.1, .3, .58, 0, TAU); x.fill(); corta(() => { x.beginPath(); x.arc(.34, .42, .5, 0, TAU); x.fill(); });
    const torre = (a, l, h, t) => { poli(x, a - l, -.95, a - l, h, a + l, h, a + l, -.95); poli(x, a - l * 1.35, h, a, h + t, a + l * 1.35, h); };
    torre(-.62, .1, -.3, .32); torre(-.28, .13, -.05, .42); torre(.12, .09, -.28, .3); torre(.45, .14, -.12, .4); torre(.78, .08, -.42, .26);
    poli(x, -.9, -.95, -.9, -.6, .95, -.6, .95, -.95);
    corta(() => { for (const [a, b] of [[-.62, -.45], [-.28, -.24], [.12, -.44], [.45, -.32], [-.28, -.46], [.45, -.54]]) { x.beginPath(); x.ellipse(a, b, .028, .065, 0, 0, TAU); x.fill(); }
      x.beginPath(); x.ellipse(.1, -.86, .09, .17, 0, 0, TAU); x.fill(); x.lineWidth = .014; x.beginPath(); x.moveTo(-.9, -.6); x.lineTo(.95, -.6); x.stroke(); });
  });
  const morcegao = carimbo((x, corta) => {
    for (const l of [1, -1]) { x.beginPath(); x.moveTo(0, .12); x.quadraticCurveTo(l * .25, .16, l * .4, .42); x.quadraticCurveTo(l * .8, .4, l * .98, -.1); x.quadraticCurveTo(l * .8, .05, l * .68, -.2); x.quadraticCurveTo(l * .52, .0, l * .38, -.3); x.quadraticCurveTo(l * .22, -.08, 0, -.5); x.fill(); }
    x.beginPath(); x.ellipse(0, 0, .12, .3, 0, 0, TAU); x.fill(); poli(x, -.13, .2, -.12, .5, -.02, .3, .02, .3, .12, .5, .13, .2);
    corta(() => { x.lineWidth = .016; for (const l of [1, -1]) { for (const [a, b] of [[.68, -.2], [.38, -.3], [.96, -.08]]) { x.beginPath(); x.moveTo(l * .4, .41); x.lineTo(l * a, b); x.stroke(); } x.beginPath(); x.arc(l * .05, .2, .024, 0, TAU); x.fill(); } });
  });
  const olho = carimbo((x, corta) => { // olho com delineado de gatinho
    x.lineWidth = .05; x.beginPath(); x.moveTo(-.85, -.08); x.quadraticCurveTo(-.1, .75, .72, .06); x.quadraticCurveTo(0, -.52, -.85, -.08); x.stroke();
    poli(x, .3, .33, .98, .52, .68, .04, .5, .16); x.beginPath(); x.moveTo(-.85, -.05); x.quadraticCurveTo(-.1, .92, .74, .08); x.quadraticCurveTo(-.1, .72, -.85, -.05); x.fill();
    x.beginPath(); x.arc(-.04, .06, .27, 0, TAU); x.fill(); corta(() => { anelar(x, -.04, .06, .2, .018); x.beginPath(); x.arc(-.04, .06, .1, 0, TAU); x.fill(); x.lineWidth = .01; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; x.beginPath(); x.moveTo(-.04 + Math.cos(a) * .12, .06 + Math.sin(a) * .12); x.lineTo(-.04 + Math.cos(a) * .19, .06 + Math.sin(a) * .19); x.stroke(); } });
    x.beginPath(); x.arc(.02, .13, .04, 0, TAU); x.fill();
    x.lineWidth = .022; for (let i = 0; i < 6; i++) { const u = -.62 + i * .2, y = .24 + .27 * Math.sin((i + 1) / 7 * Math.PI); x.beginPath(); x.moveTo(u, y); x.quadraticCurveTo(u - .02, y + .16, u - .1 + i * .035, y + .25); x.stroke(); }
    x.lineWidth = .05; x.beginPath(); x.moveTo(-.8, .66); x.quadraticCurveTo(0, 1.12, .9, .76); x.stroke();
  });
  const adaga = carimbo((x, corta) => {
    poli(x, 0, -.98, .17, -.5, .14, .2, -.14, .2, -.17, -.5); x.beginPath(); x.moveTo(-.46, .32); x.quadraticCurveTo(-.2, .16, 0, .22); x.quadraticCurveTo(.2, .16, .46, .32); x.quadraticCurveTo(.2, .34, 0, .3); x.quadraticCurveTo(-.2, .34, -.46, .32); x.fill();
    poli(x, -.055, .3, .055, .3, .07, .74, -.07, .74); x.beginPath(); x.arc(0, .84, .12, 0, TAU); x.fill();
    corta(() => { x.lineWidth = .045; x.beginPath(); x.moveTo(0, .16); x.lineTo(0, -.72); x.stroke(); x.lineWidth = .03; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(-.08, .36 + i * .065); x.lineTo(.08, .4 + i * .065); x.stroke(); } x.beginPath(); x.arc(0, .84, .045, 0, TAU); x.fill(); });
  });
  const leque = carimbo((x, corta) => { // as cinco laminas abertas
    for (let i = 0; i < 5; i++) {
      x.save(); x.rotate((2 - i) * .42); x.translate(0, .1);
      poli(x, 0, .85, .085, .52, .035, .4, -.035, .4, -.085, .52); poli(x, -.022, .4, .022, .4, .022, .14, -.022, .14); anelar(x, 0, .09, .042, .02);
      corta(() => { x.lineWidth = .012; x.beginPath(); x.moveTo(0, .8); x.lineTo(0, .45); x.stroke(); }); x.restore();
    }
  });
  const trevo = carimbo((x, corta) => {
    for (let i = 0; i < 4; i++) {
      x.save(); x.translate(0, .18); x.rotate(i * TAU / 4 + TAU / 8); x.beginPath(); x.moveTo(0, .03); x.bezierCurveTo(-.5, .28, -.4, .78, -.14, .72); x.quadraticCurveTo(-.02, .7, 0, .58); x.quadraticCurveTo(.02, .7, .14, .72); x.bezierCurveTo(.4, .78, .5, .28, 0, .03); x.fill();
      corta(() => { x.lineWidth = .018; x.beginPath(); x.moveTo(0, .08); x.lineTo(0, .5); for (const l of [1, -1]) { x.moveTo(0, .2); x.lineTo(l * .16, .42); } x.stroke(); }); x.restore();
    }
    x.lineWidth = .05; x.beginPath(); x.moveTo(0, .14); x.quadraticCurveTo(.02, -.5, .26, -.9); x.stroke();
  });
  const coroa = () => { // coroa gotica em 3D
    const a = R() * TAU, g = TAU / 8, f = Math.abs(((a / g) % 1) - .5) * 2, k = R(), p = v => [Math.cos(a) * v[0], v[1], Math.sin(a) * v[0]]; // f: 0 na ponta
    if (k < .22) return p([.62, -.42 + R() * .03]); if (k < .4) return p([.62, -.2 + R() * .03]);
    if (k < .5) { const c = (R() * 8 | 0) / 8 * TAU, t = R() * TAU; return [Math.cos(c + Math.cos(t) * .09) * .63, -.3 + Math.sin(t) * .05, Math.sin(c + Math.cos(t) * .09) * .63]; }
    const alto = .2 + .62 * (1 - f) ** 1.5, y = k < .82 ? alto : R() * alto; if (k > .94) { const c = ((R() * 8 | 0) + .5) / 8 * TAU, t = R() * TAU, r = .04; return [Math.cos(c + Math.cos(t) * r) * .74, .68 + Math.sin(t) * r * 1.3, Math.sin(c + Math.cos(t) * r) * .74]; }
    return p([.62 + y * .13, -.2 + y]);
  };
  const rosa = () => { // rosa em 3D, petalas em espiral
    const k = R(); if (k < .1) { const v = R(); return [Math.sin(v * 3) * .05, -.15 - v * .85, (R() - .5) * .025]; }
    if (k < .17) { const l = R() < .5 ? 1 : -1, v = R(), w = Math.sin(v * Math.PI) * .09 * (R() * 2 - 1); return [l * v * .36, -.62 + l * .1 + v * .16 + w, w * .6]; }
    const n = R() ** .7 * 15 | 0, rn = .07 + n * .031, v = R() < .35 ? 1 - R() * .05 : R(), u = (R() - .5) * (1.9 - n * .035), a = n * 2.4 + u;
    const r = rn * (.3 + .7 * v ** .55) + (v > .85 ? (v - .85) * .35 : 0), y = -.14 + v * (.62 - n * .021) - Math.abs(u) ** 2 * .05 * v;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  };
  const galaxia = () => { const r = R() ** .7, b = (R() * 3 | 0) / 3 * TAU + r * 5 + (R() - .5) * .8 * (1.1 - r), e = (R() - .5) * .2 * (1 - r) ** 2; return r < .12 ? [(R() - .5) * .25, (R() - .5) * .25, (R() - .5) * .25] : [Math.cos(b) * r * 1.15, Math.sin(b) * r * .42 + e, Math.sin(b) * r]; };
  const cristal = () => { // cristal com lascas em orbita
    const solta = R() < .22, q = R() * 9 | 0, e = solta ? .1 + q % 3 * .035 : 1, v = [[0, .85, 0], [0, -.85, 0]]; for (let i = 0; i < 6; i++) v.push([Math.cos(i / 6 * TAU) * .36, i % 2 ? .24 : .12, Math.sin(i / 6 * TAU) * .36]);
    const i = R() * 6 | 0, A = v[R() < .5 ? 0 : 1], B = v[2 + i], C = v[2 + (i + 1) % 6]; let a = R(), b = R(); if (R() < .6) { if (R() < .6) b = 0; else a = 0; } if (a + b > 1) { a = 1 - a; b = 1 - b; }
    const p = [0, 1, 2].map(j => (A[j] + (B[j] - A[j]) * a + (C[j] - A[j]) * b) * e), o = q / 9 * TAU; return solta ? [p[0] + Math.cos(o) * .68, p[1] + Math.sin(q * 4.1) * .6, p[2] + Math.sin(o) * .68] : p;
  };
  const orbe = () => { const a = R() * TAU, k = R(), f = k < .4 ? Math.acos(1 - (R() * 9 + .5 | 0) / 4.5) : R() * Math.PI, b = k < .4 ? a : k < .8 ? (R() * 14 | 0) / 14 * TAU : a, r = .68; if (k > .86) return [Math.cos(a) * 1.02, Math.sin(a) * .16, Math.sin(a) * 1.0]; return [Math.sin(f) * Math.cos(b) * r, Math.cos(f) * r, Math.sin(f) * Math.sin(b) * r]; };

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

  let usa = N, copias = true, cheio = 1.34, bufs = [], asp = 1, onda = { x: 0, y: 0, t: 9 };
  function montar(a) {
    asp = a;
    const nome = letras(a);
    const formas = [
      spike,
      nome,
      () => { const [x, y] = caveira(), r = Math.hypot(x / .5, (y - .05) / .62); return [x * .88, y * .88, r < 1 ? .3 * Math.sqrt(1 - r * r) - .06 : 0]; },
      () => [(R() * 2 - 1) * a * 1.1, (R() * 2 - 1) * 1.1, R() * 1.2 - 1],
      () => { // vento da Jett: fios de um redemoinho
        const fio = R() * 9 | 0, y = R() * 2.4 - 1.2, r = (.2 + (y + 1.2) * .24) * (.75 + fio % 3 * .16) * Math.min(1.15, .55 + a * .5), an = fio / 9 * TAU + y * 3.1;
        return [Math.cos(an) * r + (R() - .5) * .16 * R(), y, Math.sin(an) * r];
      },
      () => { const [x, y] = asaBorboleta(); return [x * .82, y * .82, Math.abs(x) * .28 - .08]; },
      () => { // Hush: o arsenal inteiro flutuando
        if (a < .85) { // em pe: arma x, y, tamanho, giro nas areas livres
          const k = R() * 4 | 0, py = [.74, .42, -.42, -.74][k], px = k % 2 ? .05 : -.05, m = a * .78, g = [.16, -.1, .12, -.14][k], [x, y] = ARMAS[[0, 1, 2, 0][k]]();
          return [px + (x * Math.cos(g) - y * Math.sin(g)) * m, py + (x * Math.sin(g) + y * Math.cos(g)) * m, (R() - .5) * .03];
        }
        const n = 8, q = R() * n | 0, an = (q + .5) / n * TAU, [x, y] = ARMAS[q % 4](), m = a < 1 ? .25 : .3;
        const g = Math.sin(q * 7.3) * .7, fl = q % 2 ? -1 : 1, X = x * m * fl, Y = y * m;
        return [Math.cos(an) * Math.min(1.3, a * .8) + X * Math.cos(g) - Y * Math.sin(g), Math.sin(an) * .8 + X * Math.sin(g) + Y * Math.cos(g), (R() - .5) * .03 + Math.sin(q * 3.1) * .12];
      },
      postos ? i => postos.subarray(i * 3, i * 3 + 3) : () => { const [x, y] = caveira(); return [x * .8, y * .8, 0]; },
      spike,
      rosacea,
      coroa,
      () => [...lua(), (R() - .5) * .06],
      () => { const [x, y] = morcegao(); return [x, y, Math.abs(x) * .3 - .1]; },
      () => { const [x, y] = olho(), r = Math.hypot(x + .04, y - .06); return [x, y, r < .27 ? .12 : 0]; },
      () => { const [x, y] = adaga(); return [x, y, (R() - .5) * .07]; },
      () => { const g = R() * TAU, f = R() < .5 ? Math.round(g / TAU * 14) / 14 * TAU : g, r = .5; return [Math.cos(f) * r, Math.sin(f) * r, f === g ? (R() * 12 | 0) / 12 : R()]; },
      galaxia, cristal,
      () => { const [x, y] = leque(); return [x, y, (R() - .5) * .04]; },
      () => { const [x, y] = trevo(); return [x, y, Math.hypot(x, y - .18) * .25 - .1]; },
      () => { const n = Math.max(6, Math.round(a * 1.02 * 13)), k = (R() * (2 * n + 1) | 0) - n; return [(k + (R() - .5) * .62) / 13, (R() * 2 - 1) * .95, (R() - .5) * .06]; },
      orbe, rosa
    ];
    bufs.forEach(b => gl.deleteBuffer(b));
    bufs = formas.map(f => {
      const d = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) d.set(f(i), i * 3);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      return b;
    });
  }
  // onde cada forma fica e como se mexe
  function pose(i, e) {
    const { t, pulso, aperto, queda } = e, emPe = asp < 1, bal = calmo ? 0 : 1;
    const o = { g: 0, s: 1, x: 0, y: 0, n: .95, k: 1, sp: 0, rt: 0, v: 0 };
    if (i === 0) { o.sp = 1; o.g = t * .7 * bal + queda * 9; o.y = queda * 2.6 - (emPe ? .02 : .04); o.s = Math.min(.74, asp * 1.3) * (1 + pulso * .05 + .16 * e.entrada); }
    if (i === 1) { o.g = Math.sin(t * .9) * .2 * bal; o.s = 1 + pulso * .06; }
    if (i === 2) { o.g = Math.sin(t * .9) * .35 * bal; o.s = Math.min(.74, asp * 1.08) * (1 + pulso * .1); o.y = .2; }
    if (i === 3) o.n = .42;
    if (i === 4) { o.g = t * 2.6 * bal; o.n = .55; }
    if (i === 5) { o.k = calmo ? 1 : .35 + .65 * Math.abs(Math.cos(t * 2.618)); o.y = .02; o.s = Math.min(.86, asp * 1.2) * (1 + pulso * .05); o.n = .8; }
    if (i === 6) { o.g = Math.sin(t * .6) * .3 * bal; o.y = Math.sin(t * 1.1) * .045 * bal; o.n = .85; }
    if (i === 7) { o.rt = postos ? 1 : 0; o.g = Math.sin(t * .7) * .16 * bal; o.s = Math.min(.8, asp * 1.16) * (1 + pulso * .035); o.y = emPe ? .2 : .13; }
    if (i === 8) { o.sp = 1; o.g = t * .9 * bal + aperto * 11; o.y = .1; o.s = Math.min(.9, asp * 1.8) * (1 - aperto * .9); }
    if (i === 9) { o.v = 1; o.g = Math.sin(t * .8) * .5 * bal; o.y = .18; o.s = Math.min(1.12, asp * 1.5) * (1 + pulso * .08); }
    const s = SIMPLES[i]; if (s) { o.s = Math.min(s.s, asp * s.a) * (1 + pulso * (s.p || .07)); o.y = s.y === undefined ? .16 : s.y; o.g = s.gira ? t * s.gira * bal : Math.sin(t * .8) * .38 * bal; o.tom = s.tom; o.mo = s.mo || 0; if (o.mo) o.g = 0; if (s.bate) o.k = calmo ? 1 : .5 + .5 * Math.abs(Math.cos(t * 5.236)); o.n = s.n || .95; }
    return o;
  }
  const ZERO = [0, 0, 0, 0], SIMPLES = {
    10: { s: .95, a: .98, gira: .7, tom: [1, .72, .3, .75] }, 11: { s: .85, a: 1.02, tom: [.72, .8, 1, .65] }, 12: { s: 1.15, a: 1, tom: [.75, .12, .2, .5], bate: 1, p: .12 },
    13: { s: 1.05, a: .98, tom: [.95, .55, .85, .4] }, 14: { s: .86, a: 1.75, y: .18, gira: .7, tom: [.86, .9, 1, .6] }, 15: { s: 1, a: 9, y: 0, mo: 2, tom: [1, .2, .45, .45], n: .9 },
    16: { s: 1.15, a: 1.35, y: .05, gira: .35, tom: [.7, .5, 1, .6] }, 17: { s: .78, a: 1.2, gira: .9, tom: [.3, 1, .82, .7], p: .12 }, 18: { s: 1, a: 1.3, y: -.02, tom: [.75, .93, 1, .7] },
    19: { s: .88, a: 1.2, tom: [1, .5, .85, .55] }, 20: { s: 1, a: 9, y: 0, mo: 1, tom: [1, .25, .6, .6], p: 0 }, 21: { s: .95, a: .92, gira: .5, tom: [.65, .6, 1, .6] }, 22: { s: 1.02, a: 1.6, y: .12, gira: .5, tom: [.95, .08, .17, .88] }
  };

  return {
    NOMES: ["spike", "nome", "caveira", "poeira", "vento", "borboleta", "armas", "retrato", "bomba", "rosacea", "coroa", "lua", "morcego", "olho", "adaga", "tunel", "galaxia", "cristal", "leque", "trevo", "grave", "orbe", "rosa"],
    medir(w, h, dpr) { tela.width = w * dpr; tela.height = h * dpr; gl.viewport(0, 0, tela.width, tela.height); gl.uniform1f(p.u("uPx"), (Math.min(w, h) < 600 ? 2.1 : 2.6) * dpr); },
    montar,
    aliviar(fracao, comCopias) { usa = Math.min(N, Math.max(N * fracao | 0, RT ? atob(RT.dados).length / 6 : 0)); copias = comCopias; cheio = fracao > .5 ? 1.34 : 2; }, // o retrato nunca perde pontos
    onda(x, y) { onda = { x, y, t: 0 }; },
    desenhar(e) { // e: tempo, forma de origem e destino, mistura e efeitos do instante
      if (!bufs.length) return;
      const a = pose(e.de, e), b = pose(e.para, e); onda.t += e.dt;
      const u = (n, ...v) => gl["uniform" + v.length + "f"](p.u(n), ...v);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[e.de]); gl.vertexAttribPointer(lA, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[e.para]); gl.vertexAttribPointer(lB, 3, gl.FLOAT, false, 0, 0);
      u("uMix", e.k); u("uT", e.t % 1000); u("uAsp", asp); u("uAgita", calmo ? .15 : 1); u("uExpl", e.expl); u("uRaio", e.raio); u("uBipe", e.bipe); u("uGlitch", e.glitch * .55);
      u("uRtA", a.rt); u("uRtB", b.rt); u("uPonto", RT ? (b.rt ? b : a).s / RT.linhas / .866 * tela.height * cheio : 1);
      u("uMoA", a.mo || 0); u("uMoB", b.mo || 0); u("uPul", e.pulso); u("uTomA", ...(a.tom || ZERO)); u("uTomB", ...(b.tom || ZERO));
      u("uXA", a.k); u("uXB", b.k); u("uSpA", a.sp); u("uSpB", b.sp); u("uVitA", a.v && !b.v ? 1 : 0); u("uVitral", b.v);
      u("uRA", a.g); u("uRB", b.g); u("uSA", a.s); u("uSB", b.s); u("uOA", a.x, a.y); u("uOB", b.x, b.y); u("uNitA", a.n); u("uNitB", b.n);
      u("uOnda", onda.x, onda.y, calmo ? 9 : onda.t);
      const g = e.glitch; // separacao de cor: duas copias tingidas atras
      if (g > .06 && copias) { u("uTinta", 1, .12, .25, .9); u("uDesl", -g * .06, g * .012); gl.drawArrays(gl.POINTS, 0, usa); u("uTinta", .15, .85, 1, .9); u("uDesl", g * .06, -g * .012); gl.drawArrays(gl.POINTS, 0, usa); }
      u("uTinta", 0, 0, 0, 0); u("uDesl", 0, 0); gl.drawArrays(gl.POINTS, 0, usa);
    }
  };
})();
