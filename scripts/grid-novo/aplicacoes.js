/* As aplicações no sistema oficial (09/12, pedido do cliente: "reinventar os mockups"; plano completo, itens E, F e G).
   O conjunto inteiro de aplicações (as 26 peças de 30/11, as composições das apresentações e as dez aprovadas em 03/09)
   refeito com o que vale hoje: o grid de campos, a margem de meio campo, a logo oficial em 5 × 1, 10 × 2 ou 2½ × ½,
   a Téra Voz e a Téra Texto, em caixa baixa e à esquerda, e só as imagens do usuário (m/: a Matéria de 09/12 e os
   enquadramentos aprovados da primeira entrega, tirados dos originais limpos por primeira.py). Roda sobre pagina.html
   (usa peca, G, LOGO, LOGOP, IMG, info, infoB, titulo, tituloTopo, textoTopo, SERV2, paragrafo, fio, escreve, VEU,
   linhaEm, TXP). Os textos são os aprovados e os marcadores das peças do grid: nada de frase nova.
   O que é tela se move (o texto entra como nas pp. 20 a 22: APL_QUADRO, APL_CAMADA); o impresso fica parado. */
const NOVAS = Object.fromEntries(["escada-0", "escada-28916", "escada-55641", "saguao-18", "led-sala", "led-luz",
  "v2-01", "v2-03", "v2-04", "v2-05", "v2-07", "v2-08", "v2-09", "v2-10", "v2-08_4x5", "v2-09_4x5",
  "saguao-cimento", "sala-burst", "escada-terra", "sala-corten", "saguao-360", "escada-cimento", "saguao-corten-v", "saguao-corten",
  "escada-0-360", "sala-cal", "saguao-objeto", "sala-faisca", "sala-canto", "cena-saguao", "cena-escada"].map(n => [n, marca(`/m/${n}.jpg`)]));
window.APL_PRONTA = () => Promise.all(Object.values(NOVAS).map(i => i.decode())).then(() => true);
/* a imagem cobre o retângulo, com o ponto (fx, fy) da imagem no centro quando houver sobra */
function cobreN(c, nome, x, y, w, h, fx = .5, fy = .5) { const im = NOVAS[nome], r = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / r, sh = h / r;
  const sx = lim(fx * im.naturalWidth - sw / 2, 0, im.naturalWidth - sw), sy = lim(fy * im.naturalHeight - sh / 2, 0, im.naturalHeight - sh); c.drawImage(im, sx, sy, sw, sh, x, y, w, h); }
/* a imagem inteira, no tamanho dado (o fragmento do saguão sobre o Subsolo) */
function poeN(c, nome, x, y, w, h) { c.drawImage(NOVAS[nome], x, y, w, h); }
/* os véus: o de cima (a logo e a informação no alto), o do meio (a logo no centro) e o da esquerda (o texto à esquerda) */
const veuTopo = (c, y1, W, a) => { const v = c.createLinearGradient(0, 0, 0, y1); v.addColorStop(0, `rgba(10,10,10,${a})`); v.addColorStop(1, "rgba(10,10,10,0)"); c.fillStyle = v; c.fillRect(0, 0, W, y1); };
const veuMeio = (c, x, y, raio, a) => { c.save(); const r = c.createRadialGradient(x, y, 0, x, y, raio); r.addColorStop(0, `rgba(10,10,10,${a})`); r.addColorStop(1, "rgba(10,10,10,0)"); c.fillStyle = r; c.fillRect(x - raio, y - raio, 2 * raio, 2 * raio); c.restore(); };
const veuEsq = (c, x1, H, a) => { const v = c.createLinearGradient(0, 0, x1, 0); v.addColorStop(0, `rgba(10,10,10,${a})`); v.addColorStop(1, "rgba(10,10,10,0)"); c.fillStyle = v; c.fillRect(0, 0, x1, H); };
const MARC = "Casa Bradesco · Rua Itapeva, 538";

/* os cartazes · proposta de 10/12 (o usuário: "os impressos precisam ter mais cara de poster"; a referência do cliente: Protopia).
   A frase é o elemento gigante, com salto de escala; a informação, pequena, espalhada pelas colunas; nenhum fio; a logo pequena e inteira.
   capLarg: o corpo que faz a linha ocupar a largura dada; voz: a linha na Téra Voz; colCabe: a coluna mais à direita (até `quer`) onde a linha cabe;
   bloco: linhas de informação empilhadas. Os textos são só os aprovados (05_frases.txt): quebrar, espaçar e mudar de escala, sem mudar palavra. */
const capLarg = (s, larg, peso = 400) => 100 * larg / medeT(s, 100, peso);
const voz = (c, s, x, base, cap, cor, peso = 400) => escreve(c, s, x, base, cap, { fam: GA, peso, cor });
const colCabe = (g, larg, quer) => Math.max(0, Math.min(quer, Math.floor((g.nx * g.f - larg) / g.f + 1e-6)));
const bloco = (c, g, linhas, i, topo, cor, al = "left") => linhas.forEach((t, j) => info(c, g, t, i, topo + j * 1.25 * g.u, cor, al));
/* cobreC: como cobreN, sem a faixa preta que algumas imagens da primeira entrega trazem na borda direita (medida em 10/12) */
const CORTE = { "v2-08": 165, "v2-08_4x5": 135, "v2-09": 28, "v2-09_4x5": 24 };
function cobreC(c, nome, x, y, w, h, fx = .5, fy = .5) { const im = NOVAS[nome], iw = im.naturalWidth - (CORTE[nome] ?? 0), ih = im.naturalHeight, r = Math.max(w / iw, h / ih), sw = w / r, sh = h / r;
  c.drawImage(im, lim(fx * iw - sw / 2, 0, iw - sw), lim(fy * ih - sh / 2, 0, ih - sh), sw, sh, x, y, w, h); }
