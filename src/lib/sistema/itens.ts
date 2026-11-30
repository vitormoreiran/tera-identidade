import movimentosLab from "./movimentos-lab.json";

/* TÉRA · a entrega final
   O mapa da entrega: o brand book em 28 páginas, agrupadas em seções. Em cada
   página, o que já temos (o que foi apresentado ao cliente conta como
   aprovado; o que veio do laboratório é base) e as tarefas que faltam, cada
   uma com o marco em que sai: Encontro 1 (seg 30/11), Encontro 2 (seg 7/12)
   e a entrega final (sex 11/12). O andamento das tarefas fica no servidor
   (/api/tarefas) e se acompanha na página Processo. */

export type Origem = "Logo oficial" | "Apresentado · Entrega 1" | "Apresentado · Entrega 2" | "Base · laboratório" | "Entrega 1" | "Entrega 2" | "Laboratório";
export type Video = { src: string; cartaz?: string; titulo?: string };

/* como o material se abre, no lugar */
export type Abrir =
  | { secao: string[] }               // seções da apresentação (ou do sistema), inteiras
  | { capitulo: string; lab: string } // um capítulo do laboratório: a imagem inteira dele + o link
  | { ferramenta: string }            // uma ferramenta: abre em outra aba
  | { pagina: string }                // uma página deste site: abre em outra aba
  | { video: string }
  | { imagem: string }
  | { serie: Video[] };

export type Item = {
  id: string;
  titulo: string;
  sobre?: string;
  origem: Origem;
  previa?: string;                    // imagem ou .mp4
  abrir?: Abrir;
  aberto?: boolean;                   // já aparece inteiro, sem precisar clicar
  naLeitura?: boolean;                // base do laboratório que já é do sistema e entra na leitura do livro
  foraDaLeitura?: boolean;            // apresentado, mas com uma logo anterior à oficial: fica no histórico, não na leitura
};

/* ------------------------------------------------------------------ */
/* Os marcos e as tarefas                                               */
/* ------------------------------------------------------------------ */
export type Marco = "e1" | "e2" | "final";
export const MARCOS: Record<Marco, { nome: string; data: string; dia: string; sobre: string }> = {
  e1: { nome: "Encontro 1", data: "2026-11-30", dia: "seg 30/11", sobre: "A logo em movimento e os fundamentos com a logo oficial" },
  e2: { nome: "Encontro 2", data: "2026-12-07", dia: "seg 7/12", sobre: "Os mockups animados, grafismos, imagem e o brand book em rascunho" },
  final: { nome: "Entrega final", data: "2026-12-11", dia: "sex 11/12", sobre: "O brand book em PDF, os arquivos e o handoff" },
};
export const ORDEM_MARCOS: Marco[] = ["e1", "e2", "final"];

export type Estado = "fazer" | "andamento" | "pronto" | "bloqueado";
export const ESTADOS: Record<Estado, { nome: string; cor: string }> = {
  fazer: { nome: "A fazer", cor: "#9a9a96" },
  andamento: { nome: "Em andamento", cor: "#e2b860" },
  pronto: { nome: "Pronto", cor: "#8fd19e" },
  bloqueado: { nome: "Bloqueado", cor: "#ef8a7a" },
};
export const ORDEM_ESTADOS: Estado[] = ["fazer", "andamento", "pronto", "bloqueado"];

export type Tarefa = { id: string; titulo: string; marco: Marco; pagina?: string; sobre?: string };

/* ------------------------------------------------------------------ */
/* Os atalhos para o material                                            */
/* ------------------------------------------------------------------ */
export const LAB = "https://tera-ferramentas-ns-projects-0fd36b52.vercel.app";
const P = "/sistema/previas/";
const C = "/sistema/capitulos/";
const A1: Origem = "Apresentado · Entrega 1", A2: Origem = "Apresentado · Entrega 2", BL: Origem = "Base · laboratório", OF: Origem = "Logo oficial";

const sec = (id: string, titulo: string, secao: string[], origem: Origem, sobre?: string, aberto?: boolean): Item =>
  ({ id, titulo, sobre, origem, aberto, abrir: { secao }, previa: `${P}secao-${secao[0]}.jpg` });
