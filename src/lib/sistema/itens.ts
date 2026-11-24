import movimentosLab from "./movimentos-lab.json";

/* TÉRA · a etapa final, na ordem do contrato
   Uma lista para decidir item por item, no pente fino. A ordem de leitura é a
   do que o contrato pede (com o conceito na abertura). Cada etapa tem as mesmas
   partes: o que temos, em movimento (o projeto é motion first), o que falta e,
   quando ajuda, uma referência recolhida. Cada coisa aparece uma vez só; o que
   já foi superado fica no Histórico, recolhido e sem validação.
   Nada começa decidido: a decisão é da reunião. */

export type Decisao = "aprovado" | "ajustar" | "descartar" | "desenvolver";
export type Origem = "Logo oficial" | "Entrega 1" | "Entrega 2" | "Laboratório" | "A desenvolver";
export type Video = { src: string; cartaz?: string; titulo?: string };

/* como o item se abre, no lugar */
export type Abrir =
  | { secao: string[] }              // seções da apresentação (ou do sistema), inteiras
  | { capitulo: string; lab: string } // um capítulo do laboratório: a imagem inteira dele + o link
  | { ferramenta: string }           // uma ferramenta: abre em outra aba
  | { pagina: string }               // uma página deste site: abre em outra aba
  | { video: string }
  | { imagem: string }
  | { serie: Video[] };

export type Item = {
  id: string;
  titulo: string;
  sobre?: string;
  origem: Origem;
  previa?: string;                   // imagem ou .mp4
  abrir?: Abrir;
};
export type Parte = "temos" | "movimento" | "falta" | "referencia";
export type Grupo = { parte: Parte; nome?: string; sobre?: string; itens: Item[] };
export type Etapa = { id: string; n: string; nome: string; pedido: string; sobre: string; grupos: Grupo[] };

export const PARTES: Record<Parte, string> = {
  temos: "O que temos",
  movimento: "Em movimento",
  falta: "O que falta",
  referencia: "Referência",
};

export const DECISOES: Record<Decisao, { nome: string; sobre: string; cor: string; tecla: string }> = {
  aprovado: { nome: "Aprovado", sobre: "Entra como está", cor: "#8fd19e", tecla: "1" },
  ajustar: { nome: "Ajustar", sobre: "Entra, com ajustes", cor: "#e2b860", tecla: "2" },
  descartar: { nome: "Descartar", sobre: "Não entra", cor: "#ef8a7a", tecla: "3" },
  desenvolver: { nome: "Desenvolver", sobre: "Ainda não existe; é trabalho desta etapa", cor: "#8fb3ff", tecla: "4" },
};
export const ORDEM_DECISOES: Decisao[] = ["aprovado", "ajustar", "descartar", "desenvolver"];

export const LAB = "https://tera-ferramentas-ns-projects-0fd36b52.vercel.app";
const P = "/sistema/previas/";
const C = "/sistema/capitulos/";
const E1: Origem = "Entrega 1", E2: Origem = "Entrega 2", LB: Origem = "Laboratório", OF: Origem = "Logo oficial", NV: Origem = "A desenvolver";

const sec = (id: string, titulo: string, secao: string[], origem: Origem, sobre?: string): Item =>
  ({ id, titulo, sobre, origem, abrir: { secao }, previa: `${P}secao-${secao[0]}.jpg` });
const cap = (id: string, titulo: string, lab: string, sobre?: string): Item =>
  ({ id, titulo, sobre, origem: LB, abrir: { capitulo: `${C}${id}.jpg`, lab }, previa: `${P}${id}.jpg` });
const ferr = (id: string, titulo: string, url: string, sobre?: string): Item =>
  ({ id, titulo, sobre, origem: LB, abrir: { ferramenta: url }, previa: `${P}${id}.jpg` });
const video = (id: string, titulo: string, src: string, origem: Origem, sobre?: string): Item =>
  ({ id, titulo, sobre, origem, abrir: { video: src }, previa: src });
const falta = (id: string, titulo: string, sobre?: string): Item => ({ id, titulo, sobre, origem: NV });

/* os estudos de movimento do laboratório (rodada 2), por movimento */
type LabMov = { id: string; nome: string; sobre?: string; series: { nome: string; videos: Video[] }[] };
const mov = (id: string): Item => {
  const m = (movimentosLab as LabMov[]).find(x => x.id === id)!;
  const videos = m.series.flatMap(s => s.videos.map(v => ({ ...v, titulo: s.nome + (v.titulo ? " · " + v.titulo : "") })));
  return {
    id: `mov-${m.id}`, titulo: `${m.nome} · ${videos.length} vídeos`, origem: LB,
    sobre: m.sobre, previa: videos[0]?.src, abrir: { serie: videos },
  };
};
const MOV = LAB + "/biblioteca/arquivos/movimento/tera-bradesco_empilhada-25_";

