import movimentosLab from "./movimentos-lab.json";

/* TÉRA · a etapa final, item por item
   Tudo o que existe (Entregas 1 e 2, laboratório, logo oficial) e tudo o que
   falta, organizado nos capítulos do brand book, nas aplicações, nas
   ferramentas, nos entregáveis e no acervo. Nada é decidido aqui: cada item
   começa "a validar", e a decisão é da reunião (aprovado, ajustar, descartar,
   desenvolver). A sugestão, quando há, é só um ponto de partida. */

export type Decisao = "aprovado" | "ajustar" | "descartar" | "desenvolver";
export type Origem = "Logo oficial" | "Entrega 1" | "Entrega 2" | "Laboratório" | "A desenvolver";
export type Video = { src: string; cartaz?: string; titulo?: string };

/* como o item abre */
export type Abrir =
  | { secao: string[] }          // seções da apresentação, no visor
  | { lab: string }              // uma página do laboratório, neste mesmo site
  | { pagina: string }           // uma página deste site (manual, poster lab, apresentação)
  | { video: string }
  | { imagem: string; claro?: boolean }
  | { serie: Video[] };

export type Item = {
  id: string;
  titulo: string;
  sobre?: string;
  origem: Origem;
  previa?: string;               // imagem (ou vídeo .mp4) do cartão
  previaClara?: boolean;
  abrir?: Abrir;
  sugestao?: Decisao;
  frente?: string;               // a frente do plano (F1.1…), para o que falta
};
export type Grupo = { nome: string; sobre?: string; itens: Item[] };
export type Pagina = {
  id: string;                    // o caminho
  n?: string;
  nome: string;
  sobre: string;
  contrato?: string[];
  grupos: Grupo[];
};

export const DECISOES: Record<Decisao, { nome: string; sobre: string; cor: string }> = {
  aprovado: { nome: "Aprovado", sobre: "Entra como está", cor: "#8fd19e" },
  ajustar: { nome: "Ajustar", sobre: "Entra, com ajustes (ex.: refeito com a logo oficial)", cor: "#e2b860" },
  descartar: { nome: "Descartar", sobre: "Não entra; fica no histórico", cor: "#ef8a7a" },
  desenvolver: { nome: "Desenvolver", sobre: "Ainda não existe; é trabalho desta etapa", cor: "#8fb3ff" },
};
export const ORDEM_DECISOES: Decisao[] = ["aprovado", "ajustar", "descartar", "desenvolver"];

export const LAB = "https://tera-ferramentas-ns-projects-0fd36b52.vercel.app";
const P = "/sistema/previas/";     // as prévias capturadas
const E1: Origem = "Entrega 1", E2: Origem = "Entrega 2", LB: Origem = "Laboratório", OF: Origem = "Logo oficial";

const sec = (id: string, titulo: string, secao: string[], origem: Origem, sugestao?: Decisao, sobre?: string): Item =>
  ({ id, titulo, sobre, origem, sugestao, abrir: { secao }, previa: `${P}secao-${secao[0]}.jpg` });
const lab = (id: string, titulo: string, caminho: string, sugestao?: Decisao, sobre?: string): Item =>
  ({ id, titulo, sobre, origem: LB, sugestao, abrir: { lab: caminho }, previa: `${P}${id}.jpg` });
const falta = (id: string, titulo: string, frente?: string, sobre?: string): Item =>
  ({ id, titulo, sobre, frente, origem: "A desenvolver", sugestao: "desenvolver" });

/* os estudos de movimento do laboratório (rodada 2): um item por movimento */
type LabMov = { id: string; nome: string; sobre?: string; series: { nome: string; videos: Video[] }[] };
const SUG_MOV: Record<string, Decisao> = { chapas: "ajustar", materia: "ajustar", aparecimento: "ajustar" };
const ESTUDOS_MOV: Item[] = (movimentosLab as LabMov[]).map(m => {
  const videos = m.series.flatMap(s => s.videos.map(v => ({ ...v, titulo: s.nome + (v.titulo ? " · " + v.titulo : "") })));
  return {
    id: `estudo-mov-${m.id}`, titulo: `${m.nome} · ${videos.length} vídeos`, origem: LB, sugestao: SUG_MOV[m.id],
    sobre: (m.sobre ?? "") + " Séries: " + m.series.map(s => s.nome).join(", ") + ".",
    previa: videos[0]?.cartaz, abrir: { serie: videos },
  };
});