const cap = (id: string, titulo: string, lab: string, sobre?: string): Item =>
  ({ id, titulo, sobre, origem: BL, abrir: { capitulo: `${C}${id}.jpg`, lab }, previa: `${P}${id}.jpg` });
const ferr = (id: string, titulo: string, url: string, sobre?: string, previa?: string): Item =>
  ({ id, titulo, sobre, origem: BL, abrir: { ferramenta: url }, previa: previa ?? `${P}${id}.jpg` });
const video = (id: string, titulo: string, src: string, origem: Origem, sobre?: string): Item =>
  ({ id, titulo, sobre, origem, abrir: { video: src }, previa: src });

type LabMov = { id: string; nome: string; sobre?: string; series: { nome: string; videos: Video[] }[] };
const mov = (id: string, origem: Origem = BL): Item => {
  const m = (movimentosLab as LabMov[]).find(x => x.id === id)!;
  const videos = m.series.flatMap(s => s.videos.map(v => ({ ...v, titulo: s.nome + (v.titulo ? " · " + v.titulo : "") })));
  return { id: `mov-${m.id}`, titulo: `${m.nome} · ${videos.length} vídeos`, origem, sobre: m.sobre, previa: videos[0]?.src, abrir: { serie: videos } };
};
const MOV = LAB + "/biblioteca/arquivos/movimento/tera-bradesco_empilhada-25_";
// os movimentos com a logo oficial (26/11/2026), gravados pelo laboratório (geradores/gravar_oficial.py)
const MO = "/media/movimento-oficial/tera-bradesco_movimento_";

/* ------------------------------------------------------------------ */
/* O brand book: seções e páginas                                       */
/* ------------------------------------------------------------------ */
export type PaginaBB = {
  n: string; titulo: string; sobre?: string;
  folhas?: string[];          // as folhas já diagramadas no formato do livro (components/sistema/folhas.tsx)
  temos?: Item[];             // o material, inteiro
  referencia?: Item[];        // como foi apresentado, recolhido
  tarefas?: Tarefa[];
};
// foraDoLivro: a seção ainda não tem nenhuma página pronta e não aparece na leitura do brand book
export type Secao = { id: string; nome: string; sobre: string; paginas: PaginaBB[]; foraDoLivro?: boolean };

const t = (id: string, titulo: string, marco: Marco, sobre?: string): Tarefa => ({ id, titulo, marco, sobre });

