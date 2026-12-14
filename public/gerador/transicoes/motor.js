/* TÉRA · Key visual — o motor
   O key visual em movimento, editável: uma sequência de estados (cada um, uma
   imagem da Matéria numa base escura ou clara) ligados por transições, com a
   logo oficial e a informação por cima. É o mesmo KV do livro (p. 26,
   scripts/key-visual/kv.html no tera-identidade), aberto em parâmetros:

     estado      a imagem, a base (escuro: luz sobre o preto; claro: tinta sobre
                 o cal), a frase, quanto tempo fica, quanto a câmera avança,
                 o enquadramento e o véu
     transição   de um estado ao seguinte: a Nuvem (a imagem vira pontos e se
                 refaz na outra, da Transição A do acervo), a Luz (uma faixa
                 de luz passa e deixa a outra imagem atrás dela) ou Fundir;
                 quando a base muda, a frente da transição troca também a cor
                 da logo e do texto, no mesmo lugar
     logo        a oficial, inteira, no grid; entra e sai pelo Aparecimento
                 (as letras se abrem no próprio lugar, na ordem da leitura)
     informação  a frase de cada estado entra palavra por palavra; a linha do
                 pé (o lugar e o endereço) entra com a logo

   Com o laço ligado, o último estado volta ao primeiro pela transição dele e o
   vídeo começa no meio dessa transição: recomeça sem corte.

     const m = KVMotor.criar(1920, 1080);
     await m.preparar(projeto);
     m.quadro(projeto, 3.2);        // desenha o instante 3,2 s em m.canvas
     m.linha(projeto)               // {segs, dur, eventos}

   A logo não é redesenhada: cada letra do Aparecimento é um recorte do
   arquivo oficial (comum/marca/oficial). */
