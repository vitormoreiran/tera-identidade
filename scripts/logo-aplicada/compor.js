/* A logo em movimento aplicada (09/12), passo 2: as peças. Roda sobre scripts/grid-novo/pagina.html (usa G, escreve,
   linhasT, info, infoB, VEU, as cores e as letras de lá) e desenha, quadro a quadro: o fundo (cor, imagem parada com a
   deriva lenta da câmera, ou o vídeo em quadros), a camada da logo (camadas.mjs / chave.py, sem mudar o movimento) e a
   informação no grid, com a fase do movimento na linha de informação (Entrada · Espera · Saída), como no template
   "Logo · entrada, espera, saída". Os textos são os aprovados e os marcadores do grid; nada de frase nova. */
const LA_FPS = 30, CIMENTO = "#B8B5AF", LA_LEDLUZ = marca("/m/led-luz.jpg"), LA_CAL2 = marca("/m/2-cal.jpg"), LA_INT = {};
const LA_img = s => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = s; });
const LA_cache = new Map();
async function LA_pega(s) { if (LA_cache.has(s)) return LA_cache.get(s); const p = LA_img(s); LA_cache.set(s, p); if (LA_cache.size > 40) LA_cache.delete(LA_cache.keys().next().value); return p; }
const LA_q = (pasta, i, ext = "png") => `/camada/${pasta}/q${String(i).padStart(4, "0")}.${ext}`;
const LA_f = (pasta, i) => `/fundo/${pasta}/q${String(i).padStart(4, "0")}.jpg`;
const LA_s = x => 1 - Math.pow(1 - lim(x), 3);
const [LA_tk, LA_tc] = (() => { const k = document.createElement("canvas"); return [k, k.getContext("2d")]; })();
/* a camada tingida (a logo preta sobre o claro) */
function LA_tinge(im, cor) { LA_tk.width = im.width; LA_tk.height = im.height; LA_tc.globalCompositeOperation = "source-over"; LA_tc.clearRect(0, 0, im.width, im.height); LA_tc.drawImage(im, 0, 0);
  LA_tc.globalCompositeOperation = "source-in"; LA_tc.fillStyle = cor; LA_tc.fillRect(0, 0, im.width, im.height); LA_tc.globalCompositeOperation = "source-over"; return LA_tk; }
async function LA_camada(c, pasta, i, { x = 0, y = 0, s = 1, cor = null, a = 1 } = {}) { const im = await LA_pega(LA_q(pasta, i)); if (!im) throw new Error("sem camada " + pasta + " " + i);
  const fonte = cor ? LA_tinge(im, cor) : im; c.save(); c.globalAlpha = a; c.imageSmoothingQuality = "high"; c.drawImage(fonte, x, y, im.width * s, im.height * s); c.restore(); }
/* a imagem parada: cobre o retângulo, com a deriva lenta da câmera, que fecha o laço em T segundos */
function LA_deriva(c, im, x, y, w, h, t, T, amp = 1) { const p = 2 * Math.PI * t / T, z = 1.06 + .025 * amp * Math.sin(p), r = Math.max(w / im.naturalWidth, h / im.naturalHeight) * z, sw = w / r, sh = h / r;
  const cx = (im.naturalWidth - sw) / 2 + .35 * (im.naturalWidth - sw) * Math.sin(p + 1.1), cy = (im.naturalHeight - sh) / 2 + .35 * (im.naturalHeight - sh) * Math.cos(p);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.imageSmoothingQuality = "high"; c.drawImage(im, cx, cy, sw, sh, x, y, w, h); c.restore(); }
/* o vídeo de fundo em laço (a sala de LED da Tela 1): os últimos K quadros se fundem nos primeiros (o laço não pula) */
async function LA_video(c, pasta, n, k, j, x = 0, y = 0) { const L = n - k; j = ((j % L) + L) % L; const a = await LA_pega(LA_f(pasta, j)); c.drawImage(a, x, y);
  if (j < k) { const b = await LA_pega(LA_f(pasta, L + j)); c.save(); c.globalAlpha = 1 - j / k; c.drawImage(b, x, y); c.restore(); } }