export const SECOES: Secao[] = [
  {
    id: "abertura", nome: "Abertura",
    sobre: "A capa, o sumário, o conceito e o manifesto: o que a Téra é, antes da marca.",
    paginas: [
      { n: "1", titulo: "Capa", folhas: ["capa"], tarefas: [t("t-capa", "Diagramar a capa e o sumário", "e1")] },
      { n: "2", titulo: "Sumário", folhas: ["sumario"] },
      { n: "3", titulo: "O conceito · o nome e a obra", folhas: ["nomeObra"],
        referencia: [sec("fluxograma", "O fluxograma: a construção do conceito", ["mapa"], A1)],
        tarefas: [t("t-conceito", "Rediagramar o conceito para o brand book", "e1")] },
      { n: "4", titulo: "O conceito · a categoria e o conceito", folhas: ["categoriaConceito"] },
      { n: "5", titulo: "O conceito · a fusão", folhas: ["fusao"] },
      { n: "6", titulo: "O manifesto", folhas: ["manifesto"],
        referencia: [sec("manifesto", "O manifesto", ["manifesto"], A1)],
        tarefas: [t("t-manifesto", "Revisar o texto para a fusão e rediagramar", "e1")] },
    ],
  },
  {
    id: "logo", nome: "A logo",
    sobre: "A logo oficial de 23/11/2026, horizontal e vertical: a construção, as versões, as regras e o movimento.",
    paginas: [
      { n: "7", titulo: "A logo oficial",
        temos: [
          { ...sec("oficial-horizontal", "Horizontal · branca e preta", ["oficial-horizontal"], OF, "Os arquivos recebidos, sem alteração.", true) },
          { ...sec("oficial-vertical", "Vertical · branca e preta", ["oficial-vertical"], OF, "Os arquivos recebidos, sem alteração.", true) },
        ] },
      { n: "8", titulo: "A construção e o acento", sobre: "O acento é o ícone da Casa Bradesco, reduzido a 30% (1,5u).",
        tarefas: [t("t-construcao", "A construção cotada e a justificativa do acento", "e1")] },
      { n: "9", titulo: "Versões e cores",
        temos: [cap("lab-cor", "A cor da assinatura no laboratório", "/identidade/#cor")],
        tarefas: [t("t-versoes", "As versões e as cores da logo (preto, branco, sobre imagem)", "e1")] },
      { n: "10", titulo: "Área de proteção e reduções",
        temos: [cap("lab-construcao", "A régua: unidade, espaço, proteção e mínimo", "/identidade/#construcao")],
        tarefas: [t("t-protecao", "A área de proteção e as reduções com a logo oficial", "e1")] },
      { n: "11", titulo: "A logo em movimento", sobre: "O motion da logo (areia, pontos, câmera e vetor) ao vivo, e os vídeos com os vetores oficiais.",
        temos: [
          video("mov-chapas-v", "Chapas · vertical", MO + "chapas-vertical_16x9.mp4", OF),
          video("mov-chapas-h", "Chapas · horizontal", MO + "chapas-horizontal_16x9.mp4", OF),
          video("mov-materia-v", "Matéria · vertical", MO + "materia-vertical_16x9.mp4", OF),
          video("mov-materia-h", "Matéria · horizontal", MO + "materia-horizontal_16x9.mp4", OF),
          video("mov-aparecimento-v", "Aparecimento · vertical", MO + "aparecimento-vertical_16x9.mp4", OF),
          video("mov-aparecimento-h", "Aparecimento · horizontal", MO + "aparecimento-horizontal_16x9.mp4", OF),
          cap("lab-entradas", "As entradas: tempos e regras", "/movimento/#entradas"),
        ],
        tarefas: [
          t("t-mov-chapas", "Chapas com os vetores oficiais", "e1"),
          t("t-mov-materia", "Matéria com os vetores oficiais", "e1"),
          t("t-mov-aparecimento", "Aparecimento com os vetores oficiais", "e1"),
        ] },
      { n: "12", titulo: "Com as outras marcas",
        temos: [cap("lab-casa", "O convívio com a Casa Bradesco e o Bradesco", "/identidade/#casa")],
        tarefas: [t("t-convivio", "Rever o convívio com a logo oficial", "e1")] },
      { n: "13", titulo: "Usos corretos", tarefas: [t("t-usos-corretos", "Os usos corretos", "e1")] },
      { n: "14", titulo: "Usos incorretos",
        temos: [cap("lab-grid-regras", "As regras e o que não se faz", "/identidade/grid/#regras")],
        tarefas: [t("t-usos-incorretos", "Os usos incorretos", "e1")] },
    ],
  },
  {
    id: "tipografia", nome: "Tipografia",
    sobre: "A Tera-VF, a fonte criada para o Téra, e as famílias do sistema, Mundial e Indivisible.",
    paginas: [
      { n: "15", titulo: "A Tera-VF",
        temos: [
          { ...sec("tera-vf", "A Tera-VF: construção, versões e a fonte inteira", ["manual"], A2, "O manual da fonte, como foi apresentado na Entrega 2.", true), previa: `${P}e2-manual.jpg` },
          { id: "poster-lab", titulo: "Poster Lab · cartazes com a Tera-VF", origem: A2, abrir: { pagina: "/manual/lab/index.html" }, previa: `${P}e2-tera-vf.jpg` },
        ],
        tarefas: [t("t-tera-vf-termo", "Confirmar o termo de uso da Tera-VF para o cliente", "e1")] },
      { n: "16", titulo: "Mundial e Indivisible",
        temos: [{ ...sec("tipo-sistema", "As famílias do sistema", ["tipo-sistema"], BL, "Mundial leve nos títulos e no texto; Indivisible na informação.", true), naLeitura: true }],
        tarefas: [t("t-licencas", "A lista das fontes de terceiros com as licenças", "final", "Mundial e Indivisible vêm do Adobe Fonts: o cliente precisa de licença própria.")] },
      { n: "17", titulo: "Composição e hierarquia",
        temos: [mov("tipografica")],
        tarefas: [t("t-composicao", "A composição tipográfica e os usos: hierarquia, escala, convívio com a logo", "e1")] },
    ],
  },
  {
    id: "paleta", nome: "Paleta",
    sobre: "A cor da Téra: as paletas apresentadas, revistas, e os códigos.",
    paginas: [
      { n: "18", titulo: "A paleta",
        temos: [
          sec("paleta-materia", "Matéria · Branco Cal, Preto Subsolo, Cimento, Terra, Corten, Ocre", ["materia-paleta"], A1),
          sec("paleta-luz", "Luz · branco, preto e a luz em gradiente", ["luz-paleta"], A1),
          sec("capa-e2", "A luz em movimento · capa da Entrega 2", ["capa-e2"], A2),
          ferr("tool-cromatica", "Cromática · a cor de cada evento", "/laboratorio/#cromatica"),
        ],
        tarefas: [t("t-paleta", "A paleta revista para a fusão", "e1")] },
      { n: "19", titulo: "Os códigos", tarefas: [t("t-codigos", "CMYK, RGB, HEX e Pantone de cada cor", "e1")] },
    ],
  },
  {
    id: "grid", nome: "Grid e composição",
    sobre: "A matriz da sala, o módulo e o grid nos formatos, refeitos com a logo oficial.",
    paginas: [
      { n: "20", titulo: "A matriz e o módulo",
        temos: [
          sec("defesa", "A matriz 1:1 e o ponto de perspectiva", ["defesa"], A2),
          cap("lab-modulo", "O módulo e do módulo à peça", "/identidade/grid/#modulo"),
        ],
        tarefas: [t("t-grid-teste", "Testar a construção da logo oficial nas regras da matriz", "e1")] },
      { n: "21", titulo: "O grid nos formatos",
        temos: [cap("lab-formatos", "Margens e campos em cada formato", "/identidade/grid/#formatos")],
        tarefas: [t("t-grid", "O grid refeito com a logo oficial", "e1")] },
      { n: "22", titulo: "Composição e movimento nos layouts",
        temos: [
          cap("lab-composicoes", "As composições: evento, imagem, tipografia", "/identidade/grid/#possibilidades"),
          cap("lab-layouts", "Os layouts em movimento", "/movimento/#layouts"),
        ],
        tarefas: [t("t-layouts", "As composições e o movimento nos layouts, com a logo oficial", "e2")] },
    ],
  },
  {
    id: "imagem", nome: "Grafismos e imagem",
    sobre: "Os grafismos, tirados do laboratório e do conceito; a direção de imagem; o key visual.",
    paginas: [
      { n: "23", titulo: "Grafismos",
        temos: [mov("chapas"), mov("materia"), ferr("pontos", "Pontos · a matéria em partículas", "/estudos/2/movimentos/", undefined, `${P}lab-pontos.jpg`), mov("luz"), mov("camera")],
        tarefas: [t("t-grafismos", "O conjunto de grafismos e as regras de uso", "e2")] },
      { n: "24", titulo: "Direção de imagem",
        temos: [
          sec("da-materia-a-luz-1", "“Da matéria à luz” · peças 1 a 5", ["v2-mockups-a"], A2),
          sec("da-materia-a-luz-2", "“Da matéria à luz” · peças 6 a 10", ["v2-mockups-b"], A2),
          ferr("tool-materia", "Matéria · a imagem em relevo e profundidade", "/laboratorio/#materia"),
          sec("sala-mov", "A sala em movimento", ["sala"], A2),
          video("orbita", "A órbita da sala (foto de Carol Cerejo)", LAB + "/comum/imagens/sala-orbita.mp4", BL),
        ],
        tarefas: [t("t-direcao", "A direção de imagem: o que se faz e o que não", "e2")] },
      { n: "25", titulo: "Key visual",
        temos: [ferr("tool-sala", "Sala · a câmera e as faces da tela", "/laboratorio/#sala")],
        tarefas: [t("t-kv", "O key visual, em imagem e animado", "e2")] },
    ],
  },
  {
    id: "aplicacoes", nome: "Aplicações",
    sobre: "Os mockups que o contrato pede, em imagem e em vídeo.",
    paginas: [
      { n: "26", titulo: "Painel 32K",
        temos: [cap("lab-aplicacoes", "A Tela 1 e a sala, no laboratório", "/identidade/#aplicacoes")],
        tarefas: [
          t("t-32k-spec", "Receber do cliente a especificação do painel 32K", "e1"),
          t("t-32k", "O mockup animado do painel 32K", "e2"),
        ] },
      { n: "27", titulo: "OOH digital", tarefas: [t("t-ooh", "O mockup animado do OOH digital", "e2")] },
      { n: "28", titulo: "Reels e Stories 9:16", tarefas: [t("t-916", "O mockup animado 9:16", "e2")] },
      { n: "29", titulo: "Post estático 4:5",
        temos: [{ ...sec("mockups-logo1", "Porta, boné e gradiente (Logo 1)", ["v0-mockups"], A2), foraDaLeitura: true }],
        tarefas: [t("t-45", "O mockup 4:5, estático e animado", "e2")] },
    ],
  },
  {
    id: "fechamento", nome: "Fechamento", foraDoLivro: true, // entra no livro quando a p. 30 existir
    sobre: "A última página do livro e o pacote de arquivos, na estrutura aprovada em 24/11.",
    paginas: [
      { n: "30", titulo: "Arquivos e créditos", tarefas: [t("t-creditos", "A página de arquivos e créditos", "final")] },
    ],
  },
];