const MOV = LAB + "/biblioteca/arquivos/movimento/tera-bradesco_empilhada-25_";

/* ------------------------------------------------------------------ */
/* O BRAND BOOK, capítulo por capítulo                                  */
/* ------------------------------------------------------------------ */
export const CAPITULOS: Pagina[] = [
  {
    id: "a-tera", n: "01", nome: "A Téra",
    sobre: "A abertura do brand book: o que a Téra é, o conceito e o manifesto. Os dois caminhos da Entrega 1 entram aqui como a origem da fusão.",
    contrato: ["Abertura do brand book"],
    grupos: [
      { nome: "O conceito", itens: [
        sec("e1-mapa", "Fluxograma · a construção do conceito", ["mapa"], E1, "aprovado", "O mapa interativo: o nome, a obra, a sala e os caminhos."),
        sec("e1-conceito", "Conceito central · da matéria à luz", ["conceito"], E1, "aprovado", "O geodo, a tese e o percurso em cinco frases."),
        sec("e1-manifesto", "Manifesto · uma identidade para espetáculos que ainda não existem", ["manifesto"], E1, "ajustar", "O texto fala em dois caminhos; a fusão pede uma revisão."),
        lab("lab-marca", "A marca Téra, no laboratório", "/identidade/#marca", "ajustar", "O texto do laboratório sobre o logotipo e o acento."),
      ]},
      { nome: "Caminho 01 · Matéria", sobre: "A estrutura: o módulo, a grade, a arquitetura da sala.", itens: [
        sec("e1-materia-capa", "Matéria · capa", ["materia-capa"], E1),
        sec("e1-materia-descricao", "Matéria · tudo se apoia no mesmo módulo", ["materia-descricao"], E1, "aprovado"),
        sec("e1-materia-racional", "Matéria · o geodo", ["materia-racional"], E1, "aprovado"),
      ]},
      { nome: "Caminho 02 · Luz", sobre: "O preenchimento: cor, textura e movimento que chegam com cada obra.", itens: [
        sec("e1-luz-capa", "Luz · capa", ["luz-capa"], E1),
        sec("e1-luz-descricao", "Luz · nada aqui tem forma fixa", ["luz-descricao"], E1, "aprovado"),
        sec("e1-luz-racional", "Luz · quatro faces de LED", ["luz-racional"], E1, "aprovado"),
      ]},
    ],
  },
  {
    id: "logo", n: "02", nome: "A logo",
    sobre: "A logo oficial de 23/11/2026, TÉRA com BRADESCO em caixa-alta, horizontal e vertical: a referência de tudo, não se redesenha. A construção vem do Logo 1 da Entrega 2.",
    contrato: ["Brand book · logo e versões", "Arquivos · logo em AI, EPS, SVG, PDF, PNG e JPG"],
    grupos: [
      { nome: "A logo oficial", itens: [
        { ...sec("oficial-horizontal", "Horizontal · branca e preta", ["oficial-horizontal"], OF, "aprovado"), sobre: "Os arquivos recebidos, sem alteração." },
        { ...sec("oficial-vertical", "Vertical · branca e preta", ["oficial-vertical"], OF, "aprovado"), sobre: "Os arquivos recebidos, sem alteração." },
      ]},
      { nome: "A construção (Logo 1 · módulo 22,47)", sobre: "O Téra da logo oficial é o do Logo 1.", itens: [
        sec("e2-v0-marca", "O Téra no módulo · cheio", ["v0-marca"], E2, "aprovado"),
        sec("e2-v0-grade", "O Téra no módulo · sobre a grade", ["v0-grade"], E2, "aprovado"),
        sec("e2-v0-trio", "Os três tratamentos: preto, branco, mídia na letra", ["v0-trio"], E2, "ajustar", "Refazer com a logo oficial."),
        { id: "e2-manual", titulo: "Manual Téra · construção e versões", origem: E2, sugestao: "ajustar", abrir: { pagina: "/manual/index.html" }, previa: `${P}e2-manual.jpg`, sobre: "O manual da fonte e da construção, como foi entregue." },
        lab("lab-assinaturas", "As assinaturas e as medidas, no laboratório", "/identidade/#assinaturas", "ajustar", "As versões empilhada e em linha e as medidas; refazer com a oficial."),
      ]},
      { nome: "O que falta", itens: [
        falta("f-construcao", "A construção cotada e a unidade de medida", "F1.1"),
        falta("f-versoes", "As versões e o uso de cada uma", "F1.2"),
        falta("f-arquivos-logo", "Os arquivos da logo: AI, EPS, PDF, SVG, PNG, JPG", "F7.1", "O exportador pelo Illustrator já existe."),
      ]},
    ],
  },
  {
    id: "regras", n: "03", nome: "As regras",
    sobre: "Como a logo é usada: hierarquia, proporções, área de proteção, reduções, cor, usos corretos e incorretos e o convívio com a Casa Bradesco e o Bradesco.",
    contrato: ["Brand book · regras de uso: hierarquia, proporções, proteção, reduções, usos corretos e incorretos"],
    grupos: [
      { nome: "Do laboratório", sobre: "Feitas para a assinatura estudada: o método vale, as medidas se refazem com a oficial.", itens: [
        lab("lab-construcao", "A construção: unidade, espaço, proteção e mínimo", "/identidade/#construcao", "ajustar"),
        lab("lab-casa", "Com as outras marcas: a Casa Bradesco e o Bradesco", "/identidade/#casa", "ajustar"),
        lab("lab-grid-regras", "As regras e o que não se faz", "/identidade/grid/#regras", "ajustar"),
      ]},
      { nome: "O que falta", itens: [
        falta("f-protecao", "Área de proteção e reduções", "F1.3"),
        falta("f-cor-logo", "A cor da logo", "F1.4"),
        falta("f-hierarquia", "Hierarquia e proporções", "F4.1"),
        falta("f-usos-corretos", "Usos corretos", "F4.2"),
        falta("f-usos-incorretos", "Usos incorretos", "F4.3"),
      ]},
    ],
  },
  {
    id: "tipografia", n: "04", nome: "Tipografia",
    sobre: "As famílias já apresentadas e a fonte criada para o Téra. A escolha da fusão está aberta.",
    contrato: ["Brand book · tipografia", "Arquivos · a fonte criada e as fontes de terceiros com licenças"],
    grupos: [
      { nome: "A fonte criada", itens: [
        { id: "e2-tera-vf", titulo: "Tera-VF · a fonte variável do Téra, no Poster Lab", origem: E2, sugestao: "aprovado", abrir: { pagina: "/manual/lab/index.html" }, previa: `${P}e2-tera-vf.jpg`, sobre: "Entra no pacote; falta confirmar o termo de uso." },
      ]},
      { nome: "As famílias já apresentadas", itens: [
        sec("e1-tipo-materia", "Matéria · Futura e a família de texto", ["materia-tipografia"], E1),
        sec("e1-tipo-luz", "Luz · PP Neue Montreal e Mono", ["luz-tipografia"], E1),
        lab("lab-bradesco-sans", "Bradesco Sans, a letra do bradesco na assinatura", "/biblioteca/#bradesco-sans", undefined, "Os arquivos e o uso, na biblioteca do laboratório."),
      ]},
      { nome: "O que falta", itens: [
        falta("f-tipografia", "A tipografia da fusão: famílias, pesos e escala", "F2.1"),
        falta("f-licencas", "A lista de fontes com as licenças", "F7.4"),
      ]},
    ],
  },
  {
    id: "cor", n: "05", nome: "Cor",
    sobre: "A marca é preto e branco; a cor vem da obra em cartaz. As paletas já apresentadas e a cor do laboratório, para decidir a paleta da fusão.",
    contrato: ["Brand book · paleta", "Arquivos · paleta em CMYK, RGB, HEX e Pantone"],
    grupos: [
      { nome: "O que já existe", itens: [
        sec("e1-paleta-materia", "Matéria · Branco Cal, Preto Subsolo, Cimento, Terra, Corten, Ocre", ["materia-paleta"], E1, undefined, "Tem RGB e CMYK; falta HEX e Pantone."),
        sec("e1-paleta-luz", "Luz · branco, preto e a luz em gradiente", ["luz-paleta"], E1),
        lab("lab-cor", "A cor, no laboratório", "/identidade/#cor"),
        lab("lab-cromatica", "Cromática · a cor de cada evento, da data e do nome", "/laboratorio/#cromatica"),
      ]},
      { nome: "O que falta", itens: [
        falta("f-paleta", "A paleta da fusão, com CMYK, RGB, HEX e Pantone", "F2.2"),
      ]},
    ],
  },
  {
    id: "grid", n: "06", nome: "Grid e composição",
    sobre: "A sala é uma matriz de quadrados: o módulo de 48 cm, a parede de 32 × 17 e o ponto de perspectiva. Todo formato fecha em quadrados inteiros.",
    contrato: ["Brand book · grids e composição", "Arquivos · layouts editáveis"],
    grupos: [
      { nome: "A matriz (Entrega 2)", itens: [
        sec("e2-defesa", "Matriz 1:1 e ponto de perspectiva", ["defesa"], E2, "aprovado", "A defesa da matriz: a base do grid."),
      ]},
      { nome: "O grid do laboratório", itens: [
        lab("lab-modulo", "O módulo e do módulo à peça", "/identidade/grid/#modulo", "ajustar"),
        lab("lab-formatos", "O grid nos formatos", "/identidade/grid/#formatos", "ajustar"),
        lab("lab-composicoes", "As composições: evento, imagem, tipografia, assinatura", "/identidade/grid/#possibilidades", "ajustar"),
      ]},
      { nome: "O que falta", itens: [
        falta("f-grid", "O grid por formato, com a logo oficial", "F2.3"),
        falta("f-layouts", "Os layouts editáveis em AI", "F7.2"),
      ]},
    ],
  },
  {
    id: "grafismos", n: "07", nome: "Grafismos",
    sobre: "Os elementos gráficos próprios, tirados da sala: a grade, o módulo, a modulação, a dobra.",
    contrato: ["Brand book · grafismos", "Arquivos · grafismos e ícones"],
    grupos: [
      { nome: "Os candidatos", itens: [
        { id: "e2-grade", titulo: "A grade do módulo", origem: E2, previa: "/brand/tera-modulo-grade.svg", abrir: { imagem: "/brand/tera-modulo-grade.svg" } },
        { id: "e1-modulacao", titulo: "A modulação, o grid pixelado", origem: E1, previa: "/media/capa-modulacao.gif", abrir: { imagem: "/media/capa-modulacao.gif" } },
        { id: "e1-dobra", titulo: "A dobra", origem: E1, previa: "/media/dobra-1.png", abrir: { imagem: "/media/dobra-1.png" } },
      ]},
      { nome: "O que falta", itens: [
        falta("f-grafismos", "De 4 a 6 grafismos, com as regras de uso", "F2.4"),
        falta("f-icones", "Ícones, se o sistema precisar", "F2.4"),
      ]},
    ],
  },
  {
    id: "imagem", n: "08", nome: "Imagem e KV",
    sobre: "Como a imagem entra: a sala, a obra, a luz. E o key visual: a logo acesa na parede da sala.",
    contrato: ["Brand book · direção de imagem e KVs", "Arquivos · mockup do key visual"],
    grupos: [
      { nome: "As referências", sobre: "Imagens de terceiros: servem à direção, não entram no brand book.", itens: [
        sec("e1-mood-materia", "Moodboard · Matéria", ["materia-moodboard"], E1),
        sec("e1-mood-luz", "Moodboard · Luz", ["luz-moodboard"], E1),
      ]},
      { nome: "A sala", itens: [
        sec("e2-sala", "A sala em movimento", ["sala"], E2),
        { id: "lab-orbita", titulo: "A órbita da sala (foto de Carol Cerejo)", origem: LB, previa: LAB + "/comum/imagens/sala-orbita.jpg", abrir: { video: "/comum/imagens/sala-orbita.mp4" } },
        { id: "e1-foto-sala", titulo: "A sala, a foto da capa", origem: E1, previa: "/brand/capa-sala.jpg", abrir: { imagem: "/brand/capa-sala.jpg" } },
      ]},
      { nome: "O que falta", itens: [
        falta("f-direcao", "A direção de imagem: o que se faz e o que não", "F2.5"),
        falta("f-kv", "O key visual", "F2.6"),
      ]},
    ],
  },
  {
    id: "movimento", n: "09", nome: "Movimento",
    sobre: "Como a marca entra em cena. Os três movimentos do laboratório passam para os vetores da logo oficial; os estudos e os motions das entregas estão aqui para a validação.",
    contrato: ["Pacote · pasta 05_movimento (extra)", "Arquivos · mockups em vídeo"],
    grupos: [
      { nome: "Os três movimentos", sobre: "Gravados com a assinatura estudada.", itens: [
        { id: "lab-chapas", titulo: "Chapas", origem: LB, sugestao: "ajustar", previa: MOV + "chapas_16x9.mp4", abrir: { video: MOV + "chapas_16x9.mp4" } },
        { id: "lab-materia-mov", titulo: "Matéria", origem: LB, sugestao: "ajustar", previa: MOV + "materia_16x9.mp4", abrir: { video: MOV + "materia_16x9.mp4" } },
        { id: "lab-aparecimento", titulo: "Aparecimento", origem: LB, sugestao: "ajustar", previa: MOV + "aparecimento_16x9.mp4", abrir: { video: MOV + "aparecimento_16x9.mp4" } },
        lab("lab-entradas", "As entradas da assinatura, no laboratório", "/movimento/#entradas", "ajustar"),
        falta("f-movimentos", "Os três movimentos com a logo oficial", "F3"),
      ]},
      { nome: "Os estudos de movimento (rodada 2)", sobre: "Todos os vídeos gravados com as assinaturas estudadas.", itens: [
        ...ESTUDOS_MOV,
        lab("lab-pontos", "Pontos · os movimentos em partículas", "/estudos/2/movimentos/"),
      ]},
      { nome: "Das Entregas 1 e 2", itens: [
        sec("e2-capa", "Capa da Entrega 2 · ressonância", ["capa-e2"], E2),
        { id: "e2-gradiente", titulo: "Gradiente (Logo 1)", origem: E2, previa: "/media/mockup-gradiente.mp4", abrir: { video: "/media/mockup-gradiente.mp4" } },
        { id: "e2-capa-logo1", titulo: "Capa da Entrega 2 (Logo 1)", origem: E2, previa: "/media/entrega2-capa.mp4", abrir: { video: "/media/entrega2-capa.mp4" } },
      ]},
    ],
  },
];