const LA_veuTopo = (c, y1, W, a, cor = "10,10,10") => { const v = c.createLinearGradient(0, 0, 0, y1); v.addColorStop(0, `rgba(${cor},${a})`); v.addColorStop(1, `rgba(${cor},0)`); c.fillStyle = v; c.fillRect(0, 0, W, y1); };
const LA_veuDe = (c, y0, y1, W, a, cor = "10,10,10") => { const v = c.createLinearGradient(0, y0, 0, y1); v.addColorStop(0, `rgba(${cor},0)`); v.addColorStop(1, `rgba(${cor},${a})`); c.fillStyle = v; c.fillRect(0, y0, W, y1 - y0); };
/* a fase, na linha de informação: as palavras na ordem; a da vez acesa, as outras apagadas */
function LA_fase(c, g, palavras, ativa, x, y, alinha, claro, base = false) { const cap = .75 * g.u, vao = 1.6 * g.u; med.font = `400 ${cap / capDe(WX, 400)}px "${WX}"`;
  const ws = palavras.map(p => med.measureText(p).width), total = ws.reduce((a, b) => a + b, 0) + vao * (palavras.length - 1); let X = alinha === "right" ? x - total : x; const b = base ? y : y + cap;
  palavras.forEach((p, k) => { escreve(c, p, X, b, cap, { cor: k === ativa ? (claro ? PRETO : CAL) : (claro ? "rgba(110,74,48,.42)" : "rgba(184,181,175,.42)") }); X += ws[k] + vao; }); }
/* o título que entra pela Palavra (a mesma das peças do grid): cada palavra sobe dentro da faixa da sua linha */
function LA_titulo(c, g, frase, x, base, larg, cap, cor, t0, t) { const T = linhasT(frase, larg, cap, g.u); med.font = `${T.peso} ${T.cap / capDe(GA, T.peso)}px "${GA}"`;
  T.l.forEach((l, li) => { const b = base - (T.l.length - 1 - li) * T.ent; let X = x; const ws = l.split(" ").map(w => { const o = { w, x: X }; X += med.measureText(w + " ").width; return o; });
    c.save(); c.beginPath(); c.rect(0, b - T.cap * 1.32, c.canvas.width, T.cap * 1.62); c.clip();
    ws.forEach((o, wi) => { const e = t0 == null ? 1 : LA_s((t - t0 - li * .16 - wi * .06) / .75); if (e <= 0) return; c.globalAlpha = e; escreve(c, o.w, o.x, b + (1 - e) * T.cap * 1.2, T.cap, { fam: GA, peso: T.peso, cor }); c.globalAlpha = 1; });
    c.restore(); }); }
const LA_ent = (t, t0, d = .6) => LA_s((t - t0) / d);
/* a fase pelo tempo do movimento: [fim da entrada, fim da espera] em segundos */
const LA_qual = (t, [a, b] = [Infinity, Infinity]) => t < a ? 0 : t < b ? 1 : 2;
const ESA = ["Entrada", "Espera", "Saída"], ES = ["Entrada", "Espera"];