const meia = (c, x, w, H, fn) => { c.save(); c.beginPath(); c.rect(x, 0, w, H); c.clip(); fn(); c.restore(); };

/* o post das apresentações (10/12: cada post com uma frase aprovada diferente, pedido do usuário): a logo pequena no alto; a data, a hora e a sala em três colunas; o título embaixo */
/* o título comum dos posts do site: começa em 5u e desce até a palavra mais larga das quatro frases caber em 7 campos */
const CAP_POSTS_SITE = () => { const u = 135 / 6, F = ["Da matéria à luz.", "Uma sala que muda a cada projeto.", "A luz é a possibilidade.", "Espetáculos multidimensionais."];
  return Math.min(...F.map(t => linhasT(t, 7 * 135, 5 * u, u).cap)) / u; };
function post(nome, fx, fy, veu = .88, H = 1350, frase = "Da matéria à luz.", cap = 5, lugar = "Sala Téra") {   /* 11/12: nos posts do manual, a duração no lugar da sala (a primeira entrega segue como foi aprovada) */ const [k, c, g] = peca(1080, H, 135, PRETO), fim = g.Y(g.ny); cobreN(c, nome, 0, 0, 1080, H, fx, fy); veuTopo(c, g.Y(1.5), 1080, .45); VEU(c, fim - 4.5 * g.f, H, 1080, veu);
  LOGOP(c, g, 0, 0, "b"); info(c, g, "@terasaopaulo", 7, g.Y(0), CAL, "right");
  const topo = titulo(c, frase, g.X(0), fim, 7 * g.f, cap * g.u, g.u, CAL), b = topo - g.f / 2;
  [["20.12.2026", 0], ["20h", 3], [lugar, 5]].forEach(([t, i]) => infoB(c, g, t, i, b, CAL)); return [k, g]; }
/* o post da primeira entrega (as aprovadas v2-08 a 10): a coluna de informação à esquerda e o título embaixo, à direita
   da coluna, como nas aprovadas; no grid novo, tudo alinhado à esquerda e em caixa baixa */
function postColuna(nome, fx, fy, veu = .9, H = 1080) { const [k, c, g] = peca(1080, H, 135, PRETO), fim = g.Y(g.ny); cobreN(c, nome, 0, 0, 1080, H, fx, fy); veuTopo(c, g.Y(1.5), 1080, .5); VEU(c, fim - 4 * g.f, H, 1080, veu);
  LOGOP(c, g, 0, 0, "b"); info(c, g, "@terasaopaulo", 7, g.Y(0), CAL, "right");
  [["20.12.2026", 2], ["20h", 1], ["Sala Téra", 0]].forEach(([t, j]) => infoB(c, g, t, 0, fim - j * 1.5 * g.u, CAL));
  titulo(c, "Da matéria à luz.", g.X(2.5), fim, 4.5 * g.f, 3.5 * g.u, g.u, CAL); return [k, g]; }
/* o story: a imagem cheia, a logo e o texto entre as faixas que o aplicativo cobre (14% em cima, 35% embaixo) */
function story(nome, fx, fy, frase, linha) { const [k, c, g] = peca(1080, 1920, 120, PRETO); cobreN(c, nome, 0, 0, 1080, 1920, fx, fy); veuTopo(c, g.Y(4), 1080, .55); VEU(c, g.Y(4), 1920, 1080, .9);
  LOGO(c, g, 0, 2, 5, "b"); const topo = titulo(c, frase, g.X(0), g.Y(9.75), 8 * g.f, 5 * g.u, g.u, CAL); infoB(c, g, linha, 0, topo - g.f / 2, CAL); return [k, g]; }