/* ------------------------------------------------------------------ */
export const APLICACOES: Pagina = {
  id: "aplicacoes", nome: "Aplicações",
  sobre: "A marca no mundo. O que já foi aplicado (no laboratório e na Entrega 2) e todas as peças que o contrato e a estrutura aprovada pedem.",
  contrato: ["Arquivos · mockups: KV, painel 32K, OOH digital, 9:16, 4:5", "Pacote · 03_layouts (digital, impresso, espaço, institucional)"],
  grupos: [
    { nome: "O que já existe", itens: [
      lab("lab-aplicacoes", "Aplicações da identidade: a Tela 1, a sala, os formatos", "/identidade/#aplicacoes", "ajustar"),
      lab("lab-grid-aplicacoes", "As aplicações do grid", "/identidade/grid/#aplicacoes", "ajustar"),
      lab("lab-layouts", "Os layouts animados, em cinco formatos", "/movimento/#layouts", "ajustar"),
      sec("e2-v0-mockups", "Logo 1 · porta, boné e gradiente", ["v0-mockups"], E2, "ajustar"),
    ]},
    { nome: "Os mockups do contrato", itens: [
      falta("f-ap-kv", "Key visual", "F5.6"),
      falta("f-ap-32k", "Painel 32K", "F5.2"),
      falta("f-ap-ooh", "OOH digital", "F5.3"),
      falta("f-ap-916", "Reels e Stories 9:16", "F5.4"),
      falta("f-ap-45", "Post estático 4:5", "F5.5"),
    ]},
    { nome: "Os layouts da estrutura aprovada", sobre: "As peças das pastas de 03_layouts.", itens: [
      falta("f-ap-feed", "Digital: feed, story, web", "F5"),
      falta("f-ap-impresso", "Impresso: cartaz, programa, ingresso", "F5"),
      falta("f-ap-espaco", "Espaço: sinalização", "F5"),
      falta("f-ap-institucional", "Institucional: apresentação, papelaria", "F5"),
    ]},
  ],
};

