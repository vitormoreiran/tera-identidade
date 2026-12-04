/* As composições da logo oficial com os grafismos, e o key visual.
   Cada uma é um SVG com o arquivo oficial dentro, sem alteração (os caminhos
   dele, aninhados num <svg> com o viewBox original), e os grafismos da matriz
   desenhados por cima das regras do grid: u = lado menor / 54, margem 3u,
   campos de 6u. O grafismo nunca entra na área de proteção (3u do Téra da
   logo): ali ele é recortado. Sai em SVG e em JPG.

     node scripts/composicoes.mjs                                          */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const RAIZ = new URL("../public/", import.meta.url);
const SAI = new URL("sistema/oficial/composicoes/", RAIZ);
mkdirSync(SAI, { recursive: true });

/* a logo oficial: o miolo do arquivo, as medidas tiradas dos caminhos */
const LOGO = {
  vertical: { w: 1080, h: 666, y0: 117.73, y1: 448.25 },
  horizontal: { w: 1920, h: 386, y0: 100.83, y1: 383.91 },
};
const miolo = (v, cor) => readFileSync(new URL(`brand/oficial/tera-bradesco_logo_${v}_${cor}.svg`, RAIZ), "utf8")
  .replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const n = x => +x.toFixed(2);

/* a logo posta pelo Téra: x à esquerda, yT no topo do Téra, H a altura do Téra.
   Devolve o SVG e a caixa da área de proteção (3u em volta do arquivo). */
function logo(v, cor, x, yT, H) {
  const m = LOGO[v], k = H / (m.y1 - m.y0), u = H / 6;
  const y = yT - m.y0 * k, w = m.w * k, h = m.h * k;
  return {
    svg: `<svg x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" viewBox="0 0 ${m.w} ${m.h}">${miolo(v, cor)}</svg>`,
    caixa: [x - 3 * u, y - 3 * u, w + 6 * u, h + 6 * u], w, h, y,
  };
}
/* a logo centrada no ponto (cx, cy) pela caixa do arquivo */
function logoNoCentro(v, cor, cx, cy, H) {
  const m = LOGO[v], k = H / (m.y1 - m.y0);
  return logo(v, cor, cx - (m.w * k) / 2, cy - (m.h * k) / 2 + m.y0 * k, H);
}