const LA = {
  /* a Tela 1, 32:17: a Assinatura (branca) atravessa a parede sobre a cena da Matéria em movimento; a informação nos quatro cantos */
  assinatura_32x17: { W: 1920, H: 1020, f: 120, N: 384,
    async quadro(c, g, i, t) { await LA_video(c, "led4s", 120, 20, Math.floor(i * 300 / 384)); c.fillStyle = "rgba(10,10,10,.34)"; c.fillRect(0, 0, g.W, g.H); LA_veuTopo(c, g.Y(2), g.W, .55); LA_veuDe(c, g.Y(5), g.H, g.W, .6);
      const ts = ((i + 192) % 384); await LA_camada(c, "assin32", ts);
      info(c, g, "Sala Téra", 0, g.Y(0), CAL); LA_fase(c, g, ESA, LA_qual(ts / LA_FPS, [2.3, 10]), g.X(15), g.Y(0), "right", false);
      infoB(c, g, "Casa Bradesco · Rua Itapeva, 538", 0, g.Y(7.5), CAL); infoB(c, g, "@terasaopaulo", 15, g.Y(7.5), CAL, "right"); },
    fases: { entrada: 232, espera: 0, saida: 144 } },
  /* a tela 16:9: a mesma Assinatura sobre a textura 3 da Matéria, parada, com a deriva lenta */
  assinatura_16x9: { W: 1920, H: 1080, f: 120, N: 384,
    async quadro(c, g, i, t) { c.fillStyle = PRETO; c.fillRect(0, 0, g.W, g.H); LA_deriva(c, MAT[2], 0, 0, g.W, g.H, t, 12.8); c.fillStyle = "rgba(10,10,10,.3)"; c.fillRect(0, 0, g.W, g.H); LA_veuTopo(c, g.Y(2), g.W, .55); LA_veuDe(c, g.Y(5), g.H, g.W, .65);
      const ts = ((i + 192) % 384); await LA_camada(c, "assin16", ts);
      info(c, g, "Sala Téra", 0, g.Y(0), CAL); LA_fase(c, g, ESA, LA_qual(ts / LA_FPS, [2.3, 10]), g.X(15), g.Y(0), "right", false);
      infoB(c, g, "Casa Bradesco · Rua Itapeva, 538", 0, g.Y(8), CAL); infoB(c, g, "@terasaopaulo", 15, g.Y(8), CAL, "right"); },
    fases: { entrada: 232, espera: 0, saida: 144 } },
  /* o Reel, 9:16, inteiro claro: abre com o Aparecimento (logo preta no Cal), a cena clara dos fios com a frase, e fecha com o Aparecimento */
  aparecimento_9x16: { W: 1080, H: 1920, f: 120, N: 360,
    async quadro(c, g, i, t) { const cal = () => { c.fillStyle = CAL; c.fillRect(0, 0, g.W, g.H); };
      const conteudo = async () => { const im = LA_CAL2, r = Math.max(g.W / im.naturalWidth, g.H / im.naturalHeight) * 1.06, sw = g.W / r, sh = g.H / r, k = lim((i - 108) / 156);
        c.imageSmoothingQuality = "high"; c.drawImage(im, 430 - 170 * k, (im.naturalHeight - sh) / 2 + 20 * k, sw, sh, 0, 0, g.W, g.H);
        const v = c.createLinearGradient(0, g.Y(5), 0, g.Y(11.5)); v.addColorStop(0, "rgba(247,247,245,0)"); v.addColorStop(.22, "rgba(247,247,245,.7)"); v.addColorStop(.78, "rgba(247,247,245,.7)"); v.addColorStop(1, "rgba(247,247,245,0)"); c.fillStyle = v; c.fillRect(0, g.Y(5), g.W, g.Y(11.5) - g.Y(5));
        c.save(); c.globalAlpha = LA_ent(t, 4.5, .5); info(c, g, "20.12.2026 · 20h", 0, g.Y(7), OC); c.restore();
        LA_titulo(c, g, "Espetáculos multidimensionais", g.X(0), g.Y(9.5), 8 * g.f, 4 * g.u, PRETO, 4.6, t); };
      let ativa = -1;   // a fase da logo: entra (o Aparecimento), espera, sai (a cena entra por cima); no meio, sem logo, sem fase
      if (i < 120) { cal(); await LA_camada(c, "apar9", Math.min(i, 107), { cor: PRETO }); ativa = i < LA_INT.apar9 ? 0 : 1; }
      else if (i < 132) { await conteudo(); c.save(); c.globalAlpha = 1 - (i - 120) / 12; cal(); await LA_camada(c, "apar9", 107, { cor: PRETO }); c.restore(); ativa = 2; }
      else if (i < 240) await conteudo();
      else if (i < 252) { await conteudo(); c.save(); c.globalAlpha = (i - 240) / 12; cal(); c.restore(); }
      else { cal(); await LA_camada(c, "apar9", i - 252, { cor: PRETO }); ativa = i - 252 < LA_INT.apar9 ? 0 : 1; }
      info(c, g, "Sala Téra", 0, g.Y(2), PRETO); if (ativa >= 0) LA_fase(c, g, ESA, ativa, g.X(8), g.Y(2), "right", true); },
    fases: { entrada: 24, espera: 200, saida: 359 } },
  /* o story, 9:16, no Cal (11/12: o Cimento é só acento, nunca fundo; antes o Cimento, e antes o terroso #3A2E24): a Desdobra em preto (a vertical, o BRADESCO de baixo do Téra), fora das faixas da interface */
  desdobra_9x16: { W: 1080, H: 1920, f: 120, N: 225,
    async quadro(c, g, i, t) { c.fillStyle = CAL; c.fillRect(0, 0, g.W, g.H); const ts = Math.max(0, Math.min(125, i - 15)); await LA_camada(c, "desd9", ts, { cor: PRETO });
      info(c, g, "Sala Téra", 0, g.Y(2), PRETO); info(c, g, "20.12.2026 · 20h", 0, g.Y(2) + 1.5 * g.u, OC); LA_fase(c, g, ES, LA_qual(ts, [LA_INT.desd9, 999]), g.X(8), g.Y(2), "right", true); },
    fases: { entrada: 45, espera: 72, saida: 224 } },
  /* o totem, 9:16: a Luz no alto (a vertical, 6 campos), a explosão de luz da Sala de LED embaixo, a frase e a fase no pé */
  luz_9x16: { W: 1080, H: 1920, f: 120, N: 210,
    async quadro(c, g, i, t) { c.fillStyle = PRETO; c.fillRect(0, 0, g.W, g.H); LA_deriva(c, LA_LEDLUZ, 0, g.Y(5), g.W, g.H - g.Y(5), t, 7, .8);
      const v = c.createLinearGradient(0, g.Y(5), 0, g.Y(6.75)); v.addColorStop(0, "rgba(10,10,10,1)"); v.addColorStop(1, "rgba(10,10,10,0)"); c.fillStyle = v; c.fillRect(0, g.Y(5) - 1, g.W, g.Y(6.75) - g.Y(5) + 1);
      LA_veuDe(c, g.Y(11), g.H, g.W, .86);
      const ts = (i + 90) % 210; await LA_camada(c, "luz9", ts, { y: g.Y(.5) - g.Y(5.5) });
      LA_titulo(c, g, "Espetáculos multidimensionais", g.X(0), g.Y(14), 8 * g.f, 4 * g.u, CAL, null, t);
      infoB(c, g, "Sala Téra", 0, g.Y(15), CAL); LA_fase(c, g, ESA, LA_qual(ts / LA_FPS, [1.35, 5.15]), g.X(8), g.Y(15), "right", false, true); },
    fases: { entrada: 150, espera: 0, saida: 75 } },
  /* o post de lançamento, 4:5, claro: os Pontos · crescimento em preto sobre o Cal (a vertical, 5 campos, no meio); a frase entra quando a logo fecha */
  pontos_4x5: { W: 1080, H: 1350, f: 135, N: 255,
    async quadro(c, g, i, t) { c.fillStyle = CAL; c.fillRect(0, 0, g.W, g.H); const ts = Math.max(0, Math.min(170, i - 12)), s = 5 * g.f / 800;
      await LA_camada(c, "pont9", ts, { s, x: g.X(0) - 140 * s, y: g.Y(2.5) - 713 * s, cor: PRETO });
      info(c, g, "Sala Téra", 0, g.Y(0), PRETO); LA_fase(c, g, ES, LA_qual(ts, [LA_INT.pont9, 999]), g.X(7), g.Y(0), "right", true);
      LA_titulo(c, g, "Um lugar para espetáculos que ainda não existem.", g.X(0), g.Y(9), 7 * g.f, 3 * g.u, PRETO, (LA_INT.pont9 + 12) / LA_FPS + .4, t); },
    fases: { entrada: 52, espera: 112, saida: 254 } },
  /* a passagem entre dois posts do carrossel, 4:5: o Acento · Abre como saiu do script (o preto virou o Cal; o número da lâmina no canto) */
  acento_4x5: { W: 1080, H: 1350, f: 135, N: 318,
    async quadro(c, g, i, t) { c.drawImage(await LA_pega(LA_q("acento45", i, "jpg")), 0, 0); },
    fases: { entrada: 45, espera: 112, saida: 250 } },
  /* as telas em espera, 16:9: a Logo pelo espaço, só a logo, no preto; a informação nos cantos */
  espaco_16x9: { W: 1920, H: 1080, f: 120, N: 384,
    async quadro(c, g, i, t) { c.fillStyle = PRETO; c.fillRect(0, 0, g.W, g.H); const ts = (i + 210) % 384; await LA_camada(c, "esp16", ts);
      info(c, g, "Sala Téra", 0, g.Y(0), CAL); LA_fase(c, g, ESA, LA_qual(ts / LA_FPS, [3, 9.6]), g.X(15), g.Y(0), "right", false);
      infoB(c, g, "Casa Bradesco · Rua Itapeva, 538", 0, g.Y(8), CAL); infoB(c, g, "@terasaopaulo", 15, g.Y(8), CAL, "right"); },
    fases: { entrada: 222, espera: 0, saida: 130 } },
  /* o OOH digital, 16:9: a Revelação pela luz; depois que a luz passa, a frase sobe e a data aparece */
  revelacao_16x9: { W: 1920, H: 1080, f: 120, N: 270,
    async quadro(c, g, i, t) { c.fillStyle = PRETO; c.fillRect(0, 0, g.W, g.H); const ts = Math.min(i, 215); await LA_camada(c, "rev16", ts);
      info(c, g, "Sala Téra", 0, g.Y(0), CAL); LA_fase(c, g, ES, LA_qual(ts, [LA_INT.rev16, 999]), g.X(15), g.Y(0), "right", false);
      LA_titulo(c, g, "Espetáculos multidimensionais", g.X(0), g.Y(7), 10 * g.f, 3 * g.u, CAL, 4.2, t);
      c.save(); c.globalAlpha = LA_ent(t, 4.9); infoB(c, g, "20.12.2026 · 20h", 0, g.Y(8), CAL); c.restore(); infoB(c, g, "Casa Bradesco · Rua Itapeva, 538", 15, g.Y(8), CAL, "right"); },
    fases: { entrada: 70, espera: 120, saida: 269 } },
};
/* 11/12: os cartazes da logo, um por animação da p. 10, no formato A (1080 × 1527, o dos cartazes). O fundo é uma cena do gerador
   (127.0.0.1:8766), sem transição, parada; a logo no meio, a data no alto e o serviço no pé. Na cena clara, a logo preta; na escura, a branca.
   As camadas: camadas.mjs (assinA, luzA, desdA em 4:5, postas no meio; revA, espA, acentoA já no formato A) e chave.py (apar9, 9:16, no meio) */