export const FERRAMENTAS: Pagina = {
  id: "ferramentas", nome: "Laboratório",
  sobre: "As ferramentas que fizemos ao longo das entregas, funcionando neste mesmo site. O laboratório inteiro (identidade, movimento, biblioteca, estudos) também abre daqui.",
  grupos: [
    { nome: "As ferramentas", itens: [
      lab("tool-assinatura", "Assinatura · compõe, mede e anima", "/laboratorio/#assinatura", "ajustar", "Passar a usar a logo oficial."),
      lab("tool-materia", "Matéria · a imagem em relevo e movimento", "/laboratorio/#materia"),
      lab("tool-cromatica", "Cromática · a cor de cada evento", "/laboratorio/#cromatica"),
      lab("tool-sala", "Sala · a câmera e as faces da tela", "/laboratorio/#sala"),
      lab("tool-movimento", "Movimento · as entradas e os layouts animados", "/movimento/"),
      sec("e1-areia", "Areia · o wordmark preenchido por areia", ["areia"], E1),
    ]},
    { nome: "O laboratório inteiro", itens: [
      lab("lab-identidade", "Identidade · o manual do laboratório", "/identidade/"),
      lab("lab-biblioteca", "Biblioteca · os arquivos para baixar", "/biblioteca/"),
      lab("lab-manual", "Manual em folhas, para PDF", "/manual-tera-bradesco/"),
    ]},
  ],
};

