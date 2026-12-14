/* Os dados que o livro do site e o PDF mostram iguais: os códigos da Luz, o
   pacote e os créditos. Mudar aqui muda nos dois. */

import { POSSIBILIDADE_PALETTE } from "@/components/deck/blocos";

/* a Matéria no livro: as cores da Entrega 1 (blocos.tsx, que fica como foi mostrada),
   com o CMYK do perfil FOGRA39, papel couché, no lugar do da fórmula simples */
const CMYK_MATERIA: Record<string, string> = {
  "Branco Cal": "3 / 3 / 5 / 0", "Preto Subsolo": "81 / 74 / 62 / 92", "Cinza Cimento": "30 / 24 / 28 / 5",
  "Marrom Terra": "37 / 60 / 75 / 48", "Aço Corten": "25 / 74 / 96 / 20", "Ocre Iluminado": "19 / 42 / 67 / 8",
};
export const MATERIA = POSSIBILIDADE_PALETTE.map(c => ({ ...c, cmyk: CMYK_MATERIA[c.name] }));
export const NOTA_CMYK = "Para impressão, use o CMYK desta tabela (perfil FOGRA39, papel couché). Texto preto pequeno, de até 12 pt, sai só com a tinta preta (0 / 0 / 0 / 100), para não borrar.";

/* os acontecimentos (04/12/2026): as cores que a luz faz quando encontra a
   matéria - azuis, verdes, rosas, a interferência, a irradiação. Não são cores
   de aplicação: não têm código nem Pantone; aparecem na imagem, como detalhe.
   O rosa e o verde medidos nos templates passam a ser parte deles. A linha da
   p. 17 só os ilustra: o espectro inteiro da luz, em volta completa (do rosa ao
   rosa), com a mesma claridade e croma em todo o giro (OKLCH L 0,74, C 0,13,
   a mesma vivacidade do Aço Corten). Não são códigos. */
export const ACONTECIMENTOS_FAIXA = ["#EA86AF", "#D48DD8", "#B199F4", "#82A8FD", "#47B7F1", "#0DC1D0", "#2DC5A6", "#73C076", "#A8B44B", "#D0A43A", "#E99355", "#F28881", "#EA86AF"];

/* p. 42 · o pacote: a pasta e o que tem nela */
export const PACOTE: [string, string][] = [
  ["00_leia.pdf", "o índice do pacote e a regra de nomes"],
  ["01_brand-book", "este livro, em PDF"],
  ["02_logo", "vertical e horizontal, preta e branca: AI, EPS, PDF, SVG, PNG e JPG"],
  ["03_layouts", "os layouts editáveis, em AI"],
  ["04_aplicacoes", "as 42 peças em imagem, 25 também em vídeo; a logo em movimento aplicada; os objetos em desenho técnico"],
  ["05_movimento", "os movimentos da logo, o texto em movimento (Friso, Passa, Semana) e o acervo de movimento (texto, transição e cena, três de cada), em MP4 (H.264, 30 qps)"],
  ["05_movimento/configs", "as configurações das cenas em JSON: base, variação, câmera e movimento; reabrem no Laboratório"],
  ["06_tipografia", "a Tera-VF, com o termo de uso; a Téra Voz e a Téra Texto, nos arquivos da Gantari e da Wix Madefor Text, com a licença OFL"],
  ["07_paleta", "o PDF da paleta e as amostras em ASE e AI"],
  ["08_assets", "grafismos, avatar, composições e imagens, com os créditos"],
  ["Tela 1", "mestre em 7680 × 4080 (32:17, 240 px por quadrado); escala sem recompor para a resolução nativa"],
];

/* p. 42 · os créditos */
export const CREDITOS: [string, string][] = [
  ["A logo", "a logo oficial Téra Bradesco, nos arquivos recebidos, sem alteração"],
  ["As letras", "Tera-VF, a letra do nome; Téra Voz e Téra Texto, que são a Gantari e a Wix Madefor Text, livres, com a licença OFL no pacote"],
  ["As imagens", "a sala, a partir de fotos de Carol Cerejo"],
];

/* o fechamento do site (07/12): o pacote e os créditos com o acervo, o key visual e as cenas.
   Só o site lê daqui; o PDF continua com PACOTE e CREDITOS até ser revisto. */