const APL = {
  /* ---------------- as telas ---------------- */
  /* a tela 16:9: a imagem cheia, a logo em 5 × 1 no centro, a informação nos quatro cantos */
  "tela-escada"() { const [k, c, g] = peca(1920, 1080, 120, PRETO); cobreN(c, "saguao-cimento", 0, 0, 1920, 1080, .5, .42); veuTopo(c, g.Y(2), 1920, .5); VEU(c, g.Y(5), 1080, 1920, .6); veuMeio(c, 960, 540, 760, .42);
    LOGO(c, g, 5, 3.5, 5, "b"); info(c, g, "Sala Téra", 0, g.Y(0), CAL); info(c, g, "Da matéria à luz.", 15, g.Y(0), CAL, "right");
    infoB(c, g, MARC, 0, g.Y(8), CAL); infoB(c, g, "@terasaopaulo", 15, g.Y(8), CAL, "right"); return [k, g]; },
  /* o elemento sozinho, na tela: o fragmento do saguão sobre o Subsolo (no vídeo, girando), a logo à esquerda, na linha */
  "tela-elemento"() { const [k, c, g] = peca(1920, 1080, 120, PRETO), h = 1080 * 1.06, w = h * 1080 / 1350; poeN(c, "saguao-18", 1920 - w + 40, (1080 - h) / 2 - 10, w, h);
    LOGO(c, g, 0, 6, 5, "b"); info(c, g, "Sala Téra", 0, g.Y(0), CAL); info(c, g, "20.12.2026 · 20h", 15, g.Y(0), CAL, "right");
    infoB(c, g, "Entrada", 0, g.Y(8), CINZA); infoB(c, g, MARC, 15, g.Y(8), CAL, "right"); return [k, g]; },
  /* a Tela 1 (32 × 17 módulos), em evento: a imagem da primeira entrega cheia, a logo no alto, o nome do espetáculo no pé */
  "tela1-evento"() { const W = 1920, H = 1020, [k, c, g] = peca(W, H, 120, PRETO), fim = g.Y(7.5); cobreN(c, "sala-canto", 0, 0, W, H, .5, .5); veuTopo(c, g.Y(2.5), W, .6); VEU(c, g.Y(3.5), H, W, .85);
    LOGO(c, g, 0, 0, 5, "b"); info(c, g, "20.12.2026 · 20h", 15, g.Y(0), CAL, "right");
    titulo(c, "Linguagens.", g.X(0), fim, 10 * g.f, 6 * g.u, g.u, CAL); infoB(c, g, MARC, 15, fim, CAL, "right"); return [k, g]; },
  /* a Tela 1 em repouso: a logo grande (10 × 2 campos) no centro, sobre as dobras da primeira entrega */
  "tela1-repouso"() { const W = 1920, H = 1020, [k, c, g] = peca(W, H, 120, PRETO), fim = g.Y(7.5); cobreN(c, "v2-04", 0, 0, W, H, .5, .5); veuMeio(c, W / 2, H / 2, 900, .55); VEU(c, g.Y(5), H, W, .6);
    LOGO(c, g, 2.5, 2.75, 10, "b"); infoB(c, g, "Espetáculos multidimensionais", 0, fim, CAL); infoB(c, g, "Sala Téra", 15, fim, CAL, "right"); return [k, g]; },
  /* ---------------- o espaço ---------------- */
  /* o totem 9:16: a escada cheia, a logo em 5 × 1 no meio (em meio campo) */
  "totem-escada"() { const [k, c, g] = peca(1080, 1920, 120, PRETO); cobreN(c, "escada-terra", 0, 0, 1080, 1920, .42, .5); veuTopo(c, g.Y(3), 1080, .5); VEU(c, g.Y(11), 1920, 1080, .7); veuMeio(c, 540, 960, 620, .45);
    LOGO(c, g, 1.5, 7, 5, "b"); info(c, g, "Sala Téra", 0, g.Y(0), CAL); info(c, g, "20.12.2026 · 20h", 8, g.Y(0), CAL, "right");
    infoB(c, g, MARC, 0, g.Y(15), CAL); return [k, g]; },
  /* o totem da sala: a Sala de LED no escuro (no vídeo, a luz varre a sala), a logo no alto, sobre o preto da própria imagem */
  "totem-sala"() { const [k, c, g] = peca(1080, 1920, 120, PRETO); cobreN(c, "sala-corten", 0, g.Y(3), 1080, 1920 - g.Y(3), .5, .62); veuTopo(c, g.Y(4.5), 1080, 1); VEU(c, g.Y(11), 1920, 1080, .75);
    LOGO(c, g, 0, 1, 5, "b"); info(c, g, "Sala Téra", 0, g.Y(0), CINZA); info(c, g, "20.12.2026 · 20h", 8, g.Y(0), CAL, "right");
    titulo(c, "Espetáculos multidimensionais", g.X(0), g.Y(14), 8 * g.f, 4 * g.u, g.u, CAL); infoB(c, g, MARC, 0, g.Y(15), CAL); return [k, g]; },
  /* o totem do saguão: o fragmento inteiro no meio (no vídeo, girando), a logo no alto e a frase do cliente no pé */
  "totem-saguao"() { const [k, c, g] = peca(1080, 1920, 120, PRETO); poeN(c, "escada-0", 0, 285, 1080, 1350);
    LOGO(c, g, 0, 1, 5, "b"); info(c, g, "Sala Téra", 0, g.Y(0), CINZA); info(c, g, "Saguão", 8, g.Y(0), CAL, "right");
    titulo(c, "Um lugar para espetáculos que ainda não existem.", g.X(0), g.Y(14), 8 * g.f, 3 * g.u, g.u, CAL); infoB(c, g, MARC, 0, g.Y(15), CAL); return [k, g]; },
  /* a placa de sinalização: o Subsolo, a logo pequena, o nome da sala na Téra Voz e a seta */
  placa() { const W = 1620, H = 540, [k, c, g] = peca(W, H, 135, PRETO); LOGOP(c, g, 0, 0, "b"); info(c, g, "Subsolo", 11, g.Y(0), CINZA, "right");
    titulo(c, "Sala Téra", g.X(0), g.Y(3), 8 * g.f, 6 * g.u, g.u, CAL); escreve(c, "→", g.X(11), g.Y(3), 6 * g.u, { fam: GA, peso: 400, cor: CAL, alinha: "right" }); return [k, g]; },
  /* a sinalização direcional: uma linha de um campo por destino, com o fio em cima e a seta na margem da direita */
  direcional() { const W = 1620, H = 540, [k, c, g] = peca(W, H, 135, PRETO); LOGOP(c, g, 0, 0, "b"); info(c, g, "Subsolo", 11, g.Y(0), CINZA, "right");
    [["Sala Téra", "→"], ["Saída", "←"]].forEach(([t, s], i) => { const y = g.Y(1 + i), b = y + g.f / 2 + 1.5 * g.u; fio(c, g, g.X(0), g.X(11), y, CAL, .35);
      escreve(c, t, g.X(0), b, 3 * g.u, { fam: GA, peso: 500, cor: CAL }); escreve(c, s, g.X(11), b, 3 * g.u, { fam: GA, peso: 400, cor: CAL, alinha: "right" }); }); return [k, g]; },
  /* o letreiro da fachada: a logo em 5 × 1 e o endereço na linha de base dela */
  fachada() { const W = 1620, H = 405, [k, c, g] = peca(W, H, 135, PRETO); LOGO(c, g, 0, .5, 5, "b"); infoB(c, g, MARC, 11, g.Y(1.5), CAL, "right"); return [k, g]; },
  /* o backdrop: a logo pequena repetida no Subsolo, em fileiras alternadas, inteira e dentro da margem */
  backdrop() { const W = 1620, H = 1080, [k, c, g] = peca(W, H, 135, PRETO);
    for (let j = 0; j < 7; j++) (j % 2 ? [2.25, 6.25] : [.25, 4.25, 8.25]).forEach(i => LOGOP(c, g, i, j + .25, "b")); return [k, g]; },
  /* ---------------- as redes ---------------- */
  /* os posts 4:5, sobre as imagens que enchem a peça (no Instagram, nunca o fundo preto) */
  "post-escada"() { return post("saguao-360", .5, .5, .88, 1350, "Da matéria à luz.", 5, "120min"); },
  "post-dobras"() { return post("cena-saguao", .5, .5, .9, 1350, "Uma sala que\nmuda a cada\nprojeto", 4, "120min"); },
  "post-luz"() { return post("saguao-corten-v", .5, .5, .92, 1350, "A luz é a possibilidade", 5, "120min"); },
  "post-sala"() { return post("cena-escada", .5, .35, .9, 1350, "Espetáculos multidimensionais", 5, "120min"); },
  /* os mesmos em 1:1 */
  /* 11/12: os quatro posts da p. 35 no manual digital, cada um com a sua imagem e o título num tamanho só
     (o maior em que as quatro frases cabem sem quebrar palavra); o PDF segue com post-escada a post-sala */
  "posts-site-materia"() { return post("saguao-360", .5, .5, .88, 1350, "Da matéria à luz.", CAP_POSTS_SITE(), "120min"); },
  "posts-site-sala"() { return post("cena-saguao", .5, .5, .9, 1350, "Uma sala que\nmuda a cada\nprojeto.", CAP_POSTS_SITE(), "120min"); },
  "posts-site-luz"() { return post("saguao-corten-v", .5, .5, .92, 1350, "A luz é a possibilidade.", CAP_POSTS_SITE(), "120min"); },
  "posts-site-espetaculos"() { return post("cena-escada", .5, .35, .9, 1350, "Espetáculos multidimensionais.", CAP_POSTS_SITE(), "120min"); },
  "post-escada-1x1"() { return post("saguao-360", .5, .5, .88, 1080, "Da luz à matéria.", 5, "120min"); },
  "post-luz-1x1"() { return post("saguao-corten-v", .5, .5, .92, 1080, "A terra saiu.\nNo lugar dela,\nentrou luz.", 4, "120min"); },
  /* a primeira entrega: as quatro composições quadradas aprovadas em 03/09, com a logo oficial */
  "primeira-v2-07"() { return post("v2-07", .5, .5, .85, 1080); },
  "primeira-v2-08"() { return postColuna("v2-08", .5, .5, .85); },
  "primeira-v2-09"() { return postColuna("v2-09", .5, .5, .92); },
  "primeira-v2-10"() { return postColuna("v2-10", .5, .5, .9); },
  "primeira-v2-08-4x5"() { return postColuna("v2-08_4x5", .5, .5, .85, 1350); },
  "primeira-v2-09-4x5"() { return postColuna("v2-09_4x5", .5, .5, .92, 1350); },
  /* os stories */
  "story-luz"() { return story("saguao-cimento", .5, .5, "Tempo.", "20.12.2026 · 20h · 75min"); },
  "story-dobras"() { return story("sala-faisca", .5, .5, "Espetáculos multidimensionais", "Sala Téra"); },
  "story-frase"() { const [k, c, g] = peca(1080, 1920, 120, CAL); LOGO(c, g, 0, 2, 5, "p");
    tituloTopo(c, g, "Um lugar para espetáculos que ainda não existem.", 0, g.Y(3.5), 4 * g.u, 8 * g.f, PRETO); IMG(c, g, 2, 0, 7.5, 6); return [k, g]; },
  /* a capa de vídeo: a sala em profundidade, o nome grande no pé */
  "capa-video"() { const [k, c, g] = peca(1920, 1080, 120, PRETO); cobreN(c, "v2-05", 0, 0, 1920, 1080); veuTopo(c, g.Y(2), 1920, .5); VEU(c, g.Y(3), 1080, 1920, .8);
    LOGOP(c, g, 0, 0, "b"); info(c, g, "20.12.2026 · 20h", 15, g.Y(0), CAL, "right"); titulo(c, "Estados.", g.X(0), g.Y(8), 12 * g.f, 6 * g.u, g.u, CAL); return [k, g]; },
  /* ---------------- os impressos ---------------- */
  /* o cartaz, em A (1 : √2): a imagem até a borda, o véu, a logo no alto; o texto de baixo para cima */
  cartaz() { const W = 1080, H = 1527, [k, c, g] = peca(W, H, 135, PRETO); cobreN(c, "sala-cal", 0, 0, W, H, .5, .5); veuTopo(c, g.Y(2), W, .8); VEU(c, g.Y(4), H, W, .96); LOGO(c, g, 0, 0, 5, "b");
    info(c, g, "20.12.2026 · 20h", 7, g.Y(0), CAL, "right");
    let t = SERV2(c, g, g.Y(10), CAL, CINZA); t = paragrafo(c, TXT, g.X(0), t - g.f / 2, 5 * g.f, g.u, CAL); titulo(c, "Sentidos.", g.X(0), t - g.f / 2, 7 * g.f, 5 * g.u, g.u, CAL); return [k, g]; },
  /* ---- os cartazes · proposta de 10/12 (ver capLarg) ---- */
  /* Escala: a imagem do rosa e do verde até a borda; a informação pequena nas colunas; a frase na largura toda, cada linha no seu corpo */
  "cartaz-escala"() { const W = 1080, H = 1527, [k, c, g] = peca(W, H, 135, PRETO); cobreC(c, "v2-09_4x5", 0, 0, W, H, .5, .45); veuTopo(c, g.Y(3.5), W, .85); VEU(c, g.Y(5.5), H, W, .92);
    LOGOP(c, g, 0, 0, "b"); bloco(c, g, ["20.12.2026", "20h", "Sala Téra"], 4, g.Y(0), CAL); info(c, g, "@terasaopaulo", 7, g.Y(0), CAL, "right");
    bloco(c, g, ["Nome do espetáculo", "Nome do artista"], 0, g.Y(1.25), CAL); bloco(c, g, ["Casa Bradesco", "Rua Itapeva, 538", "Entrada gratuita"], 4, g.Y(1.25), CAL);
    const L = 7 * g.f, c1 = capLarg("Espetáculos", L), c2 = capLarg("multidimensionais", L), b2 = g.Y(10), b1 = b2 - 1.25 * c2 - .4 * c1;
    voz(c, "Espetáculos", g.X(0), b1, c1, CAL); voz(c, "multidimensionais", g.X(0), b2, c2, CAL); return [k, g]; },
  /* Quebra: só o Cal e a frase, linha a linha em colunas diferentes do grid; o serviço no pé */
  "cartaz-quebra"() { const W = 1080, H = 1527, [k, c, g] = peca(W, H, 135, CAL); LOGOP(c, g, 0, 0, "p"); bloco(c, g, ["20.12.2026 · 20h", "120min"], 7, g.Y(0), OC, "right");   /* 11/12: a duração no lugar da sala */
    const LS = ["Um lugar", "para", "espetáculos", "que ainda", "não existem."], QUER = [0, 4, 1, 2, 1], cap = .85 * capLarg("espetáculos", 7 * g.f), ent = 1.4 * cap;
    LS.forEach((s, i) => voz(c, s, g.X(colCabe(g, medeT(s, cap, 400), QUER[i])), g.Y(1.75) + cap + i * ent, cap, PRETO));
    cobreC(c, "v2-09", 0, g.Y(7.5), W, 1.25 * g.f, .5, .35); SERV2(c, g, g.Y(10), PRETO, OC); return [k, g]; },
  /* Da matéria à luz: a frase atravessa do Cal para a imagem; a mesma linha, preta no papel e clara na luz */
  "cartaz-materia-luz"() { const W = 1080, H = 1527, [k, c, g] = peca(W, H, 135, CAL), xm = g.X(3.5); cobreN(c, "led-luz", xm, 0, W - xm, H, .6, .5);
    meia(c, xm, W - xm, H, () => { veuTopo(c, g.Y(2), W, .5); VEU(c, g.Y(8), H, W, .7); });
    const cap = capLarg("Da matéria", 7 * g.f), b1 = g.Y(5.25), b2 = b1 + 1.4 * cap, frase = cor => { voz(c, "Da matéria", g.X(0), b1, cap, cor); voz(c, "à luz.", g.X(0), b2, cap, cor); };
    meia(c, 0, xm, H, () => frase(PRETO)); meia(c, xm, W - xm, H, () => frase(CAL));
    LOGOP(c, g, 0, 0, "p"); bloco(c, g, ["20.12.2026 · 20h", "Sala Téra"], 7, g.Y(0), CAL, "right");
    bloco(c, g, ["Casa Bradesco", "Rua Itapeva, 538", "Entrada gratuita"], 0, g.Y(9.5) - 1.75 * g.u, PRETO); infoB(c, g, "@terasaopaulo", 7, g.Y(10), CAL, "right"); return [k, g]; },
  /* A luz: a primeira metade da frase gigante no alto, o resto pequeno embaixo; a explosão de luz no meio */
  "cartaz-luz"() { const W = 1080, H = 1527, [k, c, g] = peca(W, H, 135, PRETO); cobreN(c, "led-luz", 0, 0, W, H, .62, .55); veuTopo(c, g.Y(4.5), W, .85); VEU(c, g.Y(6), H, W, .94);
    LOGOP(c, g, 0, 0, "b"); info(c, g, "20.12.2026 · 20h", 7, g.Y(0), CAL, "right");
    const cap = capLarg("A luz", 7 * g.f); voz(c, "A luz", g.X(0), g.Y(1) + cap, cap, CAL);
    voz(c, "é a possibilidade", g.X(0), g.Y(8), 3 * g.u, CAL); SERV2(c, g, g.Y(10), CAL, CINZA); return [k, g]; },
  /* Semana: a programação sem fios; o dia é o tamanho, a hora e o espetáculo ao lado. 11/12: no Cal (o Cimento é só acento), e cada registro numa cor só, alternando Subsolo e Subsolo a 60% */
  "cartaz-semana"() { const W = 1080, H = 1527, [k, c, g] = peca(W, H, 135, CAL); LOGOP(c, g, 0, 0, "p"); info(c, g, "Esta semana", 7, g.Y(0), PRETO, "right");
    const cap = capLarg("Domingo", 4 * g.f), x2 = g.X(4.5);
    PROG.forEach(([q, o, n], i) => { const [dia, hora] = q.split(" · "), b = g.Y(1.5 + i * 1.9) + cap, t = TOM_LINHA(i, false); voz(c, dia, g.X(0), b, cap, t); voz(c, hora, x2, b, .5 * cap, t);
      infoB(c, g, o, 4.5, b + 1.5 * g.u, t); infoB(c, g, n, 4.5, b + 2.75 * g.u, t); });
    SERV2(c, g, g.Y(10), PRETO, OC); return [k, g]; },
  /* Nome: o cartaz de um espetáculo; o nome quebrado pelas colunas, na largura toda */
  "cartaz-nome"() { const W = 1080, H = 1527, [k, c, g] = peca(W, H, 135, PRETO); cobreC(c, "v2-08_4x5", 0, 0, W, H, .5, .4); veuTopo(c, g.Y(2), W, .6); VEU(c, g.Y(3.5), H, W, .92);
    LOGOP(c, g, 0, 0, "b"); bloco(c, g, ["20.12.2026", "20h · Sala Téra"], 7, g.Y(0), CAL, "right");
    const cap = capLarg("espetáculo", 7 * g.f), ent = 1.3 * cap, b3 = g.Y(8.25), LS = [["Nome", 0], ["do", 5], ["espetáculo", 0]];
    LS.forEach(([s, q], i) => voz(c, s, g.X(colCabe(g, medeT(s, cap, 400), q)), b3 - (2 - i) * ent, cap, CAL));
    infoB(c, g, "Nome do artista", 0, b3 + 2 * g.u, CAL); SERV2(c, g, g.Y(10), CAL, CINZA); return [k, g]; },
  /* o programa, capa: a imagem em cima com a logo, o título da temporada no Cal */
  "programa-capa"() { const W = 1080, H = 1527, [k, c, g] = peca(W, H, 135, CAL); cobreN(c, "saguao-objeto", 0, 0, W, g.Y(6), .5, .45); veuTopo(c, g.Y(2), W, .55); LOGO(c, g, 0, 0, 5, "b");
    info(c, g, "Programação", 0, g.Y(6.5), OC); tituloTopo(c, g, "Espetáculos multidimensionais", 0, g.Y(7), 5 * g.u, 7 * g.f, PRETO);
    infoB(c, g, MARC, 0, g.Y(10), PRETO); infoB(c, g, "@terasaopaulo", 7, g.Y(10), OC, "right"); return [k, g]; },
  /* o programa, verso: a semana em linhas de meio campo e o serviço no pé */
  "programa-verso"() { const W = 1080, H = 1527, [k, c, g] = peca(W, H, 135, CAL); LOGOP(c, g, 0, 0, "p"); info(c, g, "Programação", 7, g.Y(0), OC, "right");
    tituloTopo(c, g, "Esta semana", 0, g.Y(1.5), 4 * g.u, 7 * g.f, PRETO);
    PROG.forEach(([q, o, n], i) => { const y = g.Y(3.5 + i * .75), b = y + g.f / 4 + .75 * g.u; fio(c, g, g.X(0), g.X(7), y, PRETO, .3); const t = TOM_LINHA(i, false); escreve(c, q, g.X(0), b, g.u, { cor: t }); escreve(c, o, g.X(2.5), b, g.u, { cor: t, fam: GA, peso: 500 }); escreve(c, n, g.X(7), b, g.u, { cor: t, alinha: "right" }); });
    fio(c, g, g.X(0), g.X(7), g.Y(6.5), PRETO, .3); SERV2(c, g, g.Y(10), PRETO, OC); return [k, g]; },
  /* 11/12: o programa no formato do estudo do usuário (o folheto dobrado), com as mesmas peças da capa e do verso.
     A capa em DL (1080 × 2295, 7 × 16 campos): a imagem até 9½ campos, a logo em cima, o título e o serviço embaixo */
  "programa-capa-dl"() { const W = 1080, H = 2295, [k, c, g] = peca(W, H, 135, CAL); cobreN(c, "saguao-objeto", 0, 0, W, g.Y(9.5), .5, .45); veuTopo(c, g.Y(3), W, .55); LOGO(c, g, 0, 0, 5, "b");
    info(c, g, "Programação", 0, g.Y(10), OC); tituloTopo(c, g, "Espetáculos multidimensionais", 0, g.Y(10.5), 5 * g.u, 7 * g.f, PRETO);
    infoB(c, g, MARC, 0, g.Y(16), PRETO); infoB(c, g, "@terasaopaulo", 7, g.Y(16), OC, "right"); return [k, g]; },
  /* o programa aberto (1620 × 1350, 11 × 9 campos): "Esta semana" na dobra da esquerda; as linhas da semana e o serviço nos sete campos da direita, como no verso */
  "programa-aberto"() { const W = 1620, H = 1350, [k, c, g] = peca(W, H, 135, CAL); LOGOP(c, g, 0, 0, "p"); info(c, g, "Programação", 11, g.Y(0), OC, "right");
    tituloTopo(c, g, "Esta semana", 0, g.Y(1.5), 4 * g.u, 3.5 * g.f, PRETO);
    PROG.forEach(([q, o, n], i) => { const y = g.Y(1.5 + i * .75), b = y + g.f / 4 + .75 * g.u; fio(c, g, g.X(4), g.X(11), y, PRETO, .3); const t = TOM_LINHA(i, false); escreve(c, q, g.X(4), b, g.u, { cor: t }); escreve(c, o, g.X(6.5), b, g.u, { cor: t, fam: GA, peso: 500 }); escreve(c, n, g.X(11), b, g.u, { cor: t, alinha: "right" }); });
    fio(c, g, g.X(4), g.X(11), g.Y(4.5), PRETO, .3); servico(c, g.X(4), g.Y(9), 7 * g.f, g.u, PRETO, OC); return [k, g]; },
  /* o ingresso: o Cal com a informação nas colunas do grid; o canhoto com a imagem, depois do picote */
  ingresso() { const W = 1620, H = 675, [k, c, g] = peca(W, H, 135, CAL), x8 = g.X(8);
    cobreN(c, "saguao-360", x8, 0, W - x8, H, .45, .45); const v = c.createLinearGradient(0, g.Y(1), 0, H); v.addColorStop(0, "rgba(10,10,10,0)"); v.addColorStop(1, "rgba(10,10,10,.7)"); c.fillStyle = v; c.fillRect(x8, g.Y(1), W - x8, H - g.Y(1));
    LOGOP(c, g, 0, 0, "p"); info(c, g, "Ingresso", 7.5, g.Y(0), OC, "right"); tituloTopo(c, g, "Perspectivas.", 0, g.Y(1), 3 * g.u, 7 * g.f, PRETO);
    [["Data", "20.12.2026"], ["Hora", "20h"], ["Sala", "Sala Téra"], ["Entrada", "Gratuita"]].forEach(([r, t], i) => { const x = g.X(i * 2); fio(c, g, x, x + 1.75 * g.f, g.Y(3), PRETO, .3);
      escreve(c, r, x, g.Y(3) + g.f / 4 + .75 * g.u, .75 * g.u, { cor: OC, peso: 500 }); escreve(c, t, x, g.Y(4), g.u, { cor: PRETO }); });
    c.save(); c.strokeStyle = "rgba(247,247,245,.9)"; c.setLineDash([10, 12]); c.lineWidth = 3; c.beginPath(); c.moveTo(x8, 0); c.lineTo(x8, H); c.stroke(); c.restore();
    info(c, g, "Nº 000123", 11, g.Y(0), CAL, "right"); infoB(c, g, "20.12 · 20h", 11, g.Y(4), CAL, "right"); return [k, g]; },
  /* a credencial: a imagem em cima com a logo, o nome na Téra Voz, a faixa do Subsolo embaixo */
  credencial() { const W = 945, H = 1350, [k, c, g] = peca(W, H, 135, CAL); cobreN(c, "escada-cimento", 0, 0, W, g.Y(4), .5, .5); veuTopo(c, g.Y(2), W, .5); LOGO(c, g, 0, 0, 5, "b");
    tituloTopo(c, g, "Nome\nSobrenome", 0, g.Y(4.5), 4 * g.u, 6 * g.f, PRETO); info(c, g, "Produção", 0, g.Y(6.5), OC);
    c.fillStyle = PRETO; c.fillRect(0, g.Y(7.5), W, H - g.Y(7.5)); titulo(c, "Equipe", g.X(0), g.Y(9), 4 * g.f, 3 * g.u, g.u, CAL); infoB(c, g, "20.12.2026", 6, g.Y(9), CINZA, "right"); return [k, g]; },
  /* o convite (3:2): a imagem na metade da esquerda; o convite no Cal, na da direita */
  convite() { const W = 1620, H = 1080, [k, c, g] = peca(W, H, 135, CAL); cobreN(c, "escada-terra", 0, 0, g.X(5.5), H, .5, .5);
    LOGOP(c, g, 6, 0, "p"); info(c, g, "Convite", 11, g.Y(0), OC, "right"); tituloTopo(c, g, "Perspectivas.", 6, g.Y(1.5), 4 * g.u, 5 * g.f, PRETO);
    info(c, g, "Não existe um único ponto de vista.", 6, g.Y(3.5), OC); infoB(c, g, "20.12.2026 · 20h", 6, g.Y(6) + 1.5 * g.u, PRETO); infoB(c, g, "Sala Téra", 6, g.Y(6) + 3 * g.u, PRETO); infoB(c, g, MARC, 6, g.Y(7), OC); return [k, g]; },
  /* ---------------- o digital e o institucional ---------------- */
  /* o banner do site (16 × 5 campos): a imagem cheia, o véu da esquerda, a frase do cliente */
  "banner-site"() { const W = 1920, H = 600, [k, c, g] = peca(W, H, 120, PRETO); cobreN(c, "saguao-corten", 0, 0, W, H, .5, .5); veuEsq(c, g.X(11), H, .85);
    LOGO(c, g, 0, 0, 5, "b"); titulo(c, "Um lugar para espetáculos que ainda não existem.", g.X(0), g.Y(4), 8 * g.f, 3 * g.u, g.u, CAL); infoB(c, g, "Programação →", 15, g.Y(4), CAL, "right"); return [k, g]; },
  /* o cabeçalho de e-mail (12 × 4 campos): o Cal, o título à esquerda e a imagem inteira em 3 × 2 campos */
  "email-cabecalho"() { const W = 1620, H = 540, [k, c, g] = peca(W, H, 135, CAL); LOGOP(c, g, 0, 0, "p"); const topo = titulo(c, "Esta semana", g.X(0), g.Y(3), 7 * g.f, 4 * g.u, g.u, PRETO);
    infoB(c, g, "Programação", 0, topo - g.f / 2, OC); IMG(c, g, 3, 8, 1, 3); return [k, g]; },
  /* a assinatura de e-mail: o nome, a função e o endereço; o fio; a logo em 5 × 1 */
  "email-assinatura"() { const W = 1620, H = 405, [k, c, g] = peca(W, H, 135, CAL); const base = tituloTopo(c, g, "Nome Sobrenome", 0, g.Y(0), 2 * g.u, 5 * g.f, PRETO); info(c, g, "Produção · Sala Téra", 0, base + g.f / 4, OC);
    infoB(c, g, MARC, 0, g.Y(2) - 1.5 * g.u, PRETO); infoB(c, g, "@terasaopaulo", 0, g.Y(2), PRETO);
    c.fillStyle = "rgba(10,10,10,.3)"; c.fillRect(g.X(5.5), g.Y(0), Math.max(1.5, g.u * .06), 2 * g.f); LOGO(c, g, 6, .5, 5, "p"); return [k, g]; },
  /* a apresentação, capa: o Cal à esquerda com a logo e o conceito; a imagem à direita, até a borda */
  "apresentacao-capa"() { const [k, c, g] = peca(1920, 1080, 120, CAL); cobreN(c, "v2-07", g.X(8), 0, 1920 - g.X(8), 1080, .5, .5);
    LOGO(c, g, 0, 0, 5, "p"); const topo = titulo(c, "Da matéria à luz.", g.X(0), g.Y(8), 7 * g.f, 5 * g.u, g.u, PRETO); infoB(c, g, "Apresentação", 0, topo - g.f / 2, OC); return [k, g]; },
  /* a apresentação, página: o título, o texto em 5 campos e a imagem inteira em 6 × 4 */
  "apresentacao-slide"() { const [k, c, g] = peca(1920, 1080, 120, CAL); LOGOP(c, g, 0, 0, "p"); info(c, g, "02", 15, g.Y(0), OC, "right");
    tituloTopo(c, g, "A sala", 0, g.Y(1.5), 5 * g.u, 7 * g.f, PRETO); textoTopo(c, g, COM[1][1], 0, g.Y(3.5), 5 * g.f, PRETO); IMG(c, g, 2, 9, 2, 6);
    infoB(c, g, MARC, 0, g.Y(8), OC); infoB(c, g, "@terasaopaulo", 15, g.Y(8), OC, "right"); return [k, g]; },
  /* a carta (A4): a logo pequena, a data, as linhas do texto (só a mancha) e o endereço no pé */
  carta() { const W = 1080, H = 1527, [k, c, g] = peca(W, H, 135, CAL); LOGOP(c, g, 0, 0, "p"); info(c, g, "São Paulo, 20.12.2026", 7, g.Y(0), OC, "right");
    const L = [1, .94, .97, .9, .99, .62, 0, .96, .92, .98, .95, .88, .97, .7, 0, .93, .97, .9, .58]; c.fillStyle = "rgba(10,10,10,.16)";
    L.forEach((l, i) => { if (l) c.fillRect(g.X(0), g.Y(2) + i * 2 * g.u, l * 5 * g.f, .55 * g.u); });
    infoB(c, g, MARC, 0, g.Y(10), PRETO); infoB(c, g, "@terasaopaulo", 7, g.Y(10), OC, "right"); return [k, g]; },
  /* o cartão de visita (11 × 7 campos): a frente no Subsolo com a logo; o verso no Cal com o nome */
  "cartao-frente"() { const [k, c, g] = peca(1485, 945, 135, PRETO); LOGO(c, g, 2.5, 2.5, 5, "b"); return [k, g]; },
  "cartao-verso"() { const [k, c, g] = peca(1485, 945, 135, CAL); tituloTopo(c, g, "Nome Sobrenome", 0, g.Y(0), 3 * g.u, 8 * g.f, PRETO); info(c, g, "Produção · Sala Téra", 0, g.Y(1), OC);
    infoB(c, g, MARC, 0, g.Y(6), PRETO); infoB(c, g, "@terasaopaulo", 10, g.Y(6), OC, "right"); return [k, g]; },
  /* a régua de créditos: a Téra na realização; o lugar de cada marca parceira, em caixas de 2 × 1 campos */
  regua() { const W = 1620, H = 405, [k, c, g] = peca(W, H, 135, CAL); info(c, g, "Realização", 0, g.Y(0), OC); LOGOP(c, g, 0, 1.25, "p"); info(c, g, "Patrocínio", 4, g.Y(0), OC);
    [4, 6.5, 9].forEach(i => { c.save(); c.setLineDash([g.u * .3, g.u * .25]); c.strokeStyle = "rgba(10,10,10,.45)"; c.lineWidth = Math.max(1.5, g.u * .06); c.strokeRect(g.X(i), g.Y(1), 2 * g.f, g.f); c.restore();
      escreve(c, "marca", g.X(i + 1), g.Y(1.5) + .375 * g.u, .75 * g.u, { cor: CINZA, alinha: "center" }); }); return [k, g]; },
};
window.APLICACOES = (nomes) => JSON.stringify((nomes ?? Object.keys(APL)).map(n => { const [k] = APL[n](); return [n, k.toDataURL("image/jpeg", .9)]; }));
window.APL_NOMES = () => JSON.stringify(Object.keys(APL));