export const ENTREGAVEIS: Pagina = {
  id: "entregaveis", nome: "Entregáveis",
  sobre: "O pacote final, na estrutura aprovada em 24/11: oito pastas, um índice e a regra de nomes tera-bradesco_<item>_<variação>_<cor-ou-formato>.",
  grupos: [
    { nome: "O pacote", itens: [
      falta("pk-00", "00 · Índice do pacote (leia.pdf)", "F8"),
      falta("pk-01", "01 · Brand book em PDF, de 24 a 32 páginas, para tela e impressão", "F6"),
      falta("pk-02", "02 · Logo: horizontal e vertical em AI, EPS, PDF, SVG, PNG, JPG", "F7.1"),
      falta("pk-03", "03 · Layouts editáveis em AI", "F7.2"),
      falta("pk-04", "04 · Mockups em imagem e vídeo", "F5"),
      falta("pk-05", "05 · Movimento em MP4", "F3"),
      falta("pk-06", "06 · Tipografia: a Tera-VF e a lista de licenças", "F7.4"),
      falta("pk-07", "07 · Paleta em PDF e ASE", "F7.5"),
      falta("pk-08", "08 · Grafismos, ícones e imagens", "F7.6"),
      falta("pk-handoff", "Handoff de até 60 minutos: roteiro e índice de links", "F9"),
    ]},
  ],
};