const NO_SITE: Record<string, string> = {
  "03_layouts": "os arquivos em camadas das 42 peças e das 10 composições do grid, em SVG: abrem no Illustrator e no Figma, com o texto editável e a logo em vetor",
  "04_aplicacoes": "as 42 peças em imagem e 25 em vídeo, as 17 peças da história (p. 35), a primeira entrega com a logo oficial, a logo em movimento aplicada e os objetos em desenho técnico; o key visual (16:9, 9:16 e 32:17)",
  "05_movimento": "os movimentos da logo, o texto em movimento (Friso, Passa, Semana), o acervo de movimento (texto, transição e cena, três de cada), o key visual e as cenas das fotos da sala, em MP4, H.264, 30 qps; e o projeto de After Effects das peças com texto em movimento",
  "05_movimento/configs": "as configurações das cenas em JSON: base, variação, câmera e movimento, e as receitas (a foto + a configuração); reabrem no Laboratório",
  "08_assets": "as texturas da Matéria, no Subsolo e no Cal, e as da primeira entrega; avatar, composições e imagens, com os créditos",
};
export const PACOTE_SITE: [string, string][] = PACOTE.map(([a, b]) => [a, NO_SITE[a] ?? b]);
/* 14/12 · a entrega final, uma só: cada pasta do pacote no Drive (G:\Meu Drive\TERA\01_ENTREGA), para baixar.
   Os ids são os das pastas no Drive (lidos do Drive para desktop); a pasta 01_ENTREGA precisa estar
   compartilhada como "qualquer pessoa com o link pode ver". O Drive baixa a pasta inteira em .zip. */
const pasta = (id: string) => `https://drive.google.com/drive/folders/${id}`;
export const ENTREGA_DRIVE = pasta("10a9NOnX-U0eWwDcWpkxGi3vNIZFQQ7zj");
export const DRIVE: Record<string, string> = {
  "00_documentacao": pasta("1P7EkNCnXDU-yim9IPjFkY4GljpIDwWSs"),
  "01_brand-book": pasta("1HRlOKYD2qXWK6RyjipEuGhp4jfKwC5H7"),
  "02_logo": pasta("10DEvo7evQ7uGpaQJE1w6dG-zDDTsJ_8T"),
  "03_layouts": pasta("1lw18rZO9kxcI4SZnu4wehyf5tba55mxU"),
  "04_aplicacoes": pasta("1l3mTtHzNibfxvqppTbGoQApjN18LWjKL"),
  "05_movimento": pasta("1jxp3KCSr6aIb2LdgdKUWmg5cdzcSiLiX"),
  "05_movimento/logo": pasta("1_6kThZvm6S1C5RnoEhiXbNlzZtd2NJ5K"),
  "05_movimento/configs": pasta("17PpqSD8GKDWlb7RS0YgzC8cVioswzWpU"),
  "05_movimento/after-effects": pasta("1NjvhfSyul5ZuST45zTRWBASUyXHz5PUy"),
  "06_tipografia": pasta("1cnkI3Txa_b1FnNGWJPy1gTJOwkHOQoVN"),
  "07_paleta": pasta("1UVcJwXieT2ee7GVT_jfbucIaNvRUjyQ5"),
  "08_assets": pasta("1uWhqmj7up4jUjqHc1FAhl43HTrldKHf-"),
  "09_producao": pasta("1kXi6sYNqoUtPfHLzpfc0wl1kODNxNScs"),
};

