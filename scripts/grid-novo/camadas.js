/* As peças em camadas (10/12): para as edições manuais. Grava o que o motor desenha no canvas de cada peça
   e devolve um SVG que abre no Illustrator e no Figma, com:
   · o texto vivo, na Téra Voz (Gantari) e na Téra Texto (Wix Madefor Text), uma linha por objeto;
   · a logo oficial em vetor (os caminhos do arquivo de public/brand/oficial, sem mudar nada);
   · a imagem inteira dentro de uma máscara, para dar para reenquadrar;
   · cada coisa no seu grupo: Fundo, Imagem, Veu, Caixa, Linhas, Logo, Texto e, por cima, a Grade (para esconder).
   Roda sobre pagina.html + aplicacoes.js (camadas.mjs). Não muda nenhuma peça: só troca o peca() por um que grava. */
(() => {
  const ORDEM = ["Fundo", "Imagem", "Veu", "Caixa", "Linhas", "Logo", "Texto"];
  const PS = { "Gantari": { 400: "Gantari-Regular", 500: "Gantari-Medium" }, "Wix Madefor Text": { 400: "WixMadeforText-Regular", 500: "WixMadeforText-Medium", 600: "WixMadeforText-SemiBold" } };
  const LOGOS = {}, tmp = document.createElement("canvas").getContext("2d");
  const r2 = v => Math.round(v * 100) / 100;
  const xe = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  function cor(v) {
    tmp.fillStyle = "#000"; tmp.fillStyle = v; const s = tmp.fillStyle;
    if (s[0] === "#") return { c: s.toUpperCase(), a: 1 };
    const [r, g, b, a = 1] = s.match(/rgba?\(([^)]+)\)/)[1].split(",").map(Number);
    return { c: "#" + [r, g, b].map(x => x.toString(16).padStart(2, "0")).join("").toUpperCase(), a };
  }
  const ehLogo = im => im instanceof HTMLImageElement && /\/brand\/oficial\//.test(im.src);

  /* um contexto que desenha de verdade (para comparar) e anota cada operação */
  function grava(W, H) {
    const k = document.createElement("canvas"); k.width = W; k.height = H; const real = k.getContext("2d");
    const ops = [], defs = [], grads = new WeakMap(); let caminho = [], clips = [], pilha = [], nid = 0;
    const id = p => `${p}${++nid}`;
    const tr = () => { const m = real.getTransform(); return m.isIdentity ? "" : ` transform="matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(r2).join(" ")})"`; };
    const pt = (x, y) => { const m = real.getTransform(); return `${r2(m.a * x + m.c * y + m.e)} ${r2(m.b * x + m.d * y + m.f)}`; };
    const tinta = (estilo, qual = "fill") => {
      const A = real.globalAlpha;
      if (typeof estilo === "string") { const { c, a } = cor(estilo), o = a * A; return { attr: `${qual}="${c}"${o < 1 ? ` ${qual}-opacity="${r2(o)}"` : ""}`, grad: false }; }
      const G = grads.get(estilo), gid = id("v");
      if (!G) return { attr: `${qual}="#000000"`, grad: true };
      const stops = G.stops.map(([o, s]) => { const { c, a } = cor(s); return `<stop offset="${r2(o)}" stop-color="${c}" stop-opacity="${r2(a * A)}"/>`; }).join("");
      defs.push(G.t === "linear"
        ? `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${r2(G.a[0])}" y1="${r2(G.a[1])}" x2="${r2(G.a[2])}" y2="${r2(G.a[3])}">${stops}</linearGradient>`
        : `<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${r2(G.a[3])}" cy="${r2(G.a[4])}" r="${r2(G.a[5])}" fx="${r2(G.a[0])}" fy="${r2(G.a[1])}">${stops}</radialGradient>`);
      return { attr: `${qual}="url(#${gid})"`, grad: true };
    };
    const poe = (tipo, svg, extra = {}) => ops.push({ tipo, svg, clips: [...clips], ...extra });
    const rec = {
      fillRect(x, y, w, h) {
        const f = tinta(real.fillStyle), cheio = x <= 0 && y <= 0 && x + w >= W && y + h >= H && !tr();
        const tipo = f.grad ? "Veu" : cheio && !ops.length ? "Fundo" : Math.min(Math.abs(w), Math.abs(h)) <= 6 ? "Linhas" : "Caixa";
        poe(tipo, `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" ${f.attr}${tr()}/>`); real.fillRect(x, y, w, h);
      },
      fillText(s, x, y, mx) {
        const f = real.font, m = f.match(/([\d.]+)px\s+(.+)$/), tam = +m[1], fam = m[2].split(",")[0].replace(/["']/g, "").trim();
        const pm = f.slice(0, m.index).match(/\b(\d00)\b|bold/), peso = pm ? (pm[1] ? +pm[1] : 700) : 400;
        const ps = PS[fam]?.[peso], familia = ps ? `${ps}, ${fam}` : fam;
        const anc = { right: "end", end: "end", center: "middle" }[real.textAlign], ls = parseFloat(real.letterSpacing) || 0;
        const bl = { top: "text-before-edge", hanging: "hanging", middle: "central", bottom: "text-after-edge", ideographic: "ideographic" }[real.textBaseline];
        const t = tinta(real.fillStyle);
        poe("Texto", `<text x="${r2(x)}" y="${r2(y)}" font-family="${familia}" font-weight="${peso}" font-size="${r2(tam)}" ${t.attr}${ls ? ` letter-spacing="${r2(ls)}"` : ""}${anc ? ` text-anchor="${anc}"` : ""}${bl ? ` dominant-baseline="${bl}"` : ""} xml:space="preserve"${tr()}>${xe(s)}</text>`);
        mx === undefined ? real.fillText(s, x, y) : real.fillText(s, x, y, mx);
      },
      drawImage(im, ...a) {
        const NW = im.naturalWidth || im.width, NH = im.naturalHeight || im.height;
        let sx = 0, sy = 0, sw = NW, sh = NH, dx, dy, dw, dh;
        if (a.length === 2) { [dx, dy] = a; dw = NW; dh = NH; } else if (a.length === 4) [dx, dy, dw, dh] = a; else [sx, sy, sw, sh, dx, dy, dw, dh] = a;
        const kx = dw / sw, ky = dh / sh, X = dx - sx * kx, Y = dy - sy * ky, LW = NW * kx, LH = NH * ky;
        const corta = sx > .5 || sy > .5 || sw < NW - .5 || sh < NH - .5, A = real.globalAlpha, op = A < 1 ? ` opacity="${r2(A)}"` : "";
        let mascara = "";
        if (corta) { const cid = id("m"); defs.push(`<clipPath id="${cid}" clipPathUnits="userSpaceOnUse"><rect x="${r2(dx)}" y="${r2(dy)}" width="${r2(dw)}" height="${r2(dh)}"${tr()}/></clipPath>`); mascara = cid; }
        if (ehLogo(im)) {
          const L = LOGOS[im.src], [vx, vy, vw, vh] = L.vb, s1 = LW / vw, s2 = LH / vh;
          poe("Logo", `<g${op}${tr()}><g transform="matrix(${r2(s1)} 0 0 ${r2(s2)} ${r2(X - vx * s1)} ${r2(Y - vy * s2)})">${L.corpo}</g></g>`, { mascara });
        } else {
          const tipo = window.CAMADAS_LOGO_QUADRO?.(im) ? "Logo" : "Imagem";   // 12/12: o quadro da logo em movimento (cartazes da logo) fica no grupo Logo
          poe(tipo, "", { img: im instanceof HTMLCanvasElement ? im.toDataURL("image/png") : im, X, Y, LW, LH, op, t: tr(), mascara });
        }
        real.drawImage(im, ...a);
      },
      beginPath() { caminho = []; real.beginPath(); },
      moveTo(x, y) { caminho.push("M" + pt(x, y)); real.moveTo(x, y); },
      lineTo(x, y) { caminho.push("L" + pt(x, y)); real.lineTo(x, y); },
      closePath() { caminho.push("Z"); real.closePath(); },
      rect(x, y, w, h) { caminho.push(`M${pt(x, y)}L${pt(x + w, y)}L${pt(x + w, y + h)}L${pt(x, y + h)}Z`); real.rect(x, y, w, h); },
      stroke() {
        const t = tinta(real.strokeStyle, "stroke"), d = real.getLineDash();
        poe("Linhas", `<path d="${caminho.join("")}" fill="none" ${t.attr} stroke-width="${r2(real.lineWidth)}"${d.length ? ` stroke-dasharray="${d.map(r2).join(" ")}"` : ""}/>`); real.stroke();
      },
      strokeRect(x, y, w, h) {
        const t = tinta(real.strokeStyle, "stroke"), d = real.getLineDash();
        poe("Linhas", `<path d="M${pt(x, y)}L${pt(x + w, y)}L${pt(x + w, y + h)}L${pt(x, y + h)}Z" fill="none" ${t.attr} stroke-width="${r2(real.lineWidth)}"${d.length ? ` stroke-dasharray="${d.map(r2).join(" ")}"` : ""}/>`); real.strokeRect(x, y, w, h);
      },
      fill() { const t = tinta(real.fillStyle); poe(t.grad ? "Veu" : "Caixa", `<path d="${caminho.join("")}" ${t.attr}/>`); real.fill(); },
      clip() { const cid = id("c"); defs.push(`<clipPath id="${cid}" clipPathUnits="userSpaceOnUse"><path d="${caminho.join("")}"/></clipPath>`); clips = [...clips, cid]; real.clip(); },
      save() { pilha.push(clips); real.save(); },
      restore() { clips = pilha.pop() ?? []; real.restore(); },
      createLinearGradient(...a) { const g = real.createLinearGradient(...a), G = { t: "linear", a, stops: [] }; grads.set(g, G); const add = g.addColorStop.bind(g); g.addColorStop = (o, c) => { G.stops.push([o, c]); add(o, c); }; return g; },
      createRadialGradient(...a) { const g = real.createRadialGradient(...a), G = { t: "radial", a, stops: [] }; grads.set(g, G); const add = g.addColorStop.bind(g); g.addColorStop = (o, c) => { G.stops.push([o, c]); add(o, c); }; return g; },
    };
    const proxy = new Proxy(real, { get(t, p) { if (p in rec) return rec[p]; const v = t[p]; return typeof v === "function" ? v.bind(t) : v; }, set(t, p, v) { t[p] = v; return true; } });
    return { k, real, proxy, ops, defs, W, H };
  }

  /* a imagem como dado: o arquivo do jeito que está (JPG/PNG); o WebP vira JPG, que o Illustrator lê */
  const DADOS = new Map();
  async function dado(im) {
    if (typeof im === "string") return im;
    if (DADOS.has(im.src)) return DADOS.get(im.src);
    let u;
    if (/\.(jpe?g|png)(\?|$)/i.test(im.src)) { const b = await (await fetch(im.src)).blob(); u = await new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }); }
    else { const k = document.createElement("canvas"); k.width = im.naturalWidth; k.height = im.naturalHeight; k.getContext("2d").drawImage(im, 0, 0); u = k.toDataURL("image/jpeg", .95); }
    DADOS.set(im.src, u); return u;
  }

  async function monta(R, g, { ordenar = true, grade = true, fontes = "" } = {}) {
    const defs = [...R.defs];
    const um = async o => {
      let s = o.svg;
      if (o.img) s = `<image x="${r2(o.X)}" y="${r2(o.Y)}" width="${r2(o.LW)}" height="${r2(o.LH)}" preserveAspectRatio="none"${o.op}${o.t} xlink:href="${await dado(o.img)}"/>`;
      if (o.mascara) s = `<g clip-path="url(#${o.mascara})">${s}</g>`;
      for (const c of [...o.clips].reverse()) s = `<g clip-path="url(#${c})">${s}</g>`;
      return s;
    };
    const lista = ordenar ? ORDEM.flatMap(t => R.ops.filter(o => o.tipo === t)) : R.ops;
    const grupos = [], cont = {}; let atual = null, buf = [];
    const fecha = () => { if (!buf.length) return; cont[atual] = (cont[atual] ?? 0) + 1; grupos.push(`<g id="${atual}${cont[atual] > 1 ? "_" + cont[atual] : ""}">\n${buf.join("\n")}\n</g>`); buf = []; };
    for (const o of lista) { if (o.tipo !== atual) { fecha(); atual = o.tipo; } buf.push(await um(o)); }
    fecha();
    if (grade && g) {
      const L = [], x0 = g.X(0), x1 = g.X(g.nx), y0 = g.Y(0), y1 = g.Y(g.ny);
      for (let i = 0; i <= g.nx; i++) L.push(`M${r2(g.X(i))} ${r2(y0)}V${r2(y1)}`);
      for (let j = 0; j <= g.ny; j++) L.push(`M${r2(x0)} ${r2(g.Y(j))}H${r2(x1)}`);
      grupos.push(`<g id="Grade" opacity="0.5"><path d="${L.join("")}" fill="none" stroke="#E5352B" stroke-width="${r2(Math.max(1.5, g.f / 80))}"/></g>`);
    }
    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${R.W}" height="${R.H}" viewBox="0 0 ${R.W} ${R.H}">\n${fontes}<defs>${defs.join("")}</defs>\n${grupos.join("\n")}\n</svg>\n`;
  }

  /* as fontes dentro do SVG, só para a conferência (o arquivo entregue não as leva) */
  let FONTES = "";
  async function fontes() {
    if (FONTES) return FONTES;
    const f = [["Gantari", 400, "Gantari-Regular"], ["Gantari", 500, "Gantari-Medium"], ["Wix Madefor Text", 400, "WixMadeforText-Regular"], ["Wix Madefor Text", 500, "WixMadeforText-Medium"], ["Wix Madefor Text", 600, "WixMadeforText-SemiBold"]];
    const css = await Promise.all(f.map(async ([fam, peso, arq]) => { const b = await (await fetch(`/fonts/${arq}.ttf`)).blob(); const u = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); }); return `@font-face{font-family:"${fam}";font-weight:${peso};src:url(${u}) format("truetype");}`; }));
    return FONTES = `<style>${css.join("")}</style>\n`;
  }
  /* a diferença média (0–255) entre o SVG desenhado e o canvas da peça */
  async function compara(svg, k) {
    const im = new Image(); im.src = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })); await im.decode();
    const q = document.createElement("canvas"); q.width = k.width; q.height = k.height; const c = q.getContext("2d"); c.drawImage(im, 0, 0);
    const a = c.getImageData(0, 0, q.width, q.height).data, b = k.getContext("2d").getImageData(0, 0, q.width, q.height).data;
    let s = 0, fora = 0; for (let i = 0; i < a.length; i += 4) { const d = (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])) / 3; s += d; if (d > 48) fora++; }
    URL.revokeObjectURL(im.src); return { media: r2(s / (a.length / 4)), fora: r2(100 * fora / (a.length / 4)) };
  }

  window.CAMADAS_PREPARA = async () => {
    for (const v of ["horizontal", "vertical"]) for (const c of ["branco", "preto"]) {
      const src = new URL(`/brand/oficial/tera-bradesco_logo_${v}_${c}.svg`, location.href).href, t = await (await fetch(src)).text();
      const d = new DOMParser().parseFromString(t, "image/svg+xml").documentElement, vb = (d.getAttribute("viewBox") ?? `0 0 ${d.getAttribute("width")} ${d.getAttribute("height")}`).split(/[\s,]+/).map(Number);
      LOGOS[src] = { vb, corpo: [...d.children].map(e => e.outerHTML.replace(/ xmlns="[^"]*"/g, "")).join("") };
    }
    await fontes(); return true;
  };
  /* uma peça: fonte "apl" (aplicacoes.js) ou "grid" (as composições do grid, C2) */
  window.CAMADAS = async (nome, fonte = "apl") => {
    const velha = peca; let R;
    peca = (W, H, f, fundo) => { R = grava(W, H); R.proxy.fillStyle = fundo; R.proxy.fillRect(0, 0, W, H); return [R.k, R.proxy, G(W, H, f)]; };
    let g; try { [, g] = (fonte === "grid" ? C2 : APL)[nome](); } finally { peca = velha; }
    let svg = await monta(R, g), conf = await compara(await monta(R, g, { grade: false, fontes: FONTES }), R.k), ordem = "camadas";
    if (conf.media > 2.5) { const c2 = await compara(await monta(R, g, { ordenar: false, grade: false, fontes: FONTES }), R.k); if (c2.media < conf.media) { svg = await monta(R, g, { ordenar: false }); conf = c2; ordem = "pintura"; } }
    const tipos = {}; R.ops.forEach(o => tipos[o.tipo] = (tipos[o.tipo] ?? 0) + 1);
    return JSON.stringify({ svg, conf, ordem, tipos, png: R.k.toDataURL("image/jpeg", .9) });
  };
  /* 12/12: um desenho qualquer sobre o grid (W × H, campo f): desenha(c, g) pode ser assíncrono. Para os cartazes da logo (camadas-historia.mjs) */
  window.CAMADAS_DESENHO = async (W, H, f, fundo, desenha) => {
    const R = grava(W, H), g = G(W, H, f); if (fundo) { R.proxy.fillStyle = fundo; R.proxy.fillRect(0, 0, W, H); }
    await desenha(R.proxy, g);
    let svg = await monta(R, g), conf = await compara(await monta(R, g, { grade: false, fontes: FONTES }), R.k), ordem = "camadas";
    if (conf.media > 2.5) { const c2 = await compara(await monta(R, g, { ordenar: false, grade: false, fontes: FONTES }), R.k); if (c2.media < conf.media) { svg = await monta(R, g, { ordenar: false }); conf = c2; ordem = "pintura"; } }
    const tipos = {}; R.ops.forEach(o => tipos[o.tipo] = (tipos[o.tipo] ?? 0) + 1);
    return JSON.stringify({ svg, conf, ordem, tipos, png: R.k.toDataURL("image/jpeg", .9) });
  };
  window.CAMADAS_NOMES = () => JSON.stringify({ apl: Object.keys(APL), grid: Object.keys(C2) });
})();