export const ACERVO: Pagina = {
  id: "acervo", nome: "Acervo",
  sobre: "O que veio antes e não entra no brand book como está: as apresentações completas, os logos que não seguiram e as assinaturas estudadas. Tudo aqui também se valida.",
  grupos: [
    { nome: "As apresentações", itens: [
      { id: "apresentacao", titulo: "Entregas 1 e 2 · a apresentação completa, como foi mostrada", origem: E2, abrir: { pagina: "/apresentacao" }, previa: `${P}secao-capa-e1.jpg` },
    ]},
    { nome: "Entrega 1 · os primeiros logos", itens: [
      sec("e1-logo", "O téra curvo, as variações e os símbolos", ["logo-e1"], E1, "descartar"),
      sec("e1-logo-mov", "O téra curvo em difração", ["logo-e1-movimento"], E1, "descartar"),
    ]},
    { nome: "Entrega 2 · Logo 2 (v1 7×7)", itens: [
      sec("e2-v1-trio", "Os três tratamentos", ["v1-trio"], E2, "descartar"),
      sec("e2-v1-grade", "Sobre a grade", ["v1-grade"], E2, "descartar"),
      sec("e2-v1-filmes", "Os filmes da marca", ["v1-filmes"], E2, "descartar"),
      sec("e2-logolab", "Logo Lab · as variáveis do Logo 2", ["logolab"], E2, "descartar"),
      sec("e2-v1-mockups", "Feed, reel, casaco e placa", ["v1-mockups"], E2, "descartar"),
    ]},
    { nome: "Entrega 2 · Logo 3 (v2)", itens: [
      sec("e2-v2-marca", "A marca", ["v2-marca"], E2, "descartar"),
      sec("e2-v2-trio", "Os três tratamentos", ["v2-trio"], E2, "descartar"),
      sec("e2-v2-mockups-a", "Aplicações · 1 a 5", ["v2-mockups-a"], E2, "descartar"),
      sec("e2-v2-mockups-b", "Aplicações · 6 a 10", ["v2-mockups-b"], E2, "descartar"),
    ]},
    { nome: "Entrega 2 · Logo 4 (grotesca)", itens: [
      sec("e2-v4-marca", "A marca", ["v4-marca"], E2, "descartar"),
      sec("e2-v4-variacoes", "As variações", ["v4-variacoes"], E2, "descartar"),
      sec("e2-v4-trio", "Os três tratamentos", ["v4-trio"], E2, "descartar"),
      sec("e2-v4-mockups", "Feed animado", ["v4-mockups"], E2, "descartar"),
      sec("e2-v4-cartazes", "Cartazes, camiseta e planta", ["v4-cartazes"], E2, "descartar"),
      sec("e2-v4-prismas", "Prismas", ["v4-prismas"], E2, "descartar"),
    ]},
    { nome: "Laboratório · as assinaturas estudadas", sobre: "Substituídas pela logo oficial de 23/11.", itens: [
      lab("lab-estudos", "Os estudos das assinaturas (rodadas 1 e 2)", "/estudos/", "descartar"),
    ]},
  ],
};