/* o livro como se lê: as seções que já têm página pronta */
export const LIVRO: Secao[] = SECOES.filter(s => !s.foraDoLivro);

/* as tarefas que não são de uma página: o livro inteiro e o pacote */
export const TAREFAS_GERAIS: Tarefa[] = [
  t("t-esqueleto", "O esqueleto do brand book: as 28 páginas com títulos e grid", "e1"),
  t("t-rascunho", "O brand book completo em rascunho", "e2"),
  t("t-ajustes", "Os ajustes pedidos no Encontro 2", "final"),
  t("t-pdf", "O brand book final em PDF, para tela e para impressão", "final"),
  t("t-pk-logo", "Pacote · logo em AI, EPS, PDF, SVG, PNG e JPG", "final", "O exportador pelo Illustrator já existe."),
  t("t-pk-layouts", "Pacote · layouts editáveis em AI", "final"),
  t("t-pk-mockups", "Pacote · mockups em imagem e vídeo", "final"),
  t("t-pk-movimento", "Pacote · os movimentos em MP4", "final"),
  t("t-pk-tipo", "Pacote · a Tera-VF e a lista de licenças", "final"),
  t("t-pk-paleta", "Pacote · a paleta em PDF e ASE", "final"),
  t("t-pk-assets", "Pacote · grafismos, ícones e imagens", "final"),
  t("t-pk-leia", "Pacote · o índice (00_leia.pdf) e a regra de nomes", "final"),
  t("t-conferencia", "Conferir o pacote com a lista do contrato", "final"),
  t("t-handoff", "O roteiro do handoff e o índice de links", "final"),
];