/* 14/12 · leia-me para editar: só os arquivos abertos, o programa em que abrem e o cuidado de cada um */
export const EDITAVEIS: { nome: string; medida: string[]; texto: string; link: string }[] = [
  { nome: "A logo", medida: ["AI · EPS · SVG · PDF", "Illustrator"], texto: "A logo oficial, vertical e horizontal, preta e branca. Não se redesenha: escolha a versão e respeite a área de proteção e o tamanho mínimo (p. 9).", link: DRIVE["02_logo"] },
  { nome: "Os layouts", medida: ["SVG em camadas", "Illustrator · Figma"], texto: "As peças, as composições do grid, a história e os cartazes, com o texto editável, a logo em vetor e a imagem separada. No Figma, importe o SVG.", link: DRIVE["03_layouts"] },
  { nome: "A paleta", medida: ["ASE · AI", "Illustrator · InDesign · Photoshop"], texto: "As amostras para importar: RGB para tela, CMYK para impressão (FOGRA39, papel couché).", link: DRIVE["07_paleta"] },
  { nome: "As letras", medida: ["TTF", "instalar no sistema"], texto: "A Téra Voz (Gantari) e a Téra Texto (Wix Madefor Text), livres, com a licença OFL. A Tera-VF é só para o nome, com o termo de uso.", link: DRIVE["06_tipografia"] },
  { nome: "A logo em movimento", medida: ["MOV · ProRes 4444", "Premiere · After Effects"], texto: "Com fundo transparente, na logo branca e na preta: entra sobre qualquer vídeo, sem recortar.", link: DRIVE["05_movimento/logo"] },
  { nome: "As peças em movimento", medida: ["AEP · JSX", "After Effects 2026"], texto: "As 37 peças com texto em movimento (a história, as telas, os stories, o digital, os mockups e a programação), uma composição por peça, com o texto vivo já animado pela regra do sistema e o tempo de cada linha em dois controles. Instale as fontes antes; o montar.jsx refaz o projeto em outra versão.", link: DRIVE["05_movimento/after-effects"] },
  { nome: "Os grafismos", medida: ["SVG", "Illustrator · Figma"], texto: "Os grafismos, o avatar, a construção do grid e as texturas da Matéria, no Subsolo e no Cal.", link: DRIVE["08_assets"] },
  { nome: "As cenas", medida: ["JSON", "no gerador"], texto: "A base, a variação, a câmera e o movimento de cada cena: reabrem no gerador, para fazer uma cena nova a partir delas.", link: DRIVE["05_movimento/configs"] },
  { nome: "O código", medida: ["código-fonte", "Node · Python"], texto: "O gerador e os scripts que gravam as peças e os vídeos. Os vídeos são gerados por código; das peças com texto em movimento há também o projeto de After Effects. O modo de usar está no 00_LEIA de cada pasta.", link: DRIVE["09_producao"] },
];

export const CREDITOS_SITE: [string, string][] = [
  CREDITOS[0], CREDITOS[1],
  ["As fotos", "a sala, por Carol Cerejo: a Sala de LED, o Saguão e a Escada"],
  ["As imagens", "feitas no Laboratório a partir dessas fotos: as cenas, as texturas e o acervo de movimento"],
];


/* p. 4 · a construção do conceito (09/12, pedido do cliente): o fluxograma da Entrega 1 (src/lib/mindmap-data.ts),
   em cinco estágios, com as imagens dele; sem a logo de estudo do topo. O fecho de cada estágio é a frase do fluxograma */
export const CONSTRUCAO: { no: string; titulo: string; nos: { nome: string; img: string }[]; cadeia?: string[]; fecho: string }[] = [
  { no: "01", titulo: "O nome", nos: [{ nome: "Terra", img: "/mapa/nome-terra.jpg" }, { nome: "Teras", img: "/mapa/nome-teras.jpg" }, { nome: "Tera", img: "/mapa/nome-tera.jpg" }],
    fecho: "O nome já diz o que o lugar é: extraordinário, enorme, nascido do chão." },
  { no: "02", titulo: "A obra", nos: [{ nome: "O subsolo foi escavado", img: "/mapa/obra-subsolo.jpg" }, { nome: "E no lugar dela, luz", img: "/mapa/obra-led.jpg" }],
    fecho: "A terra saiu. No lugar dela, entrou luz." },
  { no: "03", titulo: "A categoria", nos: [{ nome: "Espetáculo", img: "/mapa/categoria-espetaculo.jpg" }, { nome: "Multidimen­sional", img: "/mapa/categoria-multidimensional.jpg" }, { nome: "Múltiplos estados", img: "/mapa/categoria-estados.jpg" }],
    fecho: "A categoria já é sobre mudar de estado e sobre o ato de olhar." },
  { no: "04", titulo: "O conceito", nos: [], cadeia: ["Pedra", "Mineral", "Elemento", "Cristal", "Chip", "Imagem", "Luz"],
    fecho: "Da matéria à luz. Da luz à matéria." },
  { no: "05", titulo: "Os dois caminhos", nos: [{ nome: "Matéria", img: "/mapa/caminho-materia.jpg" }, { nome: "Luz", img: "/mapa/caminho-luz.jpg" }],
    fecho: "Terra é memória. Luz é o presente." },
];

/* as aplicações, refeitas no sistema oficial (09/12, pedido do cliente: "reinventar os mockups"; plano completo):
   a logo oficial, a Téra Voz e a Téra Texto, o grid, as imagens da Matéria e da primeira entrega. As peças saem de
   scripts/grid-novo/aplicacoes.js (imagem: APL_DIR; o que é tela tem vídeo em APL_MOV, com o texto em movimento) */
