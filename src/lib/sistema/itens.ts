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
      { n: "3", titulo: "O conceito", folhas: ["nomeObra", "categoriaConceito", "fusao"],
        referencia: [sec("fluxograma", "O fluxograma: a construção do conceito", ["mapa"], A1)],
        tarefas: [t("t-conceito", "Rediagramar o conceito para o brand book", "e1")] },
      { n: "4", titulo: "O manifesto", folhas: ["manifesto"],
        referencia: [sec("manifesto", "O manifesto", ["manifesto"], A1)],
        tarefas: [t("t-manifesto", "Revisar o texto para a fusão e rediagramar", "e1")] },
    ],
  },
  {
    id: "logo", nome: "A logo",
    sobre: "A logo oficial de 23/11/2026, horizontal e vertical: a construção, as versões, as regras e o movimento.",
    paginas: [
      { n: "5", titulo: "A logo oficial",
        temos: [
          { ...sec("oficial-horizontal", "Horizontal · branca e preta", ["oficial-horizontal"], OF, "Os arquivos recebidos, sem alteração.", true) },
          { ...sec("oficial-vertical", "Vertical · branca e preta", ["oficial-vertical"], OF, "Os arquivos recebidos, sem alteração.", true) },
        ] },
      { n: "6", titulo: "A construção e o acento", sobre: "O acento é o ícone da Casa Bradesco, reduzido a 30% (1,5u).",
        tarefas: [t("t-construcao", "A construção cotada e a justificativa do acento", "e1")] },
      { n: "7", titulo: "Versões e cores",
        temos: [cap("lab-cor", "A cor da assinatura no laboratório", "/identidade/#cor")],
        tarefas: [t("t-versoes", "As versões e as cores da logo (preto, branco, sobre imagem)", "e1")] },
      { n: "8", titulo: "Área de proteção e reduções",
        temos: [cap("lab-construcao", "A régua: unidade, espaço, proteção e mínimo", "/identidade/#construcao")],
        tarefas: [t("t-protecao", "A área de proteção e as reduções com a logo oficial", "e1")] },
      { n: "9", titulo: "A logo em movimento", sobre: "Três animações com a logo oficial, uma para cada função.",
        temos: [
          video("mov-logo-pelo-espaco", "Logo pelo espaço", MO + "logo-pelo-espaco_16x9.mp4", OF),
          video("mov-acento-abre", "Acento · Abre", MO + "acento-abre_16x9.mp4", OF),
          video("mov-aparecimento-v", "Aparecimento · vertical", MO + "aparecimento-vertical_16x9.mp4", OF),
          video("mov-aparecimento-h", "Aparecimento · horizontal", MO + "aparecimento-horizontal_16x9.mp4", OF),
          cap("lab-entradas", "As entradas: tempos e regras", "/movimento/#entradas"),
        ],
        tarefas: [
          t("t-mov-chapas", "Chapas com os vetores oficiais", "e1"),
          t("t-mov-materia", "Matéria com os vetores oficiais", "e1"),
          t("t-mov-aparecimento", "Aparecimento com os vetores oficiais", "e1"),
        ] },
      { n: "10", titulo: "Com as outras marcas",
        temos: [cap("lab-casa", "O convívio com a Casa Bradesco e o Bradesco", "/identidade/#casa")],
        tarefas: [t("t-convivio", "Rever o convívio com a logo oficial", "e1")] },
      { n: "11", titulo: "Usos corretos", tarefas: [t("t-usos-corretos", "Os usos corretos", "e1")] },
      { n: "12", titulo: "Usos incorretos",
        temos: [cap("lab-grid-regras", "As regras e o que não se faz", "/identidade/grid/#regras")],
        tarefas: [t("t-usos-incorretos", "Os usos incorretos", "e1")] },
    ],
  },
  {
    id: "tipografia", nome: "Tipografia",
    sobre: "A Tera-VF, a fonte criada para o Téra, e as famílias do sistema, Téra Voz e Téra Texto.",
    paginas: [
      { n: "13", titulo: "Três letras, três papéis",
        temos: [
          { ...sec("tera-vf", "A Tera-VF: construção, versões e a fonte inteira", ["manual"], A2, "O manual da fonte, como foi apresentado na Entrega 2.", true), previa: `${P}e2-manual.jpg` },
          { id: "poster-lab", titulo: "Poster Lab · cartazes com a Tera-VF", origem: A2, abrir: { pagina: "/manual/lab/index.html" }, previa: `${P}e2-tera-vf.jpg` },
        ],
        tarefas: [t("t-tera-vf-termo", "Confirmar o termo de uso da Tera-VF para o cliente", "e1")] },
      { n: "14", titulo: "Téra Voz e Téra Texto",
        temos: [{ ...sec("tipo-sistema", "As famílias do sistema", ["tipo-sistema"], BL, "Téra Voz nos títulos; Téra Texto na informação.", true), naLeitura: true }],
        tarefas: [t("t-licencas", "A Téra Voz (Gantari) e a Téra Texto (Wix Madefor Text) em arquivo, com a licença OFL", "final", "As duas são livres: podem ir no pacote, no site e em aplicativo.")] },
      { n: "15", titulo: "A hierarquia das mensagens",
        temos: [mov("tipografica")],
        tarefas: [t("t-composicao", "A composição tipográfica e os usos: hierarquia, escala, convívio com a logo", "e1")] },
    ],
  },
  {
    id: "paleta", nome: "Paleta",
    sobre: "A cor da Téra: as paletas apresentadas, revistas, e os códigos.",
    paginas: [
      { n: "16", titulo: "A paleta",
        temos: [
          sec("paleta-materia", "Matéria · Branco Cal, Preto Subsolo, Cimento, Terra, Corten, Ocre", ["materia-paleta"], A1),
          sec("paleta-luz", "Luz · branco, preto e a luz em gradiente", ["luz-paleta"], A1),
          sec("capa-e2", "A luz em movimento · capa da Entrega 2", ["capa-e2"], A2),
          ferr("tool-cromatica", "Cromática · a cor de cada evento", "/laboratorio/#cromatica"),
        ],
        tarefas: [t("t-paleta", "A paleta revista para a fusão", "e1")] },
      { n: "17", titulo: "Os códigos", tarefas: [t("t-codigos", "CMYK, RGB e HEX de cada cor", "e1")] },
    ],
  },
  {
    id: "grid", nome: "Grid e composição",
    sobre: "A matriz da sala, o módulo e o grid nos formatos, refeitos com a logo oficial.",
    paginas: [
      { n: "18", titulo: "O grid",
        temos: [
          sec("defesa", "A matriz 1:1 e o ponto de perspectiva", ["defesa"], A2),
          cap("lab-modulo", "O módulo e do módulo à peça", "/identidade/grid/#modulo"),
        ],
        tarefas: [t("t-grid-teste", "Testar a construção da logo oficial nas regras da matriz", "e1")] },
      { n: "19", titulo: "As regras",
        tarefas: [t("t-grid", "O grid refeito com a logo oficial", "e1")] },
      { n: "20", titulo: "A imagem grande" },
      { n: "21", titulo: "O elemento sozinho",
        temos: [cap("lab-formatos", "Margens e campos em cada formato", "/identidade/grid/#formatos")] },
      { n: "22", titulo: "A marca expandida",
        temos: [
          cap("lab-composicoes", "As composições: evento, imagem, tipografia", "/identidade/grid/#possibilidades"),
          cap("lab-layouts", "Os layouts em movimento", "/movimento/#layouts"),
        ],
        tarefas: [t("t-layouts", "As composições e o movimento nos layouts, com a logo oficial", "e2")] },
      { n: "23", titulo: "O acervo de movimento" },
    ],
  },
  {
    id: "imagem", nome: "Grafismos e imagem",
    sobre: "Os grafismos, tirados do laboratório e do conceito; a direção de imagem; o key visual.",
    paginas: [
      { n: "24", titulo: "Grafismos",
        temos: [mov("chapas"), mov("materia"), ferr("pontos", "Pontos · a matéria em partículas", "/estudos/2/movimentos/", undefined, `${P}lab-pontos.jpg`), mov("luz"), mov("camera")],
        tarefas: [t("t-grafismos", "O conjunto de grafismos e as regras de uso", "e2")] },
      { n: "25", titulo: "Direção de imagem",
        temos: [
          sec("da-materia-a-luz-1", "“Da matéria à luz” · peças 1 a 5", ["v2-mockups-a"], A2),
          sec("da-materia-a-luz-2", "“Da matéria à luz” · peças 6 a 10", ["v2-mockups-b"], A2),
          ferr("tool-materia", "Matéria · a imagem em relevo e profundidade", "/laboratorio/#materia"),
          sec("sala-mov", "A sala em movimento", ["sala"], A2),
          video("orbita", "A órbita da sala (foto de Carol Cerejo)", LAB + "/comum/imagens/sala-orbita.mp4", BL),
        ],
        tarefas: [t("t-direcao", "A direção de imagem: o que se faz e o que não", "e2")] },
      { n: "26", titulo: "Key visual",
        temos: [ferr("tool-sala", "Sala · a câmera e as faces da tela", "/laboratorio/#sala")],
        tarefas: [t("t-kv", "O key visual, em imagem e animado", "e2")] },
    ],
  },
  {
    id: "aplicacoes", nome: "Aplicações",
    sobre: "As peças que o contrato pede, em imagem e em vídeo: a parede, a rua e as redes.",
    paginas: [
      { n: "27", titulo: "Painel 32K · a Tela 1",
        temos: [cap("lab-aplicacoes", "A Tela 1 e a sala, no laboratório", "/identidade/#aplicacoes")],
        tarefas: [
          t("t-32k-spec", "Receber do cliente a especificação do painel 32K", "e1"),
          t("t-32k", "O mockup animado do painel 32K", "e2"),
        ] },
      { n: "28", titulo: "OOH digital", tarefas: [t("t-ooh", "O mockup animado do OOH digital", "e2")] },
      { n: "29", titulo: "As redes · Reels, Stories e post 4:5", tarefas: [t("t-916", "O mockup animado 9:16", "e2")] },
      { n: "30", titulo: "O conjunto",
        temos: [{ ...sec("mockups-logo1", "Porta, boné e gradiente (Logo 1)", ["v0-mockups"], A2), foraDaLeitura: true }],
        tarefas: [t("t-45", "O mockup 4:5, estático e animado", "e2")] },
    ],
  },
  {
    id: "fechamento", nome: "Fechamento",
    sobre: "A última página do livro e o pacote de arquivos, na estrutura aprovada em 24/11.",
    paginas: [
      { n: "31", titulo: "Arquivos e créditos", tarefas: [t("t-creditos", "A página de arquivos e créditos", "final")] },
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
  "1": "A capa: só a logo oficial, sem nada no fundo.",
  "2": "O sumário: as oito seções do livro, com as páginas.",
  "3": "O conceito, numa página: o nome e a obra, a categoria e o conceito, da matéria à luz e da luz à matéria, e a fusão.",
  "4": "O manifesto, na folha branca, como na Entrega 1. O segundo parágrafo troca “dois caminhos” pela fusão, mantendo as frases aprovadas: é o único texto para validar.",
  "5": "A logo aprovada em 23/11/2026: TÉRA com BRADESCO, horizontal e vertical, preta e branca. Os arquivos como foram recebidos, sem alteração.",
  "6": "Como a logo é construída: o módulo, as medidas, o 1,5u e o acento, que vem da Casa Bradesco: o contorno do ícone dela, reduzido a 30% (1,5u).",
  "7": "As versões, horizontal e vertical, e as cores da logo: preto, branco e sobre imagem. A base é a cor estudada no laboratório, com a assinatura anterior.",
  "8": "A área de proteção (3u), as reduções e o tamanho mínimo, medidos na logo oficial; as distâncias numa peça (margem 3u, vãos de 3u, pé de 6u) e a zona da interface nas telas 9:16: a informação fica fora dos 14% de cima e dos 35% de baixo, e as peças 9:16 do grid já saem assim.",
  "9": "A logo em movimento: Aparecimento, as letras se abrem no lugar; Chapas, o nome em chapas de profundidade que se fecham. Feitos com os vetores oficiais, no fundo preto, em 16:9 e 9:16.",
  "10": "O convívio com a Casa Bradesco e o Bradesco. O laboratório tem a base; revisar com a logo oficial.",
  "11": "Os usos corretos: os fundos, o contraste medido sobre cada cor da paleta (4,5:1) e as circunstâncias: sobre o vídeo, sobre a imagem clara, no avatar, na Tela 1, na régua e em movimento. O avatar: a vertical com 72% do diâmetro, com os arquivos no pacote.",
  "12": "Os usos incorretos, doze casos com a logo oficial; e as condições de uso, regra por regra, com o estado de cada uma: aprovada, medida, proposta ou pendente.",
  "13": "A Tera-VF, a fonte criada para o Téra, inteira: a construção, as versões e os caracteres. Aprovada na Entrega 2.",
  "14": "As famílias do sistema: Téra Voz nos títulos; Téra Texto na informação.",
  "15": "Como compor: a hierarquia, os tamanhos de 2u a 6u, a entrelinha e as distâncias, tudo apoiado na margem esquerda.",
  "16": "A paleta: a Matéria, como foi apresentada na Entrega 1, e a Luz em dois tons, o rosa e o verde.",
  "17": "Os códigos de cada cor: HEX, RGB e CMYK.",
  "18": "O grid: cada formato tem um número inteiro de campos, a margem é meio campo, a logo ocupa 5 × 1 campos e a imagem vai até a borda.",
  "19": "As regras do grid: campo, margem, logo, imagem, elemento, informação, lista, título e texto.",
  "20": "A imagem grande: sobre a imagem, imagem em cima e programação.",
  "21": "O elemento sozinho no claro: tipografia e comunicado; e a tela 16:9.",
  "22": "A marca expandida: o carrossel em um grid só e o story.",
  "23": "O acervo de movimento: as regras (o fundo é a cena da Matéria, a logo inteira, o texto no grid, um movimento só e contínuo, a cena troca sem corte) e quatro pranchas com três variantes cada: logo (Assinatura, Luz, Matéria), texto com entrada, transição e saída (Palavra, Campo, Letreiro), transição de cena (Nuvem, Frente, Travessia) e cena (Linhas, Leque, Luz). No pacote, em 16:9 e 9:16.",
  "24": "Os grafismos: as texturas feitas na Matéria e o gerador que faz outras perto de uma base, sem repetir (06/12). Os grafismos da matriz (a grade, a diagonal de 45° e a sala) e as regras deles. E as mesmas texturas no Cal, o claro.",
  "25": "A direção de imagem: toda imagem passa pela Matéria. A receita (a foto da sala + a configuração guardada = a cena) nas três fotos de Carol Cerejo; as duas bases (Subsolo e Cal); as regras; e a cena da Matéria com as configurações que reabrem cada cena.",
  "26": "O key visual: a peça-base, feita só com o acervo de movimento. A textura da Matéria, a logo no grid e a informação nos cantos, em 16:9 e 9:16, parado e animado. Proposta para validar.",
  "27": "O painel 32K de frente, em escala (15,36 × 8,16 m), com o key visual em 32:17. E o formato de entrega: 32:17, com o mestre em 7680 × 4080 (240 px por quadrado de 48 cm); a especificação do cliente só confirma a resolução nativa.",
  "28": "O OOH digital: o totem 9:16 (o key visual) e a tela de rua 16:9 (a tela de evento do grid), sem aparelho nem moldura. Os dois formatos da mídia digital de rua saem prontos; outros seguem o grid.",
  "29": "As redes: Reels e Stories em 9:16 (o story do grid, a frase e a cena) e os três primeiros posts 4:5, parados e em movimento.",
  "30": "O conjunto: as peças do sistema juntas, da parede ao post, e a tabela dos formatos.",
  "31": "A página final: o pacote de arquivos e os créditos. E o fim: a câmera entra na luz.",
};

/* a premissa da etapa, combinada em 25/11 */
export const PREMISSA = [
  "O que já foi apresentado ao cliente está aprovado e não se revalida.",
  "A logo oficial de 23/11/2026 é a base de tudo e não se redesenha.",
  "O projeto é motion first: o movimento está em todas as seções.",
  "O foco da produção são os movimentos da logo e as animações dos mockups.",
];
