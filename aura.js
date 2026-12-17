/* Fundo: campo de cor fluido, inspirado em fotografia de aura. WebGL puro. */
window.GL = {
  programa(gl, vs, fs) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([tipo, src]) => {
      const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.linkProgram(p); gl.useProgram(p);
    const cache = {};
    p.u = n => n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(p, n));
    return p;
  }
};

window.Aura = (() => {
  const tela = document.getElementById("aura");
  const gl = tela.getContext("webgl", { alpha: false, antialias: false });
  // por cena: fundo, meio, quente, halo
  const CORES = [
    ["#08060a", "#2a0710", "#7a0f1c", "#c4473f"],
    ["#0b0508", "#3d0813", "#931420", "#cf4a42"],
    ["#0d0a14", "#2d1330", "#7d1730", "#a997a6"],
    ["#070c12", "#16283a", "#5c1626", "#8ea3b5"],
    ["#060c13", "#15303f", "#4a7e93", "#cfe9f2"],
    ["#0f0716", "#371449", "#9a2f78", "#d99ad2"],
    ["#09090f", "#23213a", "#631f3c", "#a39ebd"],
    ["#09040c", "#230a24", "#5e1440", "#8e3a6c"],
    ["#05070d", "#111a30", "#2b3a5e", "#c3cad6"],
    ["#040306", "#1d0510", "#7a0e1c", "#b5502f"],
    ["#0a0604", "#2e1208", "#7d2a10", "#e0a04a"],
    ["#04060f", "#0d1838", "#2c3f7c", "#a9bdf0"],
    ["#050205", "#1a0410", "#4d0a1e", "#a82a3c"],
    ["#0b0410", "#33103f", "#8c2a74", "#f09ad0"],
    ["#080709", "#241c24", "#6a1522", "#c9b8b0"],
    ["#080212", "#2a0838", "#b01250", "#ff5c80"],
    ["#030208", "#120a2c", "#3a1f72", "#a78cff"],
    ["#02090a", "#06302e", "#118a78", "#8dffe4"],
    ["#050a10", "#123444", "#3f8fb0", "#e4f8ff"],
    ["#0c0610", "#2c1848", "#7a3aa8", "#ffa6e2"],
    ["#0a0210", "#3a0844", "#d01c78", "#ff9a6a"],
    ["#06060f", "#1a1a44", "#4a3f9c", "#c2bcff"],
    ["#080204", "#34040c", "#a80c1e", "#ff6a5a"]
  ].map(l => l.map(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255)));
  if (!gl) return { medir() {}, desenhar() {} };

  const p = GL.programa(gl,
    "attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}",
    `precision highp float;varying vec2 v;
    uniform float uT,uAsp,uPulso,uEsc;uniform vec3 uC0,uC1,uC2,uC3;
    float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
    void main(){
      vec2 p=v*vec2(uAsp,1.);float t=uT*.07;
      vec2 q=vec2(fbm(p*.9+t),fbm(p*.9+vec2(5.2,1.3)-t));
      vec2 r=vec2(fbm(p+2.1*q+vec2(1.7,9.2)+t*1.4),fbm(p+2.1*q+vec2(8.3,2.8)-t*1.1));
      float f=fbm(p*.8+2.3*r);
      vec3 c=mix(uC0,uC1,smoothstep(.22,.62,f));
      c=mix(c,uC2,smoothstep(.48,.78,r.x)*.85);
      float l=length(p*vec2(.9,1.)+(q-.5)*.9);
      float anel=exp(-pow((l-.82-uPulso*.12)*2.6,2.));
      c=mix(c,uC2,anel*.38);
      c=mix(c,uC3,exp(-l*l*3.4)*(.2+uPulso*.3)+anel*r.y*.18);
      c*=1.-.42*smoothstep(.6,1.9,length(v));
      gl_FragColor=vec4(c*uEsc,1.);
    }`);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, "a");
  const loc = gl.getAttribLocation(p, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  return {
    medir(w, h, leve) { // é tudo desfocado: resolução baixa basta e poupa bateria
      const e = leve ? 150 / Math.max(w, h) : Math.min(.5, 420 / Math.max(w, h) + .12);
      tela.width = Math.max(2, w * e | 0); tela.height = Math.max(2, h * e | 0);
      gl.viewport(0, 0, tela.width, tela.height);
    },
    desenhar(t, de, para, k, asp, pulso, escuro) {
      gl.uniform1f(p.u("uT"), t); gl.uniform1f(p.u("uAsp"), asp); gl.uniform1f(p.u("uPulso"), pulso);
      gl.uniform1f(p.u("uEsc"), escuro);
      for (let c = 0; c < 4; c++) gl.uniform3fv(p.u("uC" + c), CORES[de][c].map((v, j) => v + (CORES[para][c][j] - v) * k));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
})();