export const APL_DIR = "/sistema/pdf/aplicacoes/";
export const APL_MOV = "/media/aplicacoes-oficiais/tera-bradesco_aplicacao_";
export type PecaApl = { a: string; r: number; nome: string; sobre: string; mov?: boolean };
const pa = (a: string, w: number, h: number, nome: string, sobre: string, mov = false): PecaApl => ({ a, r: w / h, nome, sobre, mov });
export const APL_TELAS: PecaApl[] = [
  pa("tela-escada", 16, 9, "A logo sobre a imagem", "O saguão no Cimento, cheio; a logo em 5 × 1 no centro e a informação nos quatro cantos.", true),
  pa("tela-elemento", 16, 9, "O elemento sozinho", "O fragmento do saguão, girando sobre o Subsolo; a logo na linha, à esquerda.", true),
  pa("tela1-evento", 32, 17, "Tela 1 · evento", "A Sala de LED em luz rasante, cheia; a logo no alto e a linha de programação no pé.", true),
  pa("tela1-repouso", 32, 17, "Tela 1 · repouso", "A logo grande, em 10 × 2 campos, no centro, sobre as dobras.", true),
];
export const APL_TOTENS: PecaApl[] = [
  pa("totem-escada", 9, 16, "Totem · a escada", "A escada na Terra; a logo no meio, em meio campo.", true),
  pa("totem-sala", 9, 16, "Totem · a sala", "A Sala de LED no Corten; a logo no alto.", true),
  pa("totem-saguao", 9, 16, "Totem · o elemento", "O fragmento da escada girando sobre o Subsolo; a frase do cliente no pé.", true),
];
export const APL_SINAIS: PecaApl[] = [
  pa("placa", 1620, 540, "Placa", "O Subsolo, o nome da sala e a seta."),
  pa("direcional", 1620, 540, "Direcional", "Uma linha de um campo por destino; a seta na margem."),
  pa("fachada", 1620, 405, "Fachada", "A logo em 5 × 1 e o endereço na linha de base dela."),
  pa("backdrop", 1620, 1080, "Backdrop", "A logo pequena repetida, em fileiras alternadas, sempre inteira."),
];
export const APL_POSTS = ["post-escada", "post-dobras", "post-luz", "post-sala"];
export const APL_POSTS_1X1 = ["post-escada-1x1", "post-luz-1x1"];
export const APL_POSTS_SOBRE = "A logo pequena no alto; a data, a hora e a duração em colunas; o título embaixo. O fundo é sempre imagem.";
export const APL_STORIES: PecaApl[] = [
  pa("story-luz", 9, 16, "Story · evento", "A imagem cheia; a logo e o texto entre as faixas do aplicativo.", true),
  pa("story-dobras", 9, 16, "Story · tagline", "A tagline sobre a Sala de LED, cheia.", true),
  pa("story-frase", 9, 16, "Story · a frase", "No Cal: a frase do cliente e a imagem inteira em 6 × 4 campos.", true),
];
export const APL_IMPRESSOS: PecaApl[] = [
  pa("cartaz", 1080, 1527, "Cartaz", "A imagem até a borda; o texto de baixo para cima."),
  pa("programa-capa", 1080, 1527, "Programa · capa", "A imagem e a logo em cima; a tagline no Cal."),
  pa("programa-verso", 1080, 1527, "Programa · verso", "A semana em linhas de meio campo; o serviço no pé."),
  pa("credencial", 945, 1350, "Credencial", "A imagem e a logo em cima; o nome na Téra Voz."),
  pa("convite", 1620, 1080, "Convite", "A imagem na metade da esquerda; o convite no Cal."),
  pa("ingresso", 1620, 675, "Ingresso", "A informação nas colunas do grid; o canhoto com a imagem."),
];
export const APL_DIGITAL: PecaApl[] = [
  pa("banner-site", 1920, 600, "Banner do site", "A imagem cheia, o véu da esquerda e a frase do cliente.", true),
  pa("capa-video", 16, 9, "Capa de vídeo", "A sala em profundidade; a linha de programação grande no pé.", true),
  pa("email-cabecalho", 1620, 540, "Cabeçalho de e-mail", "O título à esquerda; a imagem inteira em 3 × 2 campos."),
  pa("email-assinatura", 1620, 405, "Assinatura de e-mail", "O nome, a função e o endereço; a logo em 5 × 1."),
];
export const APL_INSTITUCIONAL: PecaApl[] = [
  pa("apresentacao-capa", 16, 9, "Apresentação · capa", "O conceito no Cal; a imagem até a borda."),
  pa("apresentacao-slide", 16, 9, "Apresentação · página", "O título, o texto em 5 campos e a imagem inteira em 6 × 4."),
  pa("carta", 1080, 1527, "Carta", "A logo pequena, a data e a mancha do texto; o endereço no pé."),
  pa("cartao-frente", 1485, 945, "Cartão · frente", "A logo no centro do Subsolo."),
  pa("cartao-verso", 1485, 945, "Cartão · verso", "O nome, a função e o endereço no Cal."),
  pa("regua", 1620, 405, "Régua de créditos", "A Téra na realização; o lugar de cada marca parceira."),
];
/* a primeira entrega (as aprovadas em 03/09, Matéria de 31/08 sobre as fotos de Carol Cerejo), com a logo oficial */
export const PRIMEIRA_POSTS: PecaApl[] = [
  pa("primeira-v2-07", 1, 1, "v2-07", "A linha de informação e o título embaixo.", true),
  pa("primeira-v2-08", 1, 1, "v2-08", "A coluna de informação à esquerda; o título ao lado.", true),
  pa("primeira-v2-09", 1, 1, "v2-09", "A coluna e o título, sobre o véu.", true),
  pa("primeira-v2-10", 1, 1, "v2-10", "A escada, inteira como foi aprovada.", true),
];
export const PRIMEIRA_45: PecaApl[] = [
  pa("primeira-v2-08-4x5", 4, 5, "v2-08 · 4:5", "Mais da mesma imagem, em cima e embaixo.", true),
  pa("primeira-v2-09-4x5", 4, 5, "v2-09 · 4:5", "O mesmo, em 4:5.", true),
];
export const PRIMEIRA_TELAS = ["v2-04", "v2-05"].map(v => `/media/aplicacoes-assinatura/tera-bradesco_aplicacao-assinatura_primeira-${v}_16x9`);
/* os objetos, em desenho técnico (scripts/objetos): a logo no tamanho e no lugar medidos; a área de proteção da p. 9 */
export const OBJETOS: [string, number, string, string][] = [
  ["porta", 870 / 1200, "Porta de vidro", "Vinil Subsolo: a logo com 60 cm, o centro a 150 cm do piso."],
  ["bone", 1600 / 1200, "Boné", "Subsolo, bordado branco: a logo com 9 cm, a 2,5 cm da costura da aba."],
  ["casaco", 1600 / 1200, "Casaco", "Subsolo, bordado branco no peito: 9 cm, a 7,5 cm do zíper."],
  ["camiseta", 2020 / 1200, "Camiseta", "Cal, logo preta: 10 cm na frente, a 8 cm da gola; 28 cm nas costas."],
];
/* o texto em movimento (scripts/texto-movimento): a Semana, refeita com a tipografia e os textos da marca.
   10/12: o Friso e o Passa para a direita saem, a pedido do usuário (os arquivos ficam em public/media/texto-movimento). */