(function (raiz) {
  "use strict";

  const CAL = "#F7F7F5", PRETO = "#0A0A0A", GA = "Gantari", WX = "Wix Madefor Text";
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mis = (a, b, t) => a + (b - a) * t;
  const sai = t => 1 - Math.pow(1 - lim(t), 3), suave = t => { t = lim(t); return t * t * (3 - 2 * t); };
  // a nuvem anda devagar nas pontas e depressa no meio (a mesma curva do KV)
  const ritmo = s => { s = lim(s); return s + .55 * Math.sin(2 * Math.PI * s) / (2 * Math.PI); };
  const novo = (w, h) => { const k = document.createElement("canvas"); k.width = Math.max(1, Math.round(w)); k.height = Math.max(1, Math.round(h)); return k; };

  const med = novo(1, 1).getContext("2d"), caps = {};
  const capDe = (fam, peso) => caps[fam + peso] ??= (med.font = `${peso} 1000px "${fam}"`, med.measureText("H").actualBoundingBoxAscent / 1000);
  function fonte(c, cap, fam = WX, peso = 400) { c.font = `${peso} ${cap / capDe(fam, peso)}px "${fam}"`; }
  function escreve(c, s, x, base, cap, { fam = WX, peso = 400, cor = CAL, alinha = "left" } = {}) {
    fonte(c, cap, fam, peso); c.fillStyle = cor; c.textAlign = alinha; c.textBaseline = "alphabetic"; c.fillText(s, x, base); }

  /* ---------------------------------------------------------------- o projeto */
  const TIPOS = { nuvem: "Nuvem", luz: "Luz", fundir: "Fundir" };
  const TRANSICAO = () => ({ tipo: "nuvem", dur: 2.6, forca: 100, giro: 1, dir: 1, densidade: 3 });
  let _id = 0; const novoId = () => "e" + Date.now().toString(36) + (_id++);
  function padrao() {
    const a = { id: novoId(), nome: "Subsolo", imagem: "bases/materia-2.webp", base: "escuro", dur: 6.4, frase: "Da matéria à luz.", zoom: 4, enquadra: 50, veu: 75 };
    // 07/12: os dois no escuro — no KV a transição não troca entre o preto e o branco
    const b = { id: novoId(), nome: "Matéria 4", imagem: "bases/materia-4.jpg", base: "escuro", dur: 6.4, frase: "Da luz à matéria.", zoom: 4, enquadra: 50, veu: 75 };
    return {
      versao: 1, laco: true,
      estados: [a, b],
      transicoes: { [a.id]: TRANSICAO(), [b.id]: Object.assign(TRANSICAO(), { giro: -1, dir: -1 }) },
      logo: { versao: "auto", campos: 0, linha: null },
      texto: { esq: "Sala Téra", dir: "Casa Bradesco · Rua Itapeva, 538" },
      imagens: {},
    };
  }
  const transicaoDe = (P, i) => P.transicoes[P.estados[i].id] || (P.transicoes[P.estados[i].id] = TRANSICAO());

  /* a linha do tempo: os estados e as transições em sequência; com o laço, a
     volta do último ao primeiro fica partida ao meio, metade no começo e metade no fim */
  function linha(P) {
    const E = P.estados, n = E.length, segs = []; let t = 0;
    if (!n) return { segs, dur: 0, ev: {} };
    const laco = !!P.laco;
    if (laco) { const d = transicaoDe(P, n - 1).dur; segs.push({ tipo: "trans", de: n - 1, para: 0, t0: 0, t1: d / 2, p0: .5, p1: 1, meia: true }); t = d / 2; }
    for (let i = 0; i < n; i++) {
      segs.push({ tipo: "estado", i, t0: t, t1: t + E[i].dur }); t += E[i].dur;
      if (i < n - 1) { const d = transicaoDe(P, i).dur; segs.push({ tipo: "trans", de: i, para: i + 1, t0: t, t1: t + d, p0: 0, p1: 1 }); t += d; }
    }
    if (laco) { const d = transicaoDe(P, n - 1).dur; segs.push({ tipo: "trans", de: n - 1, para: 0, t0: t, t1: t + d / 2, p0: 0, p1: .5, meia: true }); t += d / 2; }
    // o que entra e o que sai: a logo um pouco antes de a primeira imagem se fechar; a linha do pé depois dela;
    // no fim (com o laço), a informação sai, depois a logo se fecha, e a imagem vira nuvem
    const ests = segs.filter(s => s.tipo === "estado"), pri = ests[0], ult = ests[ests.length - 1];
    const ev = { logoEntra: laco ? pri.t0 - .3 : pri.t0 + .3, pe: (laco ? pri.t0 - .3 : pri.t0 + .3) + 1.3,
                 peSai: laco ? ult.t1 - 2.0 : Infinity, logoSai: laco ? ult.t1 - 1.45 : Infinity };
    ests.forEach((s, k) => { s.fraseEntra = s.t0 + (k === 0 ? 1.3 + (laco ? -.3 : .3) : .5); s.fraseSai = (k === ests.length - 1) ? (laco ? s.t1 - 2.0 : Infinity) : s.t1 - 1.0; });
    return { segs, dur: t, ev };
  }

  /* ---------------------------------------------------------------- o que se carrega */
  const LOGOS = {
    horizontal: { src: "/gerador/comum/marca/oficial/tera-bradesco_logo_horizontal_branco.svg", w: 1920, h: 386 },
    vertical: { src: "/gerador/comum/marca/oficial/tera-bradesco_logo_vertical_branco.svg", w: 1080, h: 666 },
  };
  const IMGS = new Map();
  function carregar(src) {
    if (!IMGS.has(src)) IMGS.set(src, new Promise((ok, erro) => { const i = new Image(); i.decoding = "async";
      // não espera o decode(): com a aba em segundo plano o navegador pode adiá-lo sem prazo
      i.onload = () => { if (!src.startsWith("blob:")) i.decode().catch(() => {}); ok(i); }; i.onerror = () => erro(new Error("Não abriu a imagem " + src.slice(0, 60))); i.src = src; }));
    return IMGS.get(src);
  }
  /* 07/12: a imagem de um estado pode ser uma cena do gerador de cenas: "seq:<id>", com os quadros em P.seqs[id]
     ({ urls, fps }); um quadro só quando a cena está parada. O quadro de cada instante é o do tempo do vídeo, em laço */
  const srcDe = (P, im) => !im ? im : im.startsWith("up:") ? P.imagens[im.slice(3)] : im.startsWith("seq:") ? P.seqs?.[im.slice(4)]?.urls[0] : im;
  const seqDe = (P, im) => im && im.startsWith("seq:") ? P.seqs?.[im.slice(4)] : null;
  const indiceDe = (S, T) => S.urls.length < 2 ? 0 : ((Math.floor(T * S.fps) % S.urls.length) + S.urls.length) % S.urls.length;
  let fontesProntas = null;
  const fontes = () => fontesProntas ??= Promise.all([`400 40px "${GA}"`, `400 40px "${WX}"`].map(x => document.fonts.load(x, "Aç"))).then(() => { for (const k in caps) delete caps[k]; });

  /* ================================================================= o motor */
  // ss: a superamostragem dos pontos (2 na exportação; 1 deixa a prévia tocar solta)
  function criar(W, H, { ss = 2 } = {}) {
    const f = Math.min(W, H) / 9, m = f / 2, u = f / 6, X = i => m + i * f, Y = j => m + j * f;
    const nx = Math.round((W - 2 * m) / f), ny = (H - 2 * m) / f, VERT = H / W > 1.5;
    const cv = novo(W, H), ctx = cv.getContext("2d");
    const P_ = { pronto: new Map() };       // as imagens já abertas, por src
    for (const x of [ctx]) { x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; }

    /* --------------------------------------------------------- o fundo de um estado */
    function fundo(c, P, e, z = 1, T = 0) {
      const S = seqDe(P, e.imagem), i = P_.pronto.get(S ? S.urls[indiceDe(S, T)] : srcDe(P, e.imagem)), claro = e.base === "claro";
      c.fillStyle = claro ? CAL : PRETO; c.fillRect(0, 0, W, H);
      if (i) { const k = Math.max(W / i.naturalWidth, H / i.naturalHeight) * z, w = i.naturalWidth * k, h = i.naturalHeight * k, an = lim(e.enquadra / 100);
        const cx = lim(W / 2 - (an * w - w / 2), W - w / 2, w / 2);   // o centro da imagem, para o ponto escolhido cair no meio
        c.drawImage(i, cx - w / 2, (H - h) / 2, w, h); }
      const v0 = .39 * H, cor = claro ? "247,247,245" : "10,10,10", a = lim(e.veu / 100);
      const v = c.createLinearGradient(0, v0, 0, H); v.addColorStop(0, `rgba(${cor},0)`); v.addColorStop(1, `rgba(${cor},${a})`); c.fillStyle = v; c.fillRect(0, v0, W, H - v0);
    }
    const zDe = (e, s) => 1 + (e.zoom / 100) * lim(s);

    /* --------------------------------------------------------- a nuvem de pontos (WebGL2) */
    const SS = ss, gcv = novo(W * SS, H * SS);
    const gl = gcv.getContext("webgl2", { premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true, alpha: true });
    if (!gl) throw new Error("Este navegador não tem WebGL2: a Nuvem precisa dele.");
    /* 07/12 (o pedido do cliente): a Nuvem não passa mais por um cartão girando (a imagem inteira, retangular, virada
       no espaço). Cada ponto da cena A tem o seu destino na cena B: os pontos são pareados pela luz (o claro de A vai
       para o claro de B, o escuro para o escuro; na mesma faixa de luz, da esquerda para a direita) e cada um faz o
       seu caminho, em arco, saindo do relevo de A e chegando no relevo de B. O movimento é calculado entre as cenas */
    const VS = `#version 300 es
in vec2 aPos; in vec2 aDest; in vec3 aRnd; in vec4 aCA; in vec4 aCB;
uniform float uP, uAmp, uFoc, uPasso, uGanho, uCorte, uSS, uForca; uniform vec2 uRes, uC;
out vec3 vCor; out float vAsp; out float vA;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return vn(p) * .55 + vn(p * 2.03 + 7.) * .3 + vn(p * 4.1 + 13.) * .15; }
void main(){
  if (aRnd.y > uCorte) { gl_Position = vec4(3., 3., 3., 1.); gl_PointSize = 0.; return; }
  // cada ponto sai no seu tempo: em manchas (o ruído) e um pouco ao acaso
  float w = fbm(aPos * .0016 + 3.), atraso = .3 * (.65 * w + .35 * aRnd.y);
  float e = smoothstep(0., 1., (uP - atraso) / .7), arco = sin(3.14159265 * e);
  vec4 col = mix(aCA, aCB, e); float lum = dot(col.rgb, vec3(.2126, .7152, .0722));
  vec2 pos = mix(aPos, aDest, e); float dist = length(aDest - aPos);
  // o relevo da cena (o de A, depois o de B) e o arco do caminho, maior quanto mais longe o ponto vai
  float z0 = uAmp * ((col.a - .35) * 1100. + aRnd.x * 60.) + arco * uForca * (.22 * dist + 140.) * (.3 + .7 * abs(aRnd.x));   // o arco vem para a frente: a nuvem abre, não encolhe num retângulo
  vec2 q = pos * .0021; float n1 = fbm(q + vec2(0., uP * 1.6)), n2 = fbm(q + vec2(5.2, 1.3 - uP * 1.6));
  vec2 d = vec2(n1 - .5, n2 - .5) * 320. * arco * uForca * (.45 + .55 * aRnd.y);
  vec2 rel = pos - uC + d; float k = uFoc / max(uFoc - z0, 1.);
  vec2 s = uC + rel * k;
  float base = uPasso * k * mix(3.0, 1.15, uAmp) + abs(z0) / 260. * uAmp * 2.2;
  vAsp = 1. + 3.5 * arco * aRnd.y * (.4 + .6 * smoothstep(.15, .7, lum));
  gl_PointSize = clamp(base * vAsp * uSS, 1., 160.);
  vA = uGanho * clamp(uPasso * uPasso / (.187 * base * base * vAsp), .02, 1.);
  vCor = col.rgb;
  gl_Position = vec4(s.x / uRes.x * 2. - 1., 1. - s.y / uRes.y * 2., 0., 1.);
}`;
    const FS = `#version 300 es
precision highp float; uniform float uTinta; in vec3 vCor; in float vAsp; in float vA; out vec4 o;
void main(){ vec2 p = gl_PointCoord * 2. - 1.; float d = p.x * p.x * vAsp * vAsp + p.y * p.y; if (d > 1.) discard;
  float g = exp(-2.5 * d) * mix(.3, 1., gl_PointCoord.y);
  o = vec4(mix(vCor, 1. - vCor, uTinta) * vA * g, 1.); }`;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    const U = {}; const un = n => U[n] ??= gl.getUniformLocation(prog, n);
    gl.bindVertexArray(gl.createVertexArray());
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.viewport(0, 0, W * SS, H * SS);
    const bufs = {};
    function atributo(nome, dados, n, tipo = gl.FLOAT, norm = false) { const b = bufs[nome] ??= gl.createBuffer(), l = gl.getAttribLocation(prog, nome);
      gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, dados, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, tipo, norm, 0, 0); }
    // a grade de pontos muda com a densidade (o passo, em px): refeita só quando ele muda
    let PASSO = 0, NX = 0, NY = 0, NP = 0, POS = null, carA = null, par = null;
    function grade(passo) {
      if (passo === PASSO) return; PASSO = passo; NX = Math.ceil(W / PASSO); NY = Math.ceil(H / PASSO); NP = NX * NY;
      const pos = new Float32Array(NP * 2), rnd = new Float32Array(NP * 3); let z = 7; const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const n = j * NX + i;
        pos[2 * n] = i * PASSO + PASSO / 2 + (r() - .5) * PASSO * .8; pos[2 * n + 1] = j * PASSO + PASSO / 2 + (r() - .5) * PASSO * .8;
        rnd[3 * n] = r() * 2 - 1; rnd[3 * n + 1] = r(); rnd[3 * n + 2] = r() * 2 - 1; }
      atributo("aPos", pos, 2); atributo("aRnd", rnd, 3); atributo("aDest", pos.slice(), 2); POS = pos;
      atributo("aCA", new Uint8Array(NP * 4), 4, gl.UNSIGNED_BYTE, true); atributo("aCB", new Uint8Array(NP * 4), 4, gl.UNSIGNED_BYTE, true);
      carA = par = null; AMOSTRAS.clear();
    }

    /* a amostra de um estado num instante: o quadro inteiro (para as pontas e para a Luz e o Fundir)
       e, para a Nuvem, a cor e o relevo de cada ponto. No claro o relevo se inverte: o fio escuro vem para a frente */
    const cena = novo(W, H), cc = cena.getContext("2d", { willReadFrequently: true });
    cc.imageSmoothingQuality = "high";
    const AMOSTRAS = new Map();
    function amostra(P, e, z, comPontos, T = 0) {
      const S = seqDe(P, e.imagem), qi = S ? indiceDe(S, T) : 0;
      const ch = JSON.stringify([srcDe(P, e.imagem)?.slice(-80), qi, e.base, e.enquadra, e.veu, +z.toFixed(4), comPontos ? PASSO : 0]);
      if (AMOSTRAS.has(ch)) return AMOSTRAS.get(ch);
      fundo(cc, P, e, z, T); const img = novo(W, H); img.getContext("2d").drawImage(cena, 0, 0);
      const r = { ch, claro: e.base === "claro", img, a: null };
      if (comPontos) {
        const d = cc.getImageData(0, 0, W, H).data, a = new Uint8Array(NP * 4), pq = novo(NX, NY), pc = pq.getContext("2d", { willReadFrequently: true });
        pc.filter = "blur(7px) grayscale(1)"; pc.drawImage(cena, 0, 0, NX, NY); pc.filter = "none"; const zz = pc.getImageData(0, 0, NX, NY).data;
        for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = Math.min(W - 1, i * PASSO + 1), y = Math.min(H - 1, j * PASSO + 1), o = 4 * (y * W + x), n = j * NX + i, q = 4 * n;
          a[q] = d[o]; a[q + 1] = d[o + 1]; a[q + 2] = d[o + 2]; a[q + 3] = r.claro ? 255 - zz[4 * n] : zz[4 * n]; }
        r.a = a;
      }
      AMOSTRAS.set(ch, r); if (AMOSTRAS.size > 10) AMOSTRAS.delete(AMOSTRAS.keys().next().value);
      return r;
    }

    /* a frente: por onde a outra base entra. Não é reta: um ruído liso (manchas, alongadas na vertical
       como os fios da Matéria) adianta ou atrasa cada ponto. Devolve a máscara (a parte que já é a chegada)
       e a faixa da borda (para a Luz) */
    const MW = VERT ? 135 : 240, MH = Math.round(MW * H / W), mcv = novo(MW, MH), mc = mcv.getContext("2d"), MASC = mc.createImageData(MW, MH);
    const bcv = novo(MW, MH), bc = bcv.getContext("2d"), FAIXA = bc.createImageData(MW, MH);
    const RUIDO = (() => { let z = 11; const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
      const camada = (px, py) => { const gx = Math.ceil(MW / px) + 2, gy = Math.ceil(MH / py) + 2, v = Array.from({ length: gx * gy }, r), sm = t => t * t * (3 - 2 * t);
        return (i, j) => { const a = i / px, b = j / py, x = Math.floor(a), y = Math.floor(b), uu = sm(a - x), w = sm(b - y), q = (xx, yy) => v[yy * gx + xx];
          return mis(mis(q(x, y), q(x + 1, y), uu), mis(q(x, y + 1), q(x + 1, y + 1), uu), w); }; };
      const s = MW / 240, A = camada(60 * s, 90 * s), B = camada(18 * s, 40 * s), C = camada(6 * s, 16 * s), o = new Float32Array(MW * MH);
      for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) o[j * MW + i] = .55 * A(i, j) + .3 * B(i, j) + .15 * C(i, j); return o; })();
    function frente(p, dir, larg, irreg = 760) {
      const fx = mis(-irreg - larg, W + irreg + larg, p), d = MASC.data, b = FAIXA.data;
      for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { let x = (i + .5) * W / MW; if (dir < 0) x = W - x;
        const v = suave((fx + (RUIDO[j * MW + i] - .5) * irreg - x) / larg + .5), k = 4 * (j * MW + i);
        d[k + 3] = 255 * v; b[k + 3] = 255 * lim(4 * v * (1 - v)); }
      mc.putImageData(MASC, 0, 0); bc.putImageData(FAIXA, 0, 0);
      return { masc: mcv, faixa: bcv };
    }
    const tcv = novo(W, H), tc = tcv.getContext("2d");
    const plena = (k, v) => { const c = k.getContext("2d"); c.clearRect(0, 0, k.width, k.height); c.fillStyle = `rgba(0,0,0,${v})`; c.fillRect(0, 0, k.width, k.height); return k; };
    const ucv = novo(4, 4);   // a máscara uniforme (o Fundir e a Luz de mesma base não precisam de frente)
    // põe em x a camada k recortada pela máscara (dentro) ou pelo resto (fora)
    function recortada(x, k, masc, dentro) { x.globalCompositeOperation = dentro ? "destination-in" : "destination-out"; x.drawImage(masc, 0, 0, W, H); x.globalCompositeOperation = "source-over"; }

    function pontos(tinta) { gl.uniform1f(un("uTinta"), tinta); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, NP); }
    /* o par de cada ponto: A e B em ordem de luz (32 faixas) e, na mesma faixa, por coluna; o ponto de A na posição k
       da ordem vai para o ponto de B na mesma posição. Refeito quando A ou B mudam (a cena em movimento muda a cada quadro) */
    function parear(A, B) {
      const ch = A.ch + "|" + B.ch; if (ch === par) return; par = ch;
      const C = 2 ** 21, ka = new Float64Array(NP), kb = new Float64Array(NP), lu = (a, n) => (.2126 * a[4 * n] + .7152 * a[4 * n + 1] + .0722 * a[4 * n + 2]) >> 3;
      for (let n = 0; n < NP; n++) { const cm = (n % NX) * NY + ((n / NX) | 0); ka[n] = lu(A.a, n) * C + cm; kb[n] = lu(B.a, n) * C + cm; }
      ka.sort(); kb.sort();
      const dest = new Float32Array(NP * 2), cb = new Uint8Array(NP * 4), daCm = cm => (cm % NY) * NX + Math.floor(cm / NY);
      for (let k = 0; k < NP; k++) { const na = daCm(ka[k] % C), nb = daCm(kb[k] % C);
        dest[2 * na] = POS[2 * nb]; dest[2 * na + 1] = POS[2 * nb + 1]; cb[4 * na] = B.a[4 * nb]; cb[4 * na + 1] = B.a[4 * nb + 1]; cb[4 * na + 2] = B.a[4 * nb + 2]; cb[4 * na + 3] = B.a[4 * nb + 3]; }
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.aDest); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dest);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs.aCB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, cb);
    }
    function nuvem(c, A, B, p, o) {
      p = lim(p); const forca = lim(o.forca / 100, .2, 1.4), amp = Math.min(1.25, forca * (.5 - .5 * Math.cos(2 * Math.PI * p))), fd = .14 * (1 - Math.min(1, amp) * .6);
      if (carA !== A.ch) { gl.bindBuffer(gl.ARRAY_BUFFER, bufs.aCA); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A.a); carA = A.ch; }
      parear(A, B);
      gl.uniform1f(un("uP"), p); gl.uniform1f(un("uAmp"), amp); gl.uniform1f(un("uForca"), forca); gl.uniform1f(un("uFoc"), 2200 * Math.max(W, H) / 1920);
      gl.uniform1f(un("uPasso"), PASSO); gl.uniform1f(un("uSS"), SS); gl.uniform1f(un("uGanho"), .92 + .38 * amp); gl.uniform1f(un("uCorte"), 1 - .25 * Math.min(1, amp));
      gl.uniform2f(un("uRes"), W, H); gl.uniform2f(un("uC"), W / 2, H * .48);
      const troca = suave((p - .38) / .26);
      const camada = (x, tinta) => { pontos(tinta ? 1 : 0); x.globalCompositeOperation = "source-over";
        if (!tinta) { x.fillStyle = PRETO; x.fillRect(0, 0, W, H); x.globalAlpha = fd * (1 - troca); x.drawImage(A.img, 0, 0); x.globalAlpha = fd * troca; x.drawImage(B.img, 0, 0); x.globalAlpha = 1;
          x.globalCompositeOperation = "lighter"; x.drawImage(gcv, 0, 0, W, H); x.globalCompositeOperation = "source-over"; return; }
        // no claro o ponto é tinta: soma o que tira do cal
        x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "difference"; x.drawImage(gcv, 0, 0, W, H);
        x.globalCompositeOperation = "multiply"; x.fillStyle = CAL; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "source-over";
        x.globalAlpha = fd * (1 - troca); x.drawImage(A.img, 0, 0); x.globalAlpha = fd * troca; x.drawImage(B.img, 0, 0); x.globalAlpha = 1; };
      camada(c, A.claro);
      let masc = null;
      if (A.claro !== B.claro) { const fr = frente(suave((p - .22) / .56), o.dir, 340); masc = fr.masc; camada(tc, B.claro); recortada(tc, tcv, masc, true); c.drawImage(tcv, 0, 0); }
      // nas pontas, a imagem inteira: a nuvem nasce dela e volta a ela
      const ia = 1 - suave(p / .16), ib = suave((p - .84) / .16);
      if (ia > 0) { c.globalAlpha = ia; c.drawImage(A.img, 0, 0); } if (ib > 0) { c.globalAlpha = ib; c.drawImage(B.img, 0, 0); } c.globalAlpha = 1;
      return masc || plena(ucv, A.claro === B.claro ? 0 : troca);
    }

    /* a Luz pela profundidade (a entrega, 07/12): a luz atravessa a matéria e lê o relevo dela.
       A profundidade de cada imagem é a sua própria luz, borrada (o fio claro está na frente, o preto
       no fundo; no claro, o contrário). A frente chega antes no que está perto e depois no que está
       fundo, e a faixa de luz rasante acende o relevo: brilha onde a superfície se vira para ela */
    const LW = Math.max(64, Math.round(W / 4)), LH = Math.max(36, Math.round(H / 4));
    const lcv = novo(LW, LH), lc = lcv.getContext("2d", { willReadFrequently: true });
    const lmcv = novo(LW, LH), lmc = lmcv.getContext("2d"), LMI = lmc.createImageData(LW, LH);
    const lfcv = novo(LW, LH), lfc = lfcv.getContext("2d"), LFI = lfc.createImageData(LW, LH);
    function profDe(r) {
      if (r.prof) return r.prof;
      lc.clearRect(0, 0, LW, LH); lc.filter = "blur(2px) grayscale(1)"; lc.drawImage(r.img, 0, 0, LW, LH); lc.filter = "none";
      const d = lc.getImageData(0, 0, LW, LH).data, o = new Float32Array(LW * LH);
      for (let k = 0; k < o.length; k++) { const l = d[4 * k] / 255; o[k] = r.claro ? 1 - l : l; }
      return (r.prof = o);
    }
    const PROF = .34, LARG = .07, IRREG = .10, FAIXA_L = .15;
    function frenteProf(p, dir, DA, DB, forca) {
      const alcance = LARG + PROF + IRREG + FAIXA_L, fx = mis(-alcance, 1 + alcance, p), m = LMI.data, g = LFI.data;
      // a luz vem de onde a frente vem: rasante, um pouco do alto
      let lx = -.78 * dir, ly = -.32, lz = .53; const ln = Math.hypot(lx, ly, lz); lx /= ln; ly /= ln; lz /= ln;
      const ganho = lim(forca / 100, 0, 1.4);
      for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) {
        const k = j * LW + i; let xn = (i + .5) / LW; if (dir < 0) xn = 1 - xn;
        const ru = RUIDO[Math.min(MH - 1, Math.floor(j * MH / LH)) * MW + Math.min(MW - 1, Math.floor(i * MW / LW))] - .5;
        const da = DA[k], db = DB[k];
        // a frente sobre a profundidade de quem está ali: perto (1) chega antes
        const ef = xn - PROF * Math.max(da, db) + ru * IRREG, u = (fx - ef) / LARG, v = suave(u + .5);
        // o relevo do que a luz toca: a profundidade que já é a chegada, mais a que ainda é a partida
        const D = mis(da, db, v), il = Math.max(0, i - 1), ir = Math.min(LW - 1, i + 1), jt = Math.max(0, j - 1), jb = Math.min(LH - 1, j + 1);
        const Dx = mis(DA[j * LW + ir] - DA[j * LW + il], DB[j * LW + ir] - DB[j * LW + il], v) * 7, Dy = mis(DA[jb * LW + i] - DA[jt * LW + i], DB[jb * LW + i] - DB[jt * LW + i], v) * 7;
        const nn = Math.hypot(Dx, Dy, 1), luzS = Math.max(0, (-Dx * lx - Dy * ly + lz) / nn);
        const b = (fx - ef) / FAIXA_L, banda = Math.exp(-b * b * 2.2);
        const brilho = ganho * banda * (.25 + 2.4 * Math.pow(luzS, 1.4)) * (.3 + .7 * D);
        m[4 * k + 3] = 255 * v; g[4 * k + 3] = 255 * lim(brilho);
      }
      lmc.putImageData(LMI, 0, 0); lfc.putImageData(LFI, 0, 0);
      return { masc: lmcv, faixa: lfcv };
    }
    function luz(c, A, B, p, o) {
      const q = suave(p), fr = frenteProf(q, o.dir, profDe(A), profDe(B), o.forca);
      c.drawImage(A.img, 0, 0);
      tc.globalCompositeOperation = "source-over"; tc.clearRect(0, 0, W, H); tc.drawImage(B.img, 0, 0); recortada(tc, tcv, fr.masc, true); c.drawImage(tcv, 0, 0);
      // a luz no relevo: as duas imagens somadas onde a faixa acende (clareia o que já é claro) e a luz branca por cima
      const viva = Math.sin(Math.PI * lim(p));
      if (viva > 0) {
        tc.clearRect(0, 0, W, H); tc.globalAlpha = 1; tc.drawImage(A.img, 0, 0); tc.globalAlpha = q; tc.drawImage(B.img, 0, 0); tc.globalAlpha = 1; recortada(tc, tcv, fr.faixa, true);
        if (!B.claro) { c.globalCompositeOperation = "lighter"; c.globalAlpha = Math.min(1, viva); c.drawImage(tcv, 0, 0); }   // no Cal a luz só clareia (a tela branca abaixo)
        tc.clearRect(0, 0, W, H); tc.fillStyle = CAL; tc.fillRect(0, 0, W, H); recortada(tc, tcv, fr.faixa, true);
        c.globalCompositeOperation = "screen"; c.globalAlpha = Math.min(1, viva * (B.claro ? .4 : .7)); c.drawImage(tcv, 0, 0);
        c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
      return fr.masc;
    }
    function fundir(c, A, B, p) { const q = suave(p); c.drawImage(A.img, 0, 0); c.globalAlpha = q; c.drawImage(B.img, 0, 0); c.globalAlpha = 1; return plena(ucv, q); }

    /* --------------------------------------------------------- a logo e o Aparecimento */
    const LOGO_CACHE = new Map();
    function lugarLogo(P) {
      const versao = P.logo.versao === "auto" ? (VERT ? "vertical" : "horizontal") : P.logo.versao, L = LOGOS[versao];
      const campos = P.logo.campos > 0 ? P.logo.campos : versao === "vertical" ? 6 : (W / H > 1.5 ? 10 : 7);
      const w = campos * f, h = w * L.h / L.w;
      const auto = versao === "vertical" ? (ny - 2) - h / f : Math.round(ny * 5 / 8 * 2) / 2;   // a vertical assentada 2 campos acima do pé
      const linha = P.logo.linha == null ? auto : P.logo.linha;
      return { versao, campos, linha, auto, x: X(0), y: Y(linha), w, h };
    }
    // a logo no tamanho do quadro, em branco e em preto, e as caixas das letras (recortadas do próprio arquivo)
    function logoPronta(P) {
      const g = lugarLogo(P), ch = [g.versao, g.x, g.y, g.w].join();
      if (LOGO_CACHE.has(ch)) return LOGO_CACHE.get(ch);
      const im = P_.pronto.get(LOGOS[g.versao].src); if (!im) return null;
      const branca = novo(g.w, g.h), bx = branca.getContext("2d"); bx.drawImage(im, 0, 0, branca.width, branca.height);
      const preta = novo(g.w, g.h), px = preta.getContext("2d"); px.drawImage(branca, 0, 0); px.globalCompositeOperation = "source-in"; px.fillStyle = PRETO; px.fillRect(0, 0, preta.width, preta.height);
      const d = bx.getImageData(0, 0, branca.width, branca.height).data, kw = branca.width, kh = branca.height, tinta = (x, y) => d[4 * (y * kw + x) + 3] > 24;
      // as faixas (linhas com tinta); uma faixa fina (o acento) junta-se à de baixo
      let faixas = [], y0 = -1;
      for (let y = 0; y <= kh; y++) { let tem = false; if (y < kh) for (let x = 0; x < kw && !tem; x++) tem = tinta(x, y); if (tem && y0 < 0) y0 = y; if (!tem && y0 >= 0) { faixas.push([y0, y]); y0 = -1; } }
      const alta = Math.max(...faixas.map(([a, b]) => b - a)), fx = [];
      faixas.forEach(fa => { const ult = fx[fx.length - 1]; if (ult && ult.fina) { ult.f[1] = fa[1]; ult.fina = (fa[1] - fa[0]) < .3 * alta; } else fx.push({ f: [...fa], fina: (fa[1] - fa[0]) < .3 * alta }); });
      const glifos = [];
      fx.map(o => o.f).forEach(([a, b]) => { let x0 = -1; for (let x = 0; x <= kw; x++) { let tem = false; if (x < kw) for (let y = a; y < b && !tem; y++) tem = tinta(x, y);
        if (tem && x0 < 0) x0 = x; if (!tem && x0 >= 0) { let t = b, f2 = a; for (let y = a; y < b; y++) for (let xx = x0; xx < x; xx++) if (tinta(xx, y)) { t = Math.min(t, y); f2 = Math.max(f2, y + 1); }
          glifos.push({ x: g.x + x0 - 2, w: x - x0 + 4, y: g.y + t - 2, h: f2 - t + 4 }); x0 = -1; } } });
      const r = { g, branca, preta, glifos, passo: .95 / Math.max(1, glifos.length - 1) };
      LOGO_CACHE.set(ch, r); if (LOGO_CACHE.size > 6) LOGO_CACHE.delete(LOGO_CACHE.keys().next().value);
      return r;
    }
    function logo(c, L, im, t, saindo) {
      const inteira = () => c.drawImage(im, L.g.x, L.g.y, L.g.w, L.g.h);
      const letra = (G, e, a) => { if (e <= 0) return; const cy = G.y + G.h / 2, hh = G.h / 2 * e; c.save(); c.beginPath(); c.rect(G.x, cy - hh, G.w, 2 * hh); c.clip(); c.globalAlpha = a; inteira(); c.restore(); };
      if (!saindo) { if (t <= 0) return; if (t > 4) return inteira(); L.glifos.forEach((G, i) => letra(G, sai((t - i * L.passo) / .5), .5 + .5 * suave((t - i * L.passo) / 1.4))); return; }
      if (t <= 0) return inteira(); const p = .8 * L.passo; L.glifos.forEach((G, i) => letra(G, 1 - Math.pow(lim((t - i * p) / .4), 2), 1));
    }

    /* --------------------------------------------------------- a informação */
    const cap = () => .75 * u;
    // a linha do pé: o lugar à esquerda e o endereço à direita, na última linha do grid; entram e saem com a logo
    function pe(c, P, T, ev, cor) {
      const L = [[P.texto.esq, X(0), Y(ny), "left"], [P.texto.dir, X(nx), Y(ny), "right"]].filter(l => l[0]);
      L.forEach(([s, x, base, al], li) => { const k = cap();
        if (T < ev.peSai) palavras(c, s, x, base, al, T - ev.pe - li * .16, cor);
        else { const e = 1 - Math.pow(lim((T - ev.peSai - li * .08) / .5), 2.2); if (e <= 0) return;
          c.save(); c.beginPath(); c.rect(0, base - 1.4 * k, W, 2 * k); c.clip(); c.globalAlpha = e; escreve(c, s, x, base - (1 - e) * 1.2 * u, k, { cor, alinha: al }); c.restore(); } });
    }
    // uma linha que entra palavra por palavra, subindo dentro da sua faixa
    function palavras(c, s, x, base, al, t, cor) {
      if (t <= 0 || !s) return; const k = cap(); fonte(c, k); const larg = c.measureText(s).width; let px = al === "right" ? x - larg : x;
      c.save(); c.beginPath(); c.rect(0, base - 1.4 * k, W, 2 * k); c.clip();
      s.split(" ").forEach((w, wi) => { const e = sai((t - wi * .055) / .75); if (e > 0) { c.globalAlpha = e; escreve(c, w, px, base + (1 - e) * 1.3 * u, k, { cor }); } fonte(c, k); px += c.measureText(w + " ").width; });
      c.restore();
    }
    function frase(c, e, s, T) {
      const cor = e.base === "claro" ? PRETO : CAL, k = cap(), x = X(nx), base = Y(0) + k;
      if (T < s.fraseSai) return palavras(c, e.frase, x, base, "right", T - s.fraseEntra, cor);
      const q = 1 - Math.pow(lim((T - s.fraseSai) / .5), 2.2); if (q <= 0) return;
      c.save(); c.beginPath(); c.rect(0, base - 1.4 * k, W, 2 * k); c.clip(); c.globalAlpha = q; escreve(c, e.frase, x, base - (1 - q) * 1.2 * u, k, { cor, alinha: "right" }); c.restore();
    }
    // o que não muda de estado (a logo e a linha do pé), numa cor
    function fixo(c, P, T, ev, claro) {
      const L = logoPronta(P);
      if (L) { if (T < ev.logoSai) logo(c, L, claro ? L.preta : L.branca, T - ev.logoEntra, false); else logo(c, L, claro ? L.preta : L.branca, T - ev.logoSai, true); }
      pe(c, P, T, ev, claro ? PRETO : CAL);
    }
    const ocv = novo(W, H), oc = ocv.getContext("2d");

    /* --------------------------------------------------------- as guias (só na prévia) */
    function guias(c) {
      c.save(); c.strokeStyle = "rgba(165,78,31,.85)"; c.lineWidth = Math.max(1, W / 1920); c.beginPath();
      for (let i = 0; i <= nx; i++) { c.moveTo(X(i) + .5, Y(0)); c.lineTo(X(i) + .5, Y(ny)); }
      for (let j = 0; j <= Math.floor(ny + 1e-6); j++) { c.moveTo(X(0), Y(j) + .5); c.lineTo(X(nx), Y(j) + .5); }
      c.stroke(); c.restore();
    }

    /* ========================================================= um quadro */
    function quadro(P, T, { comGuias = false } = {}) {
      const c = ctx, { segs, dur, ev } = linha(P);
      if (!segs.length) { c.fillStyle = PRETO; c.fillRect(0, 0, W, H); return cv; }
      T = P.laco && dur > 0 ? ((T % dur) + dur) % dur : lim(T, 0, Math.max(0, dur - 1e-6));
      const s = segs.find(x => T < x.t1) || segs[segs.length - 1], E = P.estados;
      let masc = null, claroA = false, claroB = false;
      if (s.tipo === "estado") { const e = E[s.i]; fundo(c, P, e, zDe(e, (T - s.t0) / Math.max(.001, s.t1 - s.t0)), T); claroA = claroB = e.base === "claro"; }
      else {
        const eA = E[s.de], eB = E[s.para], o = transicaoDe(P, s.de), p = mis(s.p0, s.p1, (T - s.t0) / Math.max(.001, s.t1 - s.t0));
        if (o.tipo === "nuvem") grade(Math.round(lim(o.densidade, 2, 6)));
        const nv = o.tipo === "nuvem", A = amostra(P, eA, zDe(eA, 1), nv, T), B = amostra(P, eB, zDe(eB, 0), nv, T);
        masc = o.tipo === "nuvem" ? nuvem(c, A, B, ritmo(p), o) : o.tipo === "luz" ? luz(c, A, B, p, o) : fundir(c, A, B, p);
        claroA = A.claro; claroB = B.claro;
      }
      // o gerador de transições (a entrega, 07/12): só as imagens e a transição, sem frase, logo ou pé
      if (comGuias) guias(c);
      return cv;
    }

    async function preparar(P) {
      const srcs = [...new Set(P.estados.flatMap(e => seqDe(P, e.imagem)?.urls ?? [srcDe(P, e.imagem)]).filter(Boolean))];
      await fontes();
      const r = await Promise.allSettled(srcs.map(s => carregar(s).then(i => P_.pronto.set(s, i))));
      const falhas = r.filter(x => x.status === "rejected").map(x => x.reason.message);
      return falhas;
    }
    function soltar() { gl.getExtension("WEBGL_lose_context")?.loseContext(); }
    const limpar = () => AMOSTRAS.clear();

    return { W, H, f, nx, ny, canvas: cv, quadro, preparar, linha, lugarLogo, soltar, limpar };
  }

  raiz.TransicaoMotor = { criar, padrao, linha, TIPOS, TRANSICAO, novoId, transicaoDe, srcDe, carregar };
})(window);
