/* A logo em movimento aplicada (09/12), passo 1: as camadas da logo, com o fundo transparente, tiradas dos scripts
   originais das animações aprovadas (nada no movimento muda; só o fundo preto deixa de ser pintado).
     node scripts/logo-aplicada/camadas.mjs [nome ...]
   - acervo.html (scripts/acervo): a Assinatura (só a camada da logo, como na aplicacaoAssinatura), a Luz e a Desdobra;
   - movimento-logo/pagina.html: a Revelação pela luz e a Logo pelo espaço (o preto vira transparente) e o Acento · Abre,
     com a primeira página no Cal (11/12; antes o Cimento #B8B5AF), texto e logo pretos, no lugar do preto (no Instagram, nunca o fundo preto;
     10/12: o Cimento substitui o terroso #3A2E24, escolha do usuário) e o número da lâmina.
   Os dois originais não mudam: a página é servida com as trocas feitas aqui, na memória.
   Saída: %TEMP%/tera-logo-aplicada/camadas/<nome>/q0000.png (o Acento em .jpg) e cobertura.json (quanto da logo aparece). */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { fileURLToPath } from "node:url";
import { abrir, b64 } from "./cdp.mjs";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), FPS = 30;
export const CAMADAS = join(tmpdir(), "tera-logo-aplicada", "camadas");
const pedidas = process.argv.slice(2);

/* o que cada camada é: a página, o formato, o clipe e a duração */
const LISTA = [
  { nome: "assin32", pag: "acervo", f: "32x17", id: "assinatura", D: 12.8 },
  { nome: "assin16", pag: "acervo", f: "16x9", id: "assinatura", D: 12.8 },
  { nome: "luz9", pag: "acervo", f: "9x16", id: "logo-b-luz", D: 7 },
  { nome: "desd9", pag: "acervo", f: "9x16", id: "logo-d-desdobra", D: 4.2 },
  { nome: "rev16", pag: "mov", W: 1920, H: 1080, id: "revela", D: 7.2 },
  { nome: "esp16", pag: "mov", W: 1920, H: 1080, id: "so", D: 12.8 },
  { nome: "acento45", pag: "mov", W: 1080, H: 1350, id: "acento", D: 10.6, jpg: true },
  /* 11/12: os cartazes da logo (um por animação), sobre as cenas do gerador, sem transição. O acervo não tem o formato A: 4:5, posto no cartaz.
     No Acento, as duas lâminas são a mesma cena, no Cal e no Subsolo (fundos/cartaz/acento-cal.jpg e acento-subsolo.jpg), sem o número da lâmina */
  { nome: "assinA", pag: "acervo", f: "4x5", id: "assinatura", D: 12.8 },
  { nome: "luzA", pag: "acervo", f: "4x5", id: "logo-b-luz", D: 7 },
  { nome: "desdA", pag: "acervo", f: "4x5", id: "logo-d-desdobra", D: 4.2 },
  { nome: "revA", pag: "mov", W: 1080, H: 1527, id: "revela", D: 7.2 },
  { nome: "espA", pag: "mov", W: 1080, H: 1527, id: "so", D: 12.8 },
  { nome: "acentoA", pag: "mov", W: 1080, H: 1527, id: "acento", D: 10.6, jpg: true, img: { P: "/fundo/cartaz/acento-cal.jpg", B: "/fundo/cartaz/acento-subsolo.jpg" } },
  /* 11/12: o Acento do cartaz sem o Cal (pedido do usuário): as duas lâminas no Subsolo, cada uma com uma cena, a logo e o título brancos */
  { nome: "acentoE", pag: "mov", W: 1080, H: 1527, id: "acento", D: 10.6, jpg: true, escuro: true, img: { P: "/fundo/cartaz/acento-escuro-1.jpg", B: "/fundo/cartaz/acento-escuro-2.jpg" } },
].filter(x => !pedidas.length || pedidas.includes(x.nome));