/* o texto em movimento sobre as peças (o mesmo das pp. 20 a 22): a peça sem o texto e as linhas, com o lugar de cada uma.
   camada: o lugar da imagem transparente e sem o fundo, para o vídeo entrar por baixo */
const APL_GRAV = {};
function aplGrava(n, camada = false) {
  const chave = n + (camada ? ":c" : ""); if (APL_GRAV[chave]) return APL_GRAV[chave];
  const orig = escreve, cN = cobreN, pN = poeN, pc = peca, runs = [];
  escreve = (c, s, x, base, cap, o = {}) => { runs.push({ s, x, base, cap, fam: o.fam ?? WX, peso: o.peso ?? 400, cor: o.cor ?? CAL, ls: o.ls ?? 0, alinha: o.alinha ?? "left" }); };
  if (camada) { cobreN = (c, nome, x, y, w, h) => c.clearRect(x, y, w, h); poeN = () => {}; peca = (W, H, f) => { const k = document.createElement("canvas"); k.width = W; k.height = H; return [k, k.getContext("2d"), G(W, H, f)]; }; }
  let r; try { r = APL[n](); } finally { escreve = orig; cobreN = cN; poeN = pN; peca = pc; }
  const [k, g] = r;
  for (const R of runs) { med.font = `${R.peso} ${R.cap / capDe(R.fam, R.peso)}px "${R.fam}"`; med.letterSpacing = R.ls + "px";
    R.larg = med.measureText(R.s).width; R.esq = R.alinha === "right" ? R.x - R.larg : R.alinha === "center" ? R.x - R.larg / 2 : R.x;
    R.ws = R.s.split(" ").map((w, i, a) => ({ s: w, x: R.esq + (i ? med.measureText(a.slice(0, i).join(" ") + " ").width : 0) }));
    med.letterSpacing = "0px"; R.tit = R.fam === GA && R.cap > 1.2 * g.u; }
  runs.sort((a, b) => Math.abs(a.base - b.base) > 2 ? a.base - b.base : a.esq - b.esq);
  runs.forEach((R, i) => { R.d = TXP.ent + i * TXP.passo; });
  const peq = runs.filter(R => !R.tit), tits = runs.filter(R => R.tit);
  peq.forEach((R, i) => { R.s0 = TXP.sai + i * .03; }); tits.forEach((R, i) => { R.s0 = TXP.sai + .3 + peq.length * .03 + i * .08; });
  return APL_GRAV[chave] = { k, g, runs };
}
function aplTextoEm(n, t, camada = false) { const { k, g, runs } = aplGrava(n, camada), q = document.createElement("canvas"); q.width = k.width; q.height = k.height;
  const c = q.getContext("2d"); c.drawImage(k, 0, 0); for (const R of runs) linhaEm(c, g, R, t); return q; }
window.APL_QUADRO = (n, t) => aplTextoEm(n, t).toDataURL("image/jpeg", .92);
window.APL_CAMADA = (n, t) => aplTextoEm(n, t, true).toDataURL("image/png");
window.APL_CHEIO = n => aplTextoEm(n, TXP.sai - .05).toDataURL("image/jpeg", .92);
window.APL_TXP = () => JSON.stringify(TXP);