/* o recorte: tudo, menos as caixas de proteção */
const recorte = (id, W, H, caixas) =>
  `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>${caixas.map(([x, y, w, h]) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="#000"/>`).join("")}</mask>`;

/* a grade: colunas e linhas de lado `l`, a partir de (x0, y0) */
function grade(x0, y0, cols, lins, l) {
  const p = [];
  for (let i = 0; i <= cols; i++) p.push(`M${n(x0 + i * l)} ${n(y0)}V${n(y0 + lins * l)}`);
  for (let j = 0; j <= lins; j++) p.push(`M${n(x0)} ${n(y0 + j * l)}H${n(x0 + cols * l)}`);
  return p.join("");
}
/* a sala: a parede do fundo (a grade) e as arestas e linhas do chão, do teto e
   das paredes indo do ponto de fuga (o centro da parede) até a borda */
function sala(W, H, px, py, cols, lins, l) {
  const cx = px + (cols * l) / 2, cy = py + (lins * l) / 2, p = [grade(px, py, cols, lins, l)];
  const ate = (x, y) => {                                     // do ponto (x, y) da parede, para fora, até a borda
    const dx = x - cx, dy = y - cy;
    const t = Math.min(dx > 0 ? (W - cx) / dx : dx < 0 ? -cx / dx : Infinity, dy > 0 ? (H - cy) / dy : dy < 0 ? -cy / dy : Infinity);
    return `M${n(x)} ${n(y)}L${n(cx + dx * t)} ${n(cy + dy * t)}`;
  };
  for (let i = 0; i <= cols; i += 2) { p.push(ate(px + i * l, py)); p.push(ate(px + i * l, py + lins * l)); }
  for (let j = 0; j <= lins; j += 2) { p.push(ate(px, py + j * l)); p.push(ate(px + cols * l, py + j * l)); }
  // as profundidades: os quadros da sala, a cada passo, pelo chão, teto e paredes
  for (const f of [1.32, 1.82, 2.6, 3.9]) {
    const w = cols * l * f, h = lins * l * f;
    p.push(`M${n(cx - w / 2)} ${n(cy - h / 2)}H${n(cx + w / 2)}V${n(cy + h / 2)}H${n(cx - w / 2)}Z`);
  }
  return p.join("");
}

const C = { preto: "#0A0A0A", branco: "#F7F7F5" };
const fio = (d, cor, larg, op, mask) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${n(larg)}" stroke-opacity="${op}" stroke-linecap="square"${mask ? ` mask="url(#${mask})"` : ""}/>`;
const doc = (W, H, fundo, corpo, defs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs}</defs><rect width="${W}" height="${H}" fill="${fundo}"/>${corpo}</svg>`;

const COMPOSICOES = [];
const nova = (id, nome, sobre, W, H, svg, palco) => COMPOSICOES.push({ id, nome, sobre, W, H, svg, ...(palco ? { palco } : {}) });

/* 1 · Tela 1 em repouso: a grade 32 × 17 da parede (cada quadrado, 48 cm), a logo no centro com o Téra de 12u */
for (const [tom, fundo, cor] of [["escuro", C.preto, "branco"], ["claro", C.branco, "preto"]]) {
  const W = 1920, H = 1020, u = H / 54, l = 60;
  const L = logoNoCentro("vertical", cor, W / 2, H / 2, 12 * u);
  // a proteção recorta quadrados inteiros: a caixa cresce até a grade
  const [x, y, w, h] = L.caixa, sx = Math.floor(x / l) * l, sy = Math.floor(y / l) * l;
  const cx = [sx, sy, Math.ceil((x + w) / l) * l - sx, Math.ceil((y + h) / l) * l - sy];
  nova(`tela1-grade-${tom}`, `Tela 1 · a grade · ${tom}`, "A parede de 32 × 17 quadrados, a logo no centro com o Téra de 12u; a grade recua em quadrados inteiros até a área de proteção.", W, H,
    doc(W, H, fundo, fio(grade(0, 0, 32, 17, l), cor === "branco" ? "#fff" : "#000", u / 12, 0.32, "m") + L.svg, recorte("m", W, H, [cx])));
}

/* 2 · 16:9 · a sala: a logo no ponto de fuga, na parede do fundo */
{
  const W = 1920, H = 1080, u = 20, l = 30, cols = 32, lins = 17, px = (W - cols * l) / 2, py = (H - lins * l) / 2;
  const L = logoNoCentro("vertical", "branco", W / 2, H / 2, 6 * u);
  nova("sala-16x9", "A sala · a logo no ponto de fuga", "A sala vista de um ponto só: as arestas convergem para a parede do fundo, e a logo está nela, no centro da perspectiva.", W, H,
    doc(W, H, C.preto, fio(sala(W, H, px, py, cols, lins, l), "#fff", u / 12, 0.3, "m") + L.svg, recorte("m", W, H, [L.caixa])));
}

/* 3 · 9:16 · os campos: a grade de 6u por dentro da margem e a logo num campo, acima da zona da interface */
for (const [tom, fundo, cor] of [["escuro", C.preto, "branco"], ["claro", C.branco, "preto"]]) {
  const W = 1080, H = 1920, u = 20, m = 3 * u, l = 6 * u;
  const L = logo("vertical", cor, m, m + 8 * l, 6 * u);   // o Téra ocupa o 9º campo; o BRADESCO termina antes dos 65% da altura
  nova(`campos-9x16-${tom}`, `9:16 · os campos · ${tom}`, "A margem de 3u e os campos de 6u à vista; a logo começa num campo e termina antes dos 35% de baixo, onde fica a interface do Reels.", W, H,
    doc(W, H, fundo, fio(grade(m, m, 8, 15, l), cor === "branco" ? "#fff" : "#000", u / 12, 0.3, "m") + L.svg, recorte("m", W, H, [L.caixa])));
}

/* 4 · 4:5 · a diagonal: o 45° atravessa os campos e para na área de proteção */
{
  const W = 1080, H = 1350, u = 20, m = 3 * u, l = 6 * u, lins = Math.floor((H - 2 * m) / l), y0 = H - m - lins * l;
  const L = logo("vertical", "branco", m, y0 + l, 6 * u);
  const diag = `M${m} ${H - m}L${W - m} ${H - m - (W - 2 * m)}`;
  nova("diagonal-4x5", "4:5 · a diagonal", "O 45° numa grade 1:1 é a profundidade: a diagonal atravessa os campos de canto a canto e para na área de proteção da logo.", W, H,
    doc(W, H, C.preto, fio(grade(m, y0, 8, lins, l), "#fff", u / 12, 0.22, "m") + fio(diag, "#fff", u / 5, 1, "m") + L.svg, recorte("m", W, H, [L.caixa])));
}

/* 5 · 1:1 · a matriz 8 × 8 e a diagonal, a logo no centro */
{
  const W = 1080, H = 1080, u = 20, l = W / 8;
  const L = logoNoCentro("vertical", "preto", W / 2, H / 2, 6 * u);
  nova("matriz-1x1", "1:1 · a matriz 8 × 8", "O feed na matriz da Entrega 2: 8 × 8 e a diagonal. A logo no centro; a diagonal passa por trás e se interrompe na área de proteção.", W, H,
    doc(W, H, C.branco, fio(grade(0, 0, 8, 8, l), "#000", u / 12, 0.28, "m") + fio(`M0 ${H}L${W} 0`, "#000", u / 5, 1, "m") + L.svg, recorte("m", W, H, [L.caixa])));
}

/* 6 · o key visual: a sala, a parede do fundo acesa com a luz (a cor mora na imagem), a logo branca nela;
   a luz da parede é da Matéria, Ocre e Cimento (04/12: o rosa e o verde saíram) */
{
  const W = 1920, H = 1080, u = 20, l = 30, cols = 32, lins = 17, px = (W - cols * l) / 2, py = (H - lins * l) / 2;
  const L = logoNoCentro("vertical", "branco", W / 2, H / 2, 6 * u);
  const defs = recorte("m", W, H, [L.caixa]) +
    `<linearGradient id="luz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C7955D"/><stop offset="1" stop-color="#B8B5AF"/></linearGradient>` +
    `<radialGradient id="halo" cx="${W / 2}" cy="${H / 2}" r="${W * 0.62}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`;
  const parede = `<rect x="${px}" y="${py}" width="${cols * l}" height="${lins * l}" fill="url(#luz)"/><rect x="${px}" y="${py}" width="${cols * l}" height="${lins * l}" fill="#000" fill-opacity=".35"/>`;
  nova("kv-16x9", "Key visual · a logo acesa na parede", "A sala em perspectiva e a Tela 1 acesa com a luz da paleta; a logo branca no ponto de fuga. A cor está na imagem, não na logo.", W, H,
    doc(W, H, C.preto, `<rect width="${W}" height="${H}" fill="url(#halo)"/>` + fio(sala(W, H, px, py, cols, lins, l), "#fff", u / 12, 0.26) + parede + fio(grade(px, py, cols, lins, l), "#000", u / 14, 0.25, "m") + L.svg, defs));
}