export const PAGINAS: Pagina[] = [...CAPITULOS, APLICACOES, FERRAMENTAS, ENTREGAVEIS, ACERVO];
export const rotaDe = (p: Pagina) => (CAPITULOS.includes(p) ? `/brand-book/${p.id}` : `/${p.id}`);
export const todosOsItens = (p: Pagina) => p.grupos.flatMap(g => g.itens);

/* o contrato, linha a linha, e onde cada linha é resolvida */
export const CONTRATO: { n: string; item: string; paginas: string[] }[] = [
  { n: "1.1", item: "Brand book em PDF, de 24 a 32 páginas", paginas: ["entregaveis"] },
  { n: "1.2", item: "Logo e versões", paginas: ["logo"] },
  { n: "1.3", item: "Tipografia", paginas: ["tipografia"] },
  { n: "1.4", item: "Paleta", paginas: ["cor"] },
  { n: "1.5", item: "Grids e composição", paginas: ["grid"] },
  { n: "1.6", item: "Grafismos", paginas: ["grafismos"] },
  { n: "1.7", item: "Direção de imagem e KVs", paginas: ["imagem"] },
  { n: "1.8", item: "Regras de uso: hierarquia, proporções, proteção, reduções, usos corretos e incorretos", paginas: ["regras"] },
  { n: "2.1", item: "Logo em vetor: AI, EPS, SVG e PDF", paginas: ["logo", "entregaveis"] },
  { n: "2.2", item: "Logo em bitmap: PNG transparente e JPG", paginas: ["logo", "entregaveis"] },
  { n: "2.3", item: "Layouts editáveis", paginas: ["grid", "aplicacoes"] },
  { n: "2.4", item: "Mockups: KV, painel 32K, OOH digital, 9:16 e 4:5", paginas: ["aplicacoes"] },
  { n: "2.5", item: "Arquivos da tipografia criada", paginas: ["tipografia"] },
  { n: "2.6", item: "Lista das fontes de terceiros com as licenças", paginas: ["tipografia"] },
  { n: "2.7", item: "Paleta em CMYK, RGB, HEX e Pantone", paginas: ["cor"] },
  { n: "2.8", item: "Grafismos, ícones, imagens e demais assets", paginas: ["grafismos", "imagem"] },
  { n: "3.1", item: "Handoff de até 60 minutos", paginas: ["entregaveis"] },
];