const LA_CZ = { W: 1080, H: 1527, f: 135 };
async function LA_cartaz(c, g, cena, claro, logo) { const im = await LA_pega(`/fundo/cartaz/${cena}.jpg`); if (!im) throw new Error("sem a cena " + cena);
  c.drawImage(im, 0, 0, g.W, g.H); const cor = claro ? "247,247,245" : "10,10,10";
  if (!claro) { c.fillStyle = "rgba(10,10,10,.22)"; c.fillRect(0, 0, g.W, g.H); }
  LA_veuTopo(c, g.Y(2), g.W, .55, cor); LA_veuDe(c, g.Y(8), g.H, g.W, .7, cor);
  await logo(); const tinta = claro ? PRETO : CAL;
  info(c, g, "20.12.2026 · 20h · 120min", 0, g.Y(0), tinta);
  infoB(c, g, "Casa Bradesco · Rua Itapeva, 538", 0, g.Y(g.ny), tinta); infoB(c, g, "@terasaopaulo", g.nx, g.Y(g.ny), tinta, "right"); }
const LA_C4 = (1527 - 1350) / 2, LA_C9 = (1527 - 1920) / 2;   // as camadas de 4:5 e de 9:16 no meio do cartaz
Object.assign(LA, {
  cartaz_assinatura: { ...LA_CZ, N: 384, fases: {},
    async quadro(c, g, i) { await LA_cartaz(c, g, "assinatura", true, () => LA_camada(c, "assinA", (i + 192) % 384, { y: LA_C4, cor: PRETO })); } },
  cartaz_aparecimento: { ...LA_CZ, N: 225, fases: {},
    async quadro(c, g, i) { await LA_cartaz(c, g, "aparecimento", true, () => LA_camada(c, "apar9", Math.max(0, Math.min(107, i - 15)), { y: LA_C9, cor: PRETO })); } },
  cartaz_desdobra: { ...LA_CZ, N: 225, fases: {},
    async quadro(c, g, i) { await LA_cartaz(c, g, "desdobra", false, () => LA_camada(c, "desdA", Math.max(0, Math.min(125, i - 15)), { y: LA_C4 }));   /* 11/12: no Subsolo, sem o Cal */ } },
  /* o Acento: as duas lâminas são a mesma cena, no Cal e no Subsolo, com os títulos da animação; sem texto por cima */
  cartaz_acento: { ...LA_CZ, N: 318, fases: {},
    async quadro(c, g, i) { const im = await LA_pega(LA_q("acentoE", (i + 76) % 318, "jpg"));   /* 11/12: as duas lâminas no Subsolo */ c.drawImage(im, 0, 0); } },
  cartaz_luz: { ...LA_CZ, N: 210, fases: {},
    async quadro(c, g, i) { await LA_cartaz(c, g, "luz", false, () => LA_camada(c, "luzA", (i + LA_INT.luzA) % 210, { y: LA_C4 })); } },
  cartaz_espaco: { ...LA_CZ, N: 384, fases: {},
    async quadro(c, g, i) { await LA_cartaz(c, g, "espaco", false, () => LA_camada(c, "espA", (i + 193) % 384)); } },
  cartaz_revelacao: { ...LA_CZ, N: 276, fases: {},
    async quadro(c, g, i) { await LA_cartaz(c, g, "revelacao", false, () => LA_camada(c, "revA", Math.min(i, 215))); } },
});
const [LA_k, LA_c] = (() => { const k = document.createElement("canvas"); return [k, k.getContext("2d")]; })();
window.LA_PECAS = () => JSON.stringify(Object.fromEntries(Object.entries(LA).map(([n, p]) => [n, { W: p.W, H: p.H, N: p.N, fases: p.fases }])));
window.LA_QUADRO = async (nome, i) => { const P = LA[nome], g = G(P.W, P.H, P.f); if (LA_k.width !== P.W || LA_k.height !== P.H) { LA_k.width = P.W; LA_k.height = P.H; }
  const c = LA_c; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; await P.quadro(c, g, i, i / LA_FPS); return LA_k.toDataURL("image/jpeg", .94); };
/* quando a logo fica inteira nas animações que só entram (das coberturas): o primeiro quadro a partir do qual ela fica igual ao último */
window.LA_PRONTA = (async () => { { const a = await (await fetch("/camada/luzA/cobertura.json")).json(); let k = 0; a.forEach((v, j) => { if (v >= a[k] - 1e-9) k = j; }); LA_INT.luzA = (k + 1) % a.length; } for (const n of ["apar9", "pont9", "desd9", "rev16"]) { const a = await (await fetch(`/camada/${n}/cobertura.json`)).json(), f = a[a.length - 1]; let j = a.length - 1; while (j > 0 && Math.abs(a[j - 1] - f) <= .015 * f) j--; LA_INT[n] = j; }
  LA.desdobra_9x16.fases.espera = LA_INT.desd9 + 15 + 12; LA.pontos_4x5.fases.espera = LA_INT.pont9 + 12 + 6;
  await Promise.all([MAT[2].decode(), LA_LEDLUZ.decode(), LA_CAL2.decode()]); window.LA_OK = true; return true; })();