export const TEXTO_MOV = "/media/texto-movimento/tera-bradesco_texto_";
export const TEXTO_QUADROS = "/sistema/pdf/texto-movimento/";
export const TEXTOS_EM_MOVIMENTO: [string, string, string, string][] = [
  ["semana", "Semana", "O carrossel da programação: uma data por lâmina, com a régua do tempo contínua da capa ao fecho.", "semana_4x5"],
];
/* a logo em movimento aplicada (scripts/logo-aplicada): cada animação da p. 10 no seu uso; a legenda diz a fase */
export const LOGO_APL_MOV = "/media/logo-aplicada/tera-bradesco_logo-aplicada_";
export const LOGO_APL_QUADROS = "/sistema/pdf/logo-aplicada/tera-bradesco_logo-aplicada_";
export const LOGO_APLICADA: [string, number, string, string][] = [
  ["assinatura_32x17", 32 / 17, "Assinatura · Tela 1", "A logo atravessa a parede num movimento só."],
  ["assinatura_16x9", 16 / 9, "Assinatura · tela", "A mesma, na tela horizontal."],
  ["espaco_16x9", 16 / 9, "Logo pelo espaço · espera", "A sala e as telas em espera."],
  ["revelacao_16x9", 16 / 9, "Revelação pela luz · OOH", "A logo só aparece onde a luz passa."],
  ["aparecimento_9x16", 9 / 16, "Aparecimento · Reels", "Abre e fecha o vídeo."],
  ["desdobra_9x16", 9 / 16, "Desdobra · story", "O Téra se monta e o Bradesco se desdobra."],
  ["luz_9x16", 9 / 16, "Luz · totem", "A faixa de luz deixa a logo."],
  ["acento_4x5", 4 / 5, "Acento · carrossel", "O acento abre a passagem de um post a outro."],
  ["pontos_4x5", 4 / 5, "Pontos · lançamento", "Cada letra cresce até o contorno."],
];