/* 7 · o palco dos mockups: a mesma sala, a parede do fundo vazia, para o vídeo entrar nela
   (o retângulo da parede vai junto, em % da imagem) */
{
  const W = 1920, H = 1080, u = 20, l = 30, cols = 32, lins = 17, px = (W - cols * l) / 2, py = (H - lins * l) / 2;
  const defs = `<radialGradient id="halo" cx="${W / 2}" cy="${H / 2}" r="${W * 0.62}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`;
  nova("sala-palco-16x9", "A sala · o palco", "A sala em perspectiva com a parede do fundo vazia: o lugar do vídeo nos mockups.", W, H,
    doc(W, H, C.preto, `<rect width="${W}" height="${H}" fill="url(#halo)"/>` + fio(sala(W, H, px, py, cols, lins, l), "#fff", u / 12, 0.26), defs),
    { x: px / W * 100, y: py / H * 100, w: cols * l / W * 100, h: lins * l / H * 100 });
}

/* 8 · o avatar: a vertical com 72% do diâmetro do círculo. O Téra fica com 24 px quando o
   perfil é exibido a 110 px (o mínimo), e nenhum ponto da logo chega a menos de 2u da borda */
for (const [tom, fundo, cor] of [["preto", C.preto, "branco"], ["branco", C.branco, "preto"]]) {
  const W = 1080, H = 1080, L = logoNoCentro("vertical", cor, W / 2, H / 2, 0.72 * W * (LOGO.vertical.y1 - LOGO.vertical.y0) / LOGO.vertical.w);
  nova(`avatar-${tom}`, `Avatar · ${tom}`, "A vertical com 72% do diâmetro: o círculo faz a área de proteção.", W, H, doc(W, H, fundo, L.svg));
}

/* sai: o SVG e o JPG, e o índice para o site */
for (const c of COMPOSICOES) {
  const base = `tera-bradesco_composicao_${c.id}`;
  writeFileSync(new URL(`${base}.svg`, SAI), c.svg);
  await sharp(Buffer.from(c.svg), { density: 72 }).flatten().jpeg({ quality: 90 }).toFile(fileURLToPath(new URL(`${base}.jpg`, SAI)));
  console.log(base, c.W, c.H);
}
writeFileSync(new URL("../src/lib/sistema/composicoes.json", import.meta.url),
  JSON.stringify(COMPOSICOES.map(({ svg, ...c }) => ({ ...c, a: `tera-bradesco_composicao_${c.id}` })), null, 1));