export const TODAS_AS_TAREFAS: Tarefa[] = [
  ...SECOES.flatMap(s => s.paginas.flatMap(p => (p.tarefas ?? []).map(x => ({ ...x, pagina: `p. ${p.n} · ${p.titulo}` })))),
  ...TAREFAS_GERAIS,
];
export const secaoPorId = (id: string) => SECOES.find(s => s.id === id);
export const rotaSecao = (s: Secao) => `/secao/${s.id}`;
export const paginasDe = (s: Secao) => {
  const a = s.paginas[0].n.split("–")[0], b = s.paginas[s.paginas.length - 1].n.split("–").pop();
  return a === b ? `p. ${a}` : `p. ${a}–${b}`;
};

/* ------------------------------------------------------------------ */
/* O histórico: o que veio antes, recolhido                             */
/* ------------------------------------------------------------------ */
const E1: Origem = "Entrega 1", E2: Origem = "Entrega 2";
export type Historico = { nome: string; itens: Item[] }[];
export const HISTORICO: Historico = [
  { nome: "As apresentações", itens: [
    { id: "h-apresentacao", titulo: "Entregas 1 e 2 · a apresentação completa", origem: E2, abrir: { pagina: "/apresentacao" }, previa: `${P}secao-capa-e1.jpg` },
  ]},
  { nome: "Entrega 1", itens: [
    sec("h-mapa", "O fluxograma do conceito", ["mapa"], E1),
    sec("h-materia", "Caminho Matéria · capa, descrição, racional", ["materia-capa", "materia-descricao", "materia-racional"], E1),
    sec("h-luz", "Caminho Luz · capa, descrição, racional", ["luz-capa", "luz-descricao", "luz-racional"], E1),
    sec("h-tipo-materia", "Matéria · tipografia", ["materia-tipografia"], E1),
    sec("h-tipo-luz", "Luz · tipografia", ["luz-tipografia"], E1),
    sec("h-mood-materia", "Matéria · moodboard", ["materia-moodboard"], E1),
    sec("h-mood-luz", "Luz · moodboard", ["luz-moodboard"], E1),
    sec("h-logo-e1", "O téra curvo, as variações e os símbolos", ["logo-e1"], E1),
    sec("h-logo-e1-mov", "O téra curvo em difração", ["logo-e1-movimento"], E1),
    sec("h-areia", "Areia · o wordmark preenchido por areia", ["areia"], E1),
  ]},
  { nome: "Entrega 2", itens: [
    sec("h-v0", "Logo 1 · cheio, sobre a grade, tratamentos", ["v0-marca", "v0-grade", "v0-trio"], E2),
    { id: "h-manual", titulo: "Manual Téra · construção e versões", origem: E2, abrir: { pagina: "/manual/index.html" }, previa: `${P}e2-manual.jpg` },
    sec("h-v1", "Logo 2 · v1 7×7", ["v1-trio", "v1-grade", "v1-filmes", "logolab", "v1-mockups"], E2),
    sec("h-v2", "Logo 3 · v2", ["v2-marca", "v2-trio"], E2),
    sec("h-v4", "Logo 4 · grotesca", ["v4-marca", "v4-variacoes", "v4-trio", "v4-mockups", "v4-cartazes", "v4-prismas"], E2),
  ]},
  { nome: "Laboratório", itens: [
    video("h-chapas", "Chapas, com a assinatura estudada", MOV + "chapas_16x9.mp4", "Laboratório"),
    video("h-materia", "Matéria, com a assinatura estudada", MOV + "materia_16x9.mp4", "Laboratório"),
    video("h-aparecimento", "Aparecimento, com a assinatura estudada", MOV + "aparecimento_16x9.mp4", "Laboratório"),
    { ...ferr("h-estudos", "Os estudos das assinaturas (rodadas 1 e 2)", "/estudos/"), previa: `${P}lab-estudos.jpg` },
    cap("lab-marca", "A marca Téra e as assinaturas", "/identidade/#marca"),
    { ...mov("primeiros"), id: "h-primeiros" },
    mov("aparecimento"),
    { ...ferr("h-manual-lab", "O manual em folhas, para PDF", "/manual-tera-bradesco/"), previa: `${P}lab-manual.jpg` },
  ]},
];