const COB = `const [_laK, _laC] = (() => { const k = document.createElement("canvas"); k.width = 96; k.height = 96; return [k, k.getContext("2d", { willReadFrequently: true })]; })();
function _laCob(fonte) { _laC.clearRect(0, 0, 96, 96); _laC.drawImage(fonte, 0, 0, 96, 96); const d = _laC.getImageData(0, 0, 96, 96).data; let s = 0; for (let i = 3; i < d.length; i += 4) s += d[i]; return s / 255; }`;
// o acervo: a camada é o clipe desenhado num quadro limpo (sem o fundo); a Assinatura, só a logo projetada na tira, como na aplicação
const INJ_ACERVO = `<script>${COB}
window.CAMADA = async (id, t) => { const c = ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.filter = "none"; c.clearRect(0, 0, W, H);
  if (id === "assinatura") { const { L, A, P } = SL, Q = AS.Q, foco = FOCO_AP[FMT] ?? .8 * H, cz = mis(1.6, 7, t / AS.D), cam = { cx: 0, cy: A / 2, cz, fx: 0, fz: 1, foco, ox: W / 2, oy: H / 2, dx: 0 };
    const zv = 1.6 + foco * (L / 2) / (W / 2), INI = zv - AS.LW / 2 - AS.M - 1, MEIO = P + L / 2, x = t / AS.D * 2 - 1, K = 5, uc = MEIO + (MEIO - INI) * (x + K * x * x * x) / (1 + K), topo = A / 2 + AS.LH / 2 + (100.83 / 386) * AS.LH * .5;
    asLcx.clearRect(0, 0, asLcv.width, asLcv.height); asLcx.drawImage(LB, (uc - AS.LW / 2) * Q, (P + A - topo) * Q, AS.LW * Q, AS.LH * Q); pintaSala(c, asLcv, Q, { ...cam, so: true }); }
  else await CLIPES[id].fn(c, t);
  return JSON.stringify([cv.toDataURL("image/png"), _laCob(cv)]); };
</script>`;
// a página das animações em código: o preto do fundo vira transparente; no Acento, o Cal e o número da lâmina
const INJ_MOV = `<script>${COB}
window.PAGER = (c, pg, tinta, W, m, ini, u) => { if (!pg) return; const e = 6 * u / TERA, cap = .75 * u; c.save(); c.font = "400 1000px 'Wix Madefor Text'"; const r = c.measureText("H").actualBoundingBoxAscent / 1000;
  c.font = "400 " + (cap / r) + "px 'Wix Madefor Text'"; c.fillStyle = tinta; c.textAlign = "right"; c.textBaseline = "alphabetic"; c.fillText(pg, W - m, ini + 100.83 * e + cap); c.restore(); };
window.AC_COBRE = (c, im, W, H, qual) => { const r = Math.max(W / im.naturalWidth, H / im.naturalHeight); c.imageSmoothingQuality = "high";
  c.drawImage(im, (W - im.naturalWidth * r) / 2, (H - im.naturalHeight * r) / 2, im.naturalWidth * r, im.naturalHeight * r);
  const cor = qual === "B" || window.AC_ESCURO ? "10,10,10" : "247,247,245", veu = (y0, y1, a0, a1) => { const v = c.createLinearGradient(0, y0, 0, y1); v.addColorStop(0, \`rgba(\${cor},\${a0})\`); v.addColorStop(1, \`rgba(\${cor},\${a1})\`); c.fillStyle = v; c.fillRect(0, y0, W, y1 - y0); };
  veu(0, H * .3, .6, 0); veu(H * .55, H, 0, .75); };
window.CAMADA = (qual, t, W, H, jpg) => { QUADRO(qual, t, W, H); return JSON.stringify([k.toDataURL(jpg ? "image/jpeg" : "image/png", .95), _laCob(k)]); };
Promise.all([document.fonts.load("400 40px 'Wix Madefor Text'", "0123 /")]).then(() => { window.PRONTA_LA = true; });
</script>`;
function movPatched() {
  let s = readFileSync(join(RAIZ, "scripts/movimento-logo/pagina.html"), "utf8");
  const troca = (a, b, n = 1) => { const k = s.split(a).length - 1; if (k !== n) throw new Error(`esperava ${n} de ${a}, achei ${k}`); s = s.split(a).join(b); };
  troca('c.fillStyle = "#000"; c.fillRect(0, 0, W, H);', "c.clearRect(0, 0, W, H);", 3);
  troca('PRETO, CAL, "B"]', 'CAL, PRETO, "P", "01 / 02"]');   // 11/12: o Cal no lugar do Cimento (o Cimento é só acento, nunca fundo); a página mudou de forma em 11/12
  troca('CAL, PRETO, "P"]]', 'PRETO, CAL, "B", "02 / 02"]]');   // 11/12: a segunda lâmina no Subsolo, com a logo branca (escolha do usuário): o acento abre do Cal para o Subsolo
  troca('const pagina = ([tit, fundo, tinta, qual], n, sobe) => { const L = qual === "B" ? LB : LP; c.fillStyle = fundo; c.fillRect(0, 0, W, H);', 'const pagina = ([tit, fundo, tinta, qual, pg], n, sobe) => { if (window.AC_ESCURO) tinta = CAL; const L = qual === "B" || window.AC_ESCURO ? LB : LP; if (window.AC_IMG && AC_IMG[qual]) AC_COBRE(c, AC_IMG[qual], W, H, qual); else { c.fillStyle = fundo; c.fillRect(0, 0, W, H); } if (!window.AC_IMG) PAGER(c, pg, tinta, W, m, ini, u);');
  return s + INJ_MOV;
}
const ACERVO = readFileSync(join(RAIZ, "scripts/acervo/acervo.html"), "utf8") + INJ_ACERVO, MOV = movPatched();
const pub = c => readFileSync(join(RAIZ, "public", c));
const { js, ir, fechar } = await abrir({ porta: 8812, dep: 9512, rota: c => c === "/acervo" ? ACERVO : c === "/mov" ? MOV : c.startsWith("/fundo/") ? readFileSync(join(tmpdir(), "tera-logo-aplicada", "fundos", c.slice(7))) : pub(c) });
try {
  for (const L of LISTA) {
    const pasta = join(CAMADAS, L.nome); rmSync(pasta, { recursive: true, force: true }); mkdirSync(pasta, { recursive: true });
    if (L.pag === "acervo") await ir(`/acervo?f=${L.f}&fundo=preto`, "!!window.PRONTA && !!window.CAMADA"); else await ir("/mov", "!!window.PRONTA && !!window.PRONTA_LA");
    if (L.img) await js(`(async () => { const ld = s => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = s; }); window.AC_IMG = { P: await ld(${JSON.stringify(L.img.P)}), B: await ld(${JSON.stringify(L.img.B)}) }; window.AC_ESCURO = ${!!L.escuro}; return true; })()`);
    const N = Math.round(L.D * FPS), cob = [];
    for (let i = 0; i < N; i++) { const t = i / FPS, [d, c] = JSON.parse(L.pag === "acervo" ? await js(`CAMADA(${JSON.stringify(L.id)}, ${t})`) : await js(`CAMADA(${JSON.stringify(L.id)}, ${t}, ${L.W}, ${L.H}, ${!!L.jpg})`));
      writeFileSync(join(pasta, `q${String(i).padStart(4, "0")}.${L.jpg ? "jpg" : "png"}`), b64(d)); cob.push(+c.toFixed(2)); }
    writeFileSync(join(pasta, "cobertura.json"), JSON.stringify(cob)); console.log(L.nome, N, "quadros");
  }
} finally { fechar(); }