export const ETAPAS: Etapa[] = [
  {
    id: "abertura", n: "0", nome: "Conceito e manifesto",
    pedido: "Não está no contrato: a abertura do brand book",
    sobre: "O conceito da identidade e o manifesto, como foram apresentados na Entrega 1. Para rediagramar e revisar para a fusão.",
    grupos: [
      { parte: "temos", itens: [
        sec("conceito", "O conceito · da matéria à luz", ["conceito"], E1, "O geodo, a tese e o percurso em cinco frases."),
        sec("manifesto", "O manifesto · uma identidade para espetáculos que ainda não existem", ["manifesto"], E1, "O texto ainda fala em dois caminhos."),
      ]},
      { parte: "falta", itens: [
        falta("f-abertura", "Rediagramar o conceito e o manifesto, e revisar o texto para a fusão"),
      ]},
    ],
  },
  {
    id: "logo", n: "1.1", nome: "Logo e versões",
    pedido: "Brand book · logo e versões",
    sobre: "Só a logo aprovada em 23/11/2026: TÉRA com BRADESCO, horizontal e vertical, preta e branca. Os arquivos como foram recebidos; não se redesenha.",
    grupos: [
      { parte: "temos", itens: [
        { ...sec("oficial-horizontal", "A logo oficial · horizontal", ["oficial-horizontal"], OF), sobre: "Branca sobre preto e preta sobre branco." },
        { ...sec("oficial-vertical", "A logo oficial · vertical", ["oficial-vertical"], OF), sobre: "Branca sobre preto e preta sobre branco." },
      ]},
      { parte: "movimento", itens: [
        falta("f-logo-mov", "Os três movimentos da logo, com os vetores oficiais", "Chapas, Matéria e Aparecimento, refeitos com a logo oficial. As gravações antigas estão na referência, abaixo."),
      ]},
      { parte: "falta", itens: [
        falta("f-construcao", "A construção cotada e a justificativa do acento", "O acento da logo oficial tem um argumento próprio."),
        falta("f-versoes", "As versões e o uso de cada uma"),
      ]},
      { parte: "referencia", nome: "Os movimentos gravados com a assinatura estudada", sobre: "Base para refazer com a oficial.", itens: [
        video("ref-chapas", "Chapas", MOV + "chapas_16x9.mp4", LB),
        video("ref-materia", "Matéria", MOV + "materia_16x9.mp4", LB),
        video("ref-aparecimento", "Aparecimento", MOV + "aparecimento_16x9.mp4", LB),
        { ...ferr("ref-assinatura", "A ferramenta Assinatura: compõe, mede e anima", "/laboratorio/#assinatura"), previa: `${P}tool-assinatura.jpg` },
      ]},
    ],
  },
  {
    id: "tipografia", n: "1.2", nome: "Tipografia",
    pedido: "Brand book · tipografia",
    sobre: "A Tera-VF, a fonte criada para o Téra, e as duas famílias do sistema: Mundial e Indivisible. O que mais falta aqui é a forma de compor e os usos.",
    grupos: [
      { parte: "temos", itens: [
        { id: "tera-vf", titulo: "Tera-VF · a fonte variável do Téra", origem: E2, abrir: { pagina: "/manual/lab/index.html" }, previa: `${P}e2-tera-vf.jpg`, sobre: "No Poster Lab. Falta confirmar o termo de uso para o cliente." },
        sec("tipo-sistema", "Mundial e Indivisible · as famílias do sistema", ["tipo-sistema"], LB, "Mundial leve nos títulos e no texto; Indivisible na informação."),
      ]},
      { parte: "movimento", itens: [
        mov("tipografica"),
      ]},
      { parte: "falta", itens: [
        falta("f-composicao", "A composição tipográfica e os usos", "Hierarquia, escala, entrelinha, caixa-alta; como o texto convive com a logo."),
      ]},
    ],
  },
  {
    id: "paleta", n: "1.3", nome: "Paleta",
    pedido: "Brand book · paleta",
    sobre: "Tudo o que já foi proposto de cor, à vista, para alinhar a paleta revista.",
    grupos: [
      { parte: "temos", itens: [
        sec("paleta-materia", "Matéria · Branco Cal, Preto Subsolo, Cimento, Terra, Corten, Ocre", ["materia-paleta"], E1),
        sec("paleta-luz", "Luz · branco, preto e a luz em gradiente", ["luz-paleta"], E1),
        cap("lab-cor", "A cor no laboratório", "/identidade/#cor"),
        ferr("tool-cromatica", "Cromática · a cor de cada evento, da data e do nome", "/laboratorio/#cromatica"),
      ]},
      { parte: "movimento", itens: [
        sec("capa-e2", "A luz em ressonância · capa da Entrega 2", ["capa-e2"], E2),
        video("gradiente-capa", "O gradiente em movimento · capa", "/media/entrega2-capa.mp4", E2),
        video("gradiente-peca", "O gradiente em movimento · peça", "/media/mockup-gradiente.mp4", E2),
      ]},
      { parte: "falta", itens: [
        falta("f-paleta", "A paleta revista, com CMYK, RGB, HEX e Pantone"),
      ]},
    ],
  },
  {
    id: "grid", n: "1.4", nome: "Grids e composição",
    pedido: "Brand book · grids e composição",
    sobre: "Para refazer com a logo oficial. Aqui só as regras, para testar se a nova construção as segue; as aplicações ficam de fora.",
    grupos: [
      { parte: "temos", nome: "As regras", itens: [
        sec("defesa", "A matriz 1:1 e o ponto de perspectiva", ["defesa"], E2, "O módulo de 48 cm, a parede de 32 × 17, a diagonal de 45°."),
        cap("lab-modulo", "O módulo e do módulo à peça", "/identidade/grid/#modulo"),
        cap("lab-formatos", "O grid nos formatos: margens e campos", "/identidade/grid/#formatos"),
        cap("lab-grid-regras", "As regras do grid e o que não se faz", "/identidade/grid/#regras"),
      ]},
      { parte: "movimento", itens: [
        cap("lab-layouts", "Os layouts em movimento: tempos e entradas", "/movimento/#layouts"),
      ]},
      { parte: "falta", itens: [
        falta("f-grid-teste", "Testar a construção da logo oficial nessas regras"),
        falta("f-grid", "O grid refeito com a logo oficial"),
      ]},
    ],
  },
  {
    id: "grafismos", n: "1.5", nome: "Grafismos",
    pedido: "Brand book · grafismos",
    sobre: "Os grafismos vêm do laboratório, das aplicações já feitas e do conceito, não do moodboard. Os candidatos já existem em movimento.",
    grupos: [
      { parte: "movimento", nome: "Os candidatos", sobre: "Cada um com a peça de onde vem.", itens: [
        mov("chapas"),
        mov("materia"),
        { ...ferr("pontos", "Pontos · a matéria em partículas", "/estudos/2/movimentos/"), previa: `${P}lab-pontos.jpg` },
        mov("luz"),
        mov("camera"),
      ]},
      { parte: "falta", itens: [
        falta("f-grafismos", "O conjunto de grafismos e as regras de uso"),
      ]},
    ],
  },
  {
    id: "imagem", n: "1.6", nome: "Direção de imagem e KVs",
    pedido: "Brand book · direção de imagem e KVs",
    sobre: "Uma área para entender antes de decidir: as peças onde a imagem já foi trabalhada. O que se avalia é o tratamento da imagem, não a logo que está nelas.",
    grupos: [
      { parte: "temos", itens: [
        sec("da-materia-a-luz-1", "“Da matéria à luz” · peças 1 a 5", ["v2-mockups-a"], E2, "A sala e a matéria em relevo, com o título."),
        sec("da-materia-a-luz-2", "“Da matéria à luz” · peças 6 a 10", ["v2-mockups-b"], E2),
        ferr("tool-materia", "Matéria · a imagem em relevo, malha e profundidade", "/laboratorio/#materia", "A ferramenta que gera essas imagens."),
        { id: "foto-sala", titulo: "A sala, em foto", origem: E1, previa: "/brand/capa-sala.jpg", abrir: { imagem: "/brand/capa-sala.jpg" } },
        ferr("tool-sala", "Sala · a câmera e as faces da tela", "/laboratorio/#sala", "Para compor o KV na parede da sala."),
      ]},
      { parte: "movimento", itens: [
        sec("sala-mov", "A sala em movimento", ["sala"], E2),
        video("orbita", "A órbita da sala (foto de Carol Cerejo)", LAB + "/comum/imagens/sala-orbita.mp4", LB),
      ]},
      { parte: "falta", itens: [
        falta("f-direcao", "A direção de imagem: o que se faz e o que não"),
        falta("f-kv", "O key visual"),
      ]},
    ],
  },
  {
    id: "regras", n: "1.7", nome: "Regras de uso",
    pedido: "Brand book · hierarquia, proporções, área de proteção, reduções, usos corretos e incorretos",
    sobre: "A base existe no laboratório, feita para a assinatura estudada. Tudo para rever com a logo oficial.",
    grupos: [
      { parte: "temos", nome: "A base", itens: [
        cap("lab-construcao", "A construção: unidade, espaço, proteção e mínimo", "/identidade/#construcao"),
        cap("lab-casa", "Com as outras marcas: a Casa Bradesco e o Bradesco", "/identidade/#casa"),
      ]},
      { parte: "movimento", itens: [
        cap("lab-entradas", "As entradas da logo: tempos e regras", "/movimento/#entradas"),
      ]},
      { parte: "falta", itens: [
        falta("f-hierarquia", "Hierarquia e proporções"),
        falta("f-protecao", "Área de proteção"),
        falta("f-reducoes", "Reduções e tamanho mínimo"),
        falta("f-cor-logo", "A cor da logo: preto, branco e sobre imagem"),
        falta("f-usos-corretos", "Usos corretos"),
        falta("f-usos-incorretos", "Usos incorretos"),
      ]},
    ],
  },
  {
    id: "arquivos", n: "2", nome: "Arquivos-fonte",
    pedido: "Arquivos abertos, organizados e nomeados",
    sobre: "O pacote, na estrutura aprovada em 24/11. Cada linha depende de uma etapa do brand book.",
    grupos: [
      { parte: "falta", itens: [
        falta("pk-brandbook", "O brand book em PDF, de 24 a 32 páginas"),
        falta("pk-logo", "Logo e versões em AI, EPS, SVG e PDF, e em PNG transparente e JPG", "O exportador pelo Illustrator já existe. Depende da 1.1."),
        falta("pk-layouts", "Layouts editáveis do sistema (AI)", "Depende da 1.4."),
        falta("pk-kv", "Mockup · key visual"),
        falta("pk-32k", "Mockup · painel 32K"),
        falta("pk-ooh", "Mockup · OOH digital"),
        falta("pk-916", "Mockup · Reels e Stories 9:16"),
        falta("pk-45", "Mockup · peça estática social 4:5"),
        falta("pk-tipo", "A Tera-VF e a lista das fontes de terceiros com as licenças", "Depende da 1.2."),
        falta("pk-paleta", "A paleta com CMYK, RGB, HEX e Pantone", "Depende da 1.3."),
        falta("pk-assets", "Grafismos, ícones, imagens e demais assets", "Depende da 1.5 e da 1.6."),
      ]},
      { parte: "referencia", nome: "O que já existe de aplicação e de arquivo", sobre: "Feito com as marcas anteriores; serve de base.", itens: [
        cap("lab-aplicacoes", "Aplicações no laboratório: a Tela 1, a sala, os formatos", "/identidade/#aplicacoes"),
        cap("lab-composicoes", "As composições: evento, imagem, tipografia", "/identidade/grid/#possibilidades"),
        sec("mockups-logo1", "Porta, boné e gradiente (Logo 1)", ["v0-mockups"], E2),
        ferr("lab-biblioteca", "A biblioteca do laboratório: os arquivos e a regra de nomes", "/biblioteca/"),
      ]},
    ],
  },
  {
    id: "handoff", n: "3", nome: "Handoff",
    pedido: "Uma chamada de até 60 minutos com o time do cliente",
    sobre: "A chamada é sua. Daqui sai o roteiro e o índice de links.",
    grupos: [
      { parte: "falta", itens: [
        falta("f-handoff", "O roteiro da chamada e o índice de links do pacote"),
      ]},
    ],
  },
];

/* ------------------------------------------------------------------ */
/* O histórico: o que veio antes, recolhido, sem validação              */
/* ------------------------------------------------------------------ */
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
    { ...ferr("h-estudos", "Os estudos das assinaturas (rodadas 1 e 2)", "/estudos/"), previa: `${P}lab-estudos.jpg` },
    cap("lab-marca", "A marca Téra e as assinaturas", "/identidade/#marca"),
    { ...mov("primeiros"), id: "h-primeiros" },
    mov("aparecimento"),
    { ...ferr("h-manual-lab", "O manual em folhas, para PDF", "/manual-tera-bradesco/"), previa: `${P}lab-manual.jpg` },
  ]},
];

export const etapaPorId = (id: string) => ETAPAS.find(e => e.id === id);
export const itensDe = (e: Etapa) => e.grupos.filter(g => g.parte !== "referencia").flatMap(g => g.itens);
export const rota = (e: Etapa) => `/etapa/${e.id}`;