/* ------------------------------------------------------------------ */
/* O texto de cada página do livro: o que ela diz e o que precisa       */
/* ------------------------------------------------------------------ */
export const TEXTO_DA_PAGINA: Record<string, string> = {
  "1": "A capa: a sala, com os véus da capa da Entrega 1, e a logo oficial no centro.",
  "2": "O sumário: as oito seções do livro, com as páginas.",
  "3": "A construção do conceito, o fluxograma da Entrega 1 evoluído: 01, o nome; 02, a obra.",
  "4": "A construção do conceito: 03, a categoria; 04, o conceito, da matéria à luz e da luz à matéria.",
  "5": "A construção do conceito: 05, a fusão. Os dois caminhos num sistema só, com os fechos do fluxograma e a frase da matriz da Entrega 2.",
  "6": "O manifesto, na folha branca, como na Entrega 1. O segundo parágrafo troca “dois caminhos” pela fusão, mantendo as frases aprovadas: é o único texto para validar.",
  "7": "A logo aprovada em 23/11/2026: TÉRA com BRADESCO, horizontal e vertical, preta e branca. Os arquivos como foram recebidos, sem alteração.",
  "8": "Como a logo é construída: o módulo, as medidas, o 1,5u e o acento, que vem da Casa Bradesco: o contorno do ícone dela, reduzido a 30% (1,5u).",
  "9": "As versões, horizontal e vertical, e as cores da logo: preto, branco e sobre imagem. A base é a cor estudada no laboratório, com a assinatura anterior.",
  "10": "A área de proteção (3u), as reduções e o tamanho mínimo, medidos na logo oficial; as distâncias numa peça (margem 3u, vãos de 3u, pé de 6u) e a zona da interface nas telas 9:16: a informação fica fora dos 14% de cima e dos 35% de baixo, e as peças 9:16 do grid já saem assim.",
  "11": "A logo em movimento: primeiro o motion da logo, uma ferramenta só, com os quatro modos (areia, pontos, câmera e vetor) ao vivo na logo oficial; depois os vídeos. Chapas, Matéria e Aparecimento, refeitos com os vetores oficiais (26/11), com a mesma câmera, a mesma luz e os mesmos tempos dos movimentos aprovados. Cada um nas duas versões; no pacote, também em 9:16, 4:5 e 1:1. Para revisar no Encontro 1.",
  "12": "O convívio com a Casa Bradesco e o Bradesco. O laboratório tem a base; revisar com a logo oficial.",
  "13": "Os usos corretos: os fundos, o contraste medido sobre cada cor da paleta (4,5:1) e as circunstâncias: sobre o vídeo, sobre a imagem clara, no avatar, na Tela 1, na régua e em movimento. O avatar: a vertical com 72% do diâmetro, com os arquivos no pacote.",
  "14": "Os usos incorretos, doze casos com a logo oficial; e as condições de uso, regra por regra, com o estado de cada uma: aprovada, medida, proposta ou pendente.",
  "15": "A Tera-VF, a fonte criada para o Téra, inteira: a construção, as versões e os caracteres. Aprovada na Entrega 2.",
  "16": "As famílias do sistema: Mundial, leve, nos títulos e no texto; Indivisible na informação.",
  "17": "Como compor: hierarquia, escala, entrelinha e o convívio do texto com a logo. Está por fazer; a referência em movimento são os estudos tipográficos.",
  "18": "A paleta como foi apresentada: Matéria e Luz e a Cromática, que dá a cor de cada evento. Revisar para a fusão.",
  "19": "Os códigos de cada cor: CMYK, RGB, HEX e Pantone.",
  "20": "A matriz da sala, aprovada na Entrega 2: o módulo de 48 cm, a parede de 32 × 17 e o ponto de perspectiva. A logo oficial é testada nessas regras.",
  "21": "O grid em cada formato, refeito com a logo oficial. A base é o grid do laboratório.",
  "22": "A composição e o movimento nos layouts. A base está no laboratório; refazer com a logo oficial para o Encontro 2.",
  "23": "Os grafismos da matriz: a grade, a diagonal de 45° e a sala em perspectiva; as regras (o fio, os campos, o recorte na área de proteção) e as composições com a logo oficial, nos formatos. Proposta para validar.",
  "24": "A direção de imagem: a matéria em relevo, a sala, a luz. As peças “Da matéria à luz” mostram o tratamento de imagem apresentado na Entrega 2.",
  "25": "O key visual: a sala em perspectiva e a Tela 1 acesa no fundo, com a logo no ponto de fuga; em imagem e animado. Proposta para validar.",
  "26": "O painel 32K de frente, em escala (15,36 × 8,16 m), com o movimento da logo. E o formato de entrega: 32:17, com o mestre em 7680 × 4080 (240 px por quadrado de 48 cm); a especificação do cliente só confirma a resolução nativa.",
  "27": "O OOH digital: o totem 9:16 e a tela de rua 16:9, com os movimentos. Os dois formatos da mídia digital de rua saem prontos; outros seguem o grid.",
  "28": "Reels e Stories em 9:16, no celular: o movimento, o story de evento e a zona da interface.",
  "29": "O post 4:5 no feed, estático (o carrossel do grid) e animado (o movimento em 4:5, 1080 × 1350, que também está no pacote).",
  "30": "A página final: o pacote de arquivos e os créditos.",
};

/* a premissa da etapa, combinada em 25/11 */
export const PREMISSA = [
  "O que já foi apresentado ao cliente está aprovado e não se revalida.",
  "A logo oficial de 23/11/2026 é a base de tudo e não se redesenha.",
  "O projeto é motion first: o movimento está em todas as seções.",
  "O foco da produção são os movimentos da logo e as animações dos mockups.",
];
