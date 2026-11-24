import movimentosLab from "./movimentos-lab.json";

/* TÉRA · o sistema da marca, área por área
   A estrutura da etapa final (a partir da logo oficial de 23/11/2026): cada
   área é um capítulo do brand book, e cada peça já existente (das Entregas 1
   e 2 ou do laboratório) aparece na área a que pertence, com um status
   proposto para a revisão interna:
     fica         entra como está
     adaptar      fica, mas refeita com a logo oficial
     avaliar      decidir na revisão
     descarte     sai (vira histórico)
     desenvolver  ainda não existe; é o que falta fazer
   As peças do laboratório vêm do site dele (tera-ferramentas). */

export type Status = "fica" | "adaptar" | "avaliar" | "descarte" | "desenvolver";
export type Tipo = "imagem" | "video" | "vetor" | "pagina" | "vazio" | "serie" | "secao" | "ferramenta";
export type Video = { src: string; cartaz?: string; titulo?: string; w?: number; h?: number };
export type Origem = "Logo oficial" | "Entrega 1" | "Entrega 2" | "Laboratório" | "Novo";

export type Peca = {
  titulo: string;
  tipo: Tipo;
  src?: string;          // a imagem, o vídeo ou o vetor
  cartaz?: string;       // o quadro parado de um vídeo, ou a miniatura de uma página
  link?: string;         // para abrir a peça inteira (ferramenta, página)
  origem: Origem;
  status: Status;
  nota?: string;
  fundo?: "claro" | "escuro";
  videos?: Video[];      // uma série de vídeos (tipo "serie")
  secao?: string[];      // as seções da apresentação (tipo "secao")
};
export type Grupo = { nome: string; sobre?: string; pecas: Peca[] };
export type Area = {
  id: string;
  n: string;
  nome: string;
  sobre: string;
  contrato: string[];   // o que o contrato pede desta área
  grupos: Grupo[];
  capa?: Capa;          // a prévia da área no índice
};
/* a prévia de uma área: uma captura da própria página (public/sistema/capas),
   um vídeo que toca no cartão, ou "arvore" (a árvore de pastas, em texto) */
export type Capa = { src?: string; tipo?: "imagem" | "video" | "arvore"; conter?: boolean; claro?: boolean };

export const STATUS: Record<Status, { nome: string; sobre: string }> = {
  fica: { nome: "Fica", sobre: "Entra como está" },
  adaptar: { nome: "Adaptar", sobre: "Fica, refeita com a logo oficial" },
  avaliar: { nome: "Avaliar", sobre: "Decidir na revisão" },
  descarte: { nome: "Descarte", sobre: "Sai; vira histórico" },
  desenvolver: { nome: "Desenvolver", sobre: "Ainda não existe" },
};

export const LAB = "https://tera-ferramentas-ns-projects-0fd36b52.vercel.app";

/* os estudos de movimento do laboratório (rodada 2), um cartão por movimento */
type LabMov = { id: string; nome: string; sobre?: string; series: { nome: string; videos: Video[] }[] };
const STATUS_MOV: Record<string, Status> = {
  chapas: "adaptar", materia: "adaptar", aparecimento: "adaptar",
  tipografica: "avaliar", luz: "avaliar", camera: "avaliar", primeiros: "avaliar",
};
const ESTUDOS_MOV: Peca[] = (movimentosLab as LabMov[]).map(m => {
  const videos = m.series.flatMap(s => s.videos.map(v => ({ ...v, titulo: s.nome + (v.titulo ? " · " + v.titulo : "") })));
  return {
    titulo: m.nome, tipo: "serie", src: videos[0]?.src, cartaz: videos[0]?.cartaz, videos,
    link: LAB + "/estudos/", origem: "Laboratório", status: STATUS_MOV[m.id] ?? "avaliar",
    nota: (m.sobre ? m.sobre + " " : "") + videos.length + " vídeos · " + m.series.map(s => s.nome).join(", ") + ".",
  };
});

/* como ler: tipo "secao" é uma seção inteira da apresentação das Entregas 1 e 2
   (src/components/deck/secoes.tsx), mostrada como foi apresentada; tipo
   "ferramenta" é uma página do laboratório aberta aqui dentro; os demais são
   cartões (imagem, vídeo, vetor, série de vídeos, ou um vazio a desenvolver). */
const E1: Origem = "Entrega 1", E2: Origem = "Entrega 2", LB: Origem = "Laboratório", NV: Origem = "Novo";
const sec = (titulo: string, secao: string[], origem: Origem, status: Status, nota?: string): Peca =>
  ({ titulo, tipo: "secao", secao, origem, status, nota });
const ferr = (titulo: string, link: string, status: Status, nota?: string, origem: Origem = LB): Peca =>
  ({ titulo, tipo: "ferramenta", link, origem, status, nota });
const falta = (titulo: string, nota?: string): Peca => ({ titulo, tipo: "vazio", origem: NV, status: "desenvolver", nota });

export const AREAS: Area[] = [
  {
    id: "a-tera", n: "00", nome: "A Téra",
    capa: { src: "/sistema/capas/a-tera.jpg" },
    sobre: "O que a Téra é: o conceito, da matéria à luz, o manifesto e os dois caminhos que a Entrega 2 fundiu. É a abertura do brand book.",
    contrato: ["Abertura do brand book (contexto da marca)"],
    grupos: [
      { nome: "O conceito", pecas: [
        sec("Fluxograma · a construção do conceito", ["mapa"], E1, "fica", "O mapa interativo, do nome aos caminhos."),
        sec("Conceito central · da matéria à luz", ["conceito"], E1, "fica"),
        sec("Manifesto · uma identidade para espetáculos que ainda não existem", ["manifesto"], E1, "fica", "O texto fala em dois caminhos; reescrever para a fusão."),
      ]},
      { nome: "Caminho 01 · Matéria", sobre: "A estrutura: o módulo, a grade, a arquitetura da sala. Na fusão, é o que dá a forma.", pecas: [
        sec("Matéria · capa", ["materia-capa"], E1, "avaliar"),
        sec("Matéria · descrição: tudo se apoia no mesmo módulo", ["materia-descricao"], E1, "fica", "Vira o texto do grid na fusão."),
        sec("Matéria · racional: o geodo", ["materia-racional"], E1, "fica"),
      ]},
      { nome: "Caminho 02 · Luz", sobre: "O preenchimento: cor, textura e movimento que chegam com cada obra. Na fusão, é a imagem.", pecas: [
        sec("Luz · capa", ["luz-capa"], E1, "avaliar"),
        sec("Luz · descrição: nada aqui tem forma fixa", ["luz-descricao"], E1, "fica", "Vira o texto da direção de imagem."),
        sec("Luz · racional: quatro faces de LED", ["luz-racional"], E1, "fica"),
      ]},
    ],
  },
  {
    id: "marca", n: "01", nome: "A marca",
    capa: { src: "/sistema/capas/marca.jpg" },
    sobre: "A logo oficial de 23/11/2026: TÉRA com BRADESCO em caixa-alta, horizontal e vertical. A referência de tudo; não se redesenha. A construção vem da família do Logo 1 da Entrega 2.",
    contrato: ["Brand book · logo e versões", "Arquivos · logo em vetor (AI, EPS, SVG, PDF) e bitmap (PNG, JPG)"],
    grupos: [
      { nome: "A logo oficial", pecas: [
        sec("Horizontal · branca e preta", ["oficial-horizontal"], "Logo oficial", "fica"),
        sec("Vertical · branca e preta", ["oficial-vertical"], "Logo oficial", "fica"),
      ]},
      { nome: "A construção (Logo 1 · v0, módulo 22,47)", sobre: "O Téra da logo oficial é o do Logo 1.", pecas: [
        sec("O Téra no módulo · cheio", ["v0-marca"], E2, "fica", "A base da construção da logo oficial."),
        sec("O Téra no módulo · sobre a grade", ["v0-grade"], E2, "fica"),
        sec("Os três tratamentos: preto, branco e mídia dentro da letra", ["v0-trio"], E2, "adaptar", "Refazer com a logo oficial."),
        sec("Manual Téra · construção e versões", ["manual"], E2, "avaliar", "Ver o que vale para a logo oficial."),
        falta("A construção cotada e a unidade de medida (F1.1)"),
        falta("As versões e o uso de cada uma (F1.2)"),
      ]},
      { nome: "Os estudos que saem", sobre: "Ficam como histórico do processo. Fechados por padrão; abra para ver.", pecas: [
        sec("Entrega 1 · o téra curvo, as variações e os símbolos", ["logo-e1"], E1, "descarte"),
        sec("Logo 2 · v1 7×7", ["v1-trio", "v1-grade"], E2, "descarte"),
        sec("Logo 3 · v2", ["v2-marca", "v2-trio"], E2, "descarte"),
        sec("Logo 4 · grotesca e variações", ["v4-marca", "v4-variacoes", "v4-trio"], E2, "descarte"),
        { titulo: "Assinaturas Téra Bradesco estudadas (rodadas 1 e 2)", tipo: "pagina", link: LAB + "/estudos/", cartaz: "/sistema/lab/lab-estudos2.png", origem: LB, status: "descarte", nota: "Substituídas pela logo oficial." },
      ]},
    ],
  },
  {
    id: "regras", n: "02", nome: "As regras",
    capa: { src: "/sistema/capas/regras.jpg" },
    sobre: "Como a logo é usada: hierarquia, proporções, área de proteção, reduções, cor, usos corretos e incorretos, e o convívio com a Casa Bradesco e o Bradesco.",
    contrato: ["Brand book · regras de uso: hierarquia, proporções, área de proteção, reduções, usos corretos e incorretos"],
    grupos: [
      { nome: "O que já existe (laboratório)", pecas: [
        ferr("A identidade no laboratório: unidade, espaço, proteção, mínimo e o convívio com a Casa", LAB + "/identidade/", "adaptar", "O método vale; as medidas se refazem na logo oficial."),
      ]},
      { nome: "O que falta", pecas: [
        falta("Área de proteção e reduções (F1.3)"),
        falta("Cor da logo (F1.4)"),
        falta("Hierarquia e proporções (F4.1)"),
        falta("Usos corretos (F4.2)"),
        falta("Usos incorretos (F4.3)"),
      ]},
    ],
  },
  {
    id: "tipografia", n: "03", nome: "Tipografia",
    capa: { src: "/sistema/capas/tipografia.jpg" },
    sobre: "As famílias apresentadas em cada caminho e a fonte criada para o Téra. A escolha da fusão ainda está aberta (F2.1).",
    contrato: ["Brand book · tipografia", "Arquivos · tipografia criada e fontes de terceiros com licenças"],
    grupos: [
      { nome: "A tipografia criada", pecas: [
        ferr("Poster Lab · cartazes com a Tera-VF, a fonte variável do Téra", "/manual/lab/index.html", "fica", "Entra no pacote; falta confirmar o termo de uso.", E2),
      ]},
      { nome: "Os caminhos já apresentados", pecas: [
        sec("Matéria · tipografia", ["materia-tipografia"], E1, "avaliar"),
        sec("Luz · tipografia", ["luz-tipografia"], E1, "avaliar"),
        { titulo: "Laboratório · Mundial + Indivisible", tipo: "pagina", link: LAB + "/identidade/", cartaz: "/sistema/lab/lab-inicio.png", origem: LB, status: "avaliar" },
      ]},
      { nome: "O que falta", pecas: [
        falta("A tipografia da fusão: famílias, pesos e escala (F2.1)"),
        falta("A lista de fontes com as licenças (F7.4)"),
      ]},
    ],
  },
  {
    id: "cor", n: "04", nome: "Cor",
    capa: { src: "/sistema/capas/cor.jpg" },
    sobre: "A marca é preto e branco; a cor vem da obra em cartaz. As paletas dos dois caminhos estão aqui como foram apresentadas; a paleta da fusão e os códigos ainda se definem (F2.2).",
    contrato: ["Brand book · paleta", "Arquivos · paleta em CMYK, RGB, HEX e Pantone"],
    grupos: [
      { nome: "As paletas já apresentadas", pecas: [
        sec("Matéria · Branco Cal, Preto Subsolo, Cimento, Terra, Corten, Ocre", ["materia-paleta"], E1, "avaliar", "Tem RGB e CMYK; falta HEX e Pantone."),
        sec("Luz · branco, preto e a luz em gradiente", ["luz-paleta"], E1, "avaliar"),
        ferr("Cromática · a cor de cada evento, da data e do nome", LAB + "/cromatica/tera_cromatica_v7.html", "avaliar"),
      ]},
      { nome: "O que falta", pecas: [
        falta("A paleta da fusão, com os quatro códigos (F2.2)"),
      ]},
    ],
  },
  {
    id: "grid", n: "05", nome: "Grid",
    capa: { src: "/sistema/capas/grid.jpg" },
    sobre: "A sala é uma matriz de quadrados: o módulo de 48 cm, a parede de 32 × 17 e o ponto de perspectiva. Todo formato fecha em quadrados inteiros.",
    contrato: ["Brand book · grids e composição", "Arquivos · layouts editáveis"],
    grupos: [
      { nome: "A matriz (Entrega 2)", pecas: [
        sec("Matriz 1:1 e ponto de perspectiva · a defesa", ["defesa"], E2, "fica", "A base do grid final."),
        { titulo: "A Tela 1 · 32 × 17 módulos de 48 cm", tipo: "imagem", src: "/sistema/lab/tela1.png", origem: LB, status: "fica", fundo: "claro" },
      ]},
      { nome: "O motor de grid do laboratório", pecas: [
        ferr("O grid nos formatos e as composições", LAB + "/identidade/grid/", "adaptar", "Reconciliar com a matriz da Entrega 2."),
      ]},
      { nome: "O que falta", pecas: [
        falta("O grid por formato, com a logo oficial (F2.3)"),
        falta("Os layouts editáveis em AI (F7.2)"),
      ]},
    ],
  },
  {
    id: "grafismos", n: "06", nome: "Grafismos",
    capa: { src: "/media/capa-modulacao.gif" },
    sobre: "Os elementos gráficos próprios, tirados da sala: a grade, a diagonal, o módulo, a perspectiva.",
    contrato: ["Brand book · grafismos", "Arquivos · grafismos e ícones"],
    grupos: [
      { nome: "Candidatos que já existem", pecas: [
        { titulo: "A grade do módulo", tipo: "vetor", src: "/brand/tera-modulo-grade.svg", origem: E2, status: "avaliar", fundo: "escuro" },
        { titulo: "A modulação (o grid pixelado)", tipo: "imagem", src: "/media/capa-modulacao.gif", origem: E1, status: "avaliar" },
        { titulo: "A dobra", tipo: "imagem", src: "/media/dobra-1.png", origem: E1, status: "avaliar" },
      ]},
      { nome: "O que falta", pecas: [
        falta("De 4 a 6 grafismos com regras de uso (F2.4)"),
        { titulo: "Ícones (se o sistema precisar)", tipo: "vazio", origem: NV, status: "avaliar" },
      ]},
    ],
  },
  {
    id: "imagem", n: "07", nome: "Imagem e KV",
    capa: { src: "/sistema/capas/imagem.jpg" },
    sobre: "Como a imagem entra: a sala, a obra, a luz. Os moodboards dos dois caminhos e a sala em movimento. E o key visual, que ainda falta: a logo acesa na parede da sala.",
    contrato: ["Brand book · direção de imagem e KVs", "Arquivos · mockup do key visual"],
    grupos: [
      { nome: "Os moodboards", sobre: "Referências de terceiros: servem à direção, não entram no brand book.", pecas: [
        sec("Matéria · moodboard", ["materia-moodboard"], E1, "avaliar"),
        sec("Luz · moodboard", ["luz-moodboard"], E1, "avaliar"),
      ]},
      { nome: "A sala", pecas: [
        sec("A sala em movimento", ["sala"], E2, "avaliar"),
        { titulo: "A órbita da sala (Matéria, foto de Carol Cerejo)", tipo: "video", src: LAB + "/comum/imagens/sala-orbita.mp4", cartaz: LAB + "/comum/imagens/sala-orbita.jpg", origem: LB, status: "avaliar" },
        { titulo: "A sala (foto da capa)", tipo: "imagem", src: "/brand/capa-sala.jpg", origem: E1, status: "fica" },
      ]},
      { nome: "O que falta", pecas: [
        falta("A direção de imagem: o que se faz e o que não (F2.5)"),
        falta("O key visual (F2.6)"),
      ]},
    ],
  },
  {
    id: "movimento", n: "08", nome: "Movimento",
    capa: { src: LAB + "/biblioteca/arquivos/movimento/tera-bradesco_empilhada-25_chapas_16x9.mp4", tipo: "video" },
    sobre: "Como a marca entra em cena. Os três movimentos do laboratório (Chapas, Matéria, Aparecimento) ficam e passam para os vetores da logo oficial; os motions das entregas e os estudos antigos ficam aqui para a revisão.",
    contrato: ["Arquivos · mockups em vídeo (Reels/Stories)"],
    grupos: [
      { nome: "Os três movimentos (laboratório)", sobre: "Gravados com a assinatura estudada; ficam e se refazem com a logo oficial.", pecas: [
        { titulo: "Chapas", tipo: "video", src: LAB + "/biblioteca/arquivos/movimento/tera-bradesco_empilhada-25_chapas_16x9.mp4", origem: LB, status: "adaptar" },
        { titulo: "Matéria", tipo: "video", src: LAB + "/biblioteca/arquivos/movimento/tera-bradesco_empilhada-25_materia_16x9.mp4", origem: LB, status: "adaptar" },
        { titulo: "Aparecimento", tipo: "video", src: LAB + "/biblioteca/arquivos/movimento/tera-bradesco_empilhada-25_aparecimento_16x9.mp4", origem: LB, status: "adaptar" },
        falta("Os três, com a logo oficial (F3)"),
        ferr("O motor dos layouts animados, em cinco formatos", LAB + "/movimento/", "adaptar"),
      ]},
      { nome: "Os motions das entregas", pecas: [
        sec("Capa da Entrega 2 · ressonância", ["capa-e2"], E2, "avaliar"),
        { titulo: "Gradiente (Logo 1)", tipo: "video", src: "/media/mockup-gradiente.mp4", origem: E2, status: "adaptar", nota: "Da família da logo oficial." },
        { titulo: "Capa da Entrega 2 (Logo 1)", tipo: "video", src: "/media/entrega2-capa.mp4", origem: E2, status: "avaliar" },
        sec("Logo 2 · os filmes da marca", ["v1-filmes"], E2, "descarte"),
        sec("O téra curvo em difração (o mouse é a linha do tempo)", ["logo-e1-movimento"], E1, "descarte"),
      ]},
      { nome: "Os estudos de movimento (laboratório, rodada 2)", sobre: "Todos os vídeos gravados com as assinaturas estudadas. Os movimentos ficam; a letra muda para a logo oficial.", pecas: ESTUDOS_MOV },
      { nome: "Os motores ao vivo", pecas: [
        ferr("Pontos · milhões de partículas, câmera de cinema", LAB + "/estudos/2/movimentos/", "avaliar"),
      ]},
    ],
  },
  {
    id: "aplicacoes", n: "09", nome: "Aplicações",
    capa: { src: "/sistema/capas/aplicacoes.jpg" },
    sobre: "A marca no mundo: o painel 32K, o OOH digital, os Reels e Stories, o post 4:5, os impressos e o espaço. Os mockups das entregas estão aqui como foram apresentados.",
    contrato: ["Arquivos · mockups: key visual, painel 32K, OOH digital, Reels/Stories 9:16, post 4:5"],
    grupos: [
      { nome: "Logo 1 (a família da oficial)", pecas: [
        sec("Porta, boné e gradiente", ["v0-mockups"], E2, "adaptar", "Refazer com a logo oficial."),
        { titulo: "A Tela 1 em perspectiva (laboratório)", tipo: "imagem", src: "/sistema/lab/tela1.png", origem: LB, status: "adaptar", fundo: "claro" },
      ]},
      { nome: "Os mockups do contrato", pecas: [
        falta("Key visual (F5.6)"),
        falta("Painel 32K (F5.2)"),
        falta("OOH digital (F5.3)"),
        falta("Reels e Stories 9:16 (F5.4)"),
        falta("Post estático 4:5 (F5.5)"),
      ]},
      { nome: "Os mockups dos outros logos", sobre: "Saem com os logos; algumas soluções de layout podem servir de referência.", pecas: [
        sec("Logo 2 · feed, reel, casaco, placa", ["v1-mockups"], E2, "descarte"),
        sec("Logo 3 · dez aplicações", ["v2-mockups-a", "v2-mockups-b"], E2, "descarte"),
        sec("Logo 4 · feed animado", ["v4-mockups"], E2, "descarte"),
        sec("Logo 4 · cartazes, camiseta e planta", ["v4-cartazes"], E2, "descarte"),
        sec("Logo 4 · prismas", ["v4-prismas"], E2, "descarte"),
      ]},
    ],
  },
  {
    id: "laboratorio", n: "10", nome: "Laboratório",
    capa: { src: "/sistema/capas/laboratorio.jpg" },
    sobre: "As ferramentas que fizemos ao longo das entregas, funcionando aqui dentro. Servem para produzir as peças; algumas podem ir para o cliente.",
    contrato: ["Apoio à produção (não é item do contrato)"],
    grupos: [
      { nome: "As ferramentas", pecas: [
        ferr("Assinatura · compõe, mede e anima", LAB + "/assinatura/", "adaptar", "Passar a usar a logo oficial."),
        ferr("Matéria · a imagem em relevo e movimento", LAB + "/webapp/", "fica"),
        ferr("Sala · a câmera e as faces da tela", LAB + "/sala/index.html", "fica"),
        sec("Areia · o wordmark preenchido por areia (Entrega 1)", ["areia"], E1, "avaliar"),
        sec("Logo Lab · as variáveis do Logo 2", ["logolab"], E2, "descarte"),
      ]},
    ],
  },
  {
    id: "arquivos", n: "11", nome: "Arquivos",
    capa: { tipo: "arvore" },
    sobre: "O pacote final, na estrutura aprovada em 24/11: oito pastas numeradas, um índice e a regra de nomes tera-bradesco_<item>_<variação>_<cor-ou-formato>.",
    contrato: ["Arquivos-fonte abertos, organizados e nomeados"],
    grupos: [
      { nome: "O pacote", pecas: [
        falta("01 · Brand book (PDF de 24 a 32 páginas)"),
        falta("02 · Logo: AI, EPS, PDF, SVG, PNG, JPG", "O exportador pelo Illustrator já existe."),
        falta("03 · Layouts editáveis (AI)"),
        falta("04 · Mockups (imagem e vídeo)"),
        falta("05 · Movimento (MP4)"),
        falta("06 · Tipografia e licenças"),
        falta("07 · Paleta (PDF e ASE)"),
        falta("08 · Grafismos, ícones e imagens"),
      ]},
    ],
  },
];

/* o contrato, linha a linha: as áreas que o cumprem */
export const CONTRATO: { n: string; item: string; areas: string[] }[] = [
  { n: "1.1", item: "Brand book em PDF, de 24 a 32 páginas", areas: ["arquivos"] },
  { n: "1.2", item: "Logo e versões", areas: ["marca"] },
  { n: "1.3", item: "Tipografia", areas: ["tipografia"] },
  { n: "1.4", item: "Paleta", areas: ["cor"] },
  { n: "1.5", item: "Grids e composição", areas: ["grid"] },
  { n: "1.6", item: "Grafismos", areas: ["grafismos"] },
  { n: "1.7", item: "Direção de imagem e KVs", areas: ["imagem"] },
  { n: "1.8", item: "Regras de uso: hierarquia, proporções, proteção, reduções, usos corretos e incorretos", areas: ["regras"] },
  { n: "2.1", item: "Logo em vetor: AI, EPS, SVG e PDF", areas: ["marca", "arquivos"] },
  { n: "2.2", item: "Logo em bitmap: PNG transparente e JPG", areas: ["marca", "arquivos"] },
  { n: "2.3", item: "Layouts editáveis (AI, PSD, INDD ou Figma)", areas: ["grid", "arquivos"] },
  { n: "2.4", item: "Mockups: KV, painel 32K, OOH digital, 9:16 e 4:5", areas: ["aplicacoes", "imagem", "movimento"] },
  { n: "2.5", item: "Arquivos da tipografia criada", areas: ["tipografia"] },
  { n: "2.6", item: "Lista das fontes de terceiros com as licenças", areas: ["tipografia"] },
  { n: "2.7", item: "Paleta em CMYK, RGB, HEX e Pantone", areas: ["cor"] },
  { n: "2.8", item: "Grafismos, ícones, imagens e demais assets", areas: ["grafismos", "imagem"] },
  { n: "3.1", item: "Handoff de até 60 minutos", areas: [] },
];

export const contar = (a: Area) => {
  const c: Record<Status, number> = { fica: 0, adaptar: 0, avaliar: 0, descarte: 0, desenvolver: 0 };
  a.grupos.forEach(g => g.pecas.forEach(p => { c[p.status]++; }));
  return c;
};
export const area = (id: string) => AREAS.find(a => a.id === id);

/* a chave de uma peça, para guardar a decisão da revisão */
export const chave = (a: string, g: string, t: string) => `${a}/${g}/${t}`;

/* a miniatura de cada seção da apresentação, para o índice */
const CAPA_SECAO: Record<string, string> = {
  mapa: "/media/conceito-central.png",
  "oficial-horizontal": "/brand/oficial/tera-bradesco_logo_horizontal_branco.svg",
  "materia-tipografia": "/media/caminho1-racional.png",
  "materia-paleta": "/media/vibracao-materia.png",
  defesa: "/brand/tera-modulo-grade.svg",
  "materia-moodboard": "/media/mood-materia-r0-00.jpeg",
  "v0-mockups": "/media/mockup-porta.jpg",
};

/* a imagem que representa a área no índice */
export const capaArea = (a: Area): { src: string; conter: boolean; claro: boolean } | undefined => {
  for (const g of a.grupos) for (const p of g.pecas) {
    if (p.status === "descarte") continue;
    if (p.tipo === "secao" && p.secao) {
      const s = CAPA_SECAO[p.secao[0]];
      if (s) return { src: s, conter: s.endsWith(".svg"), claro: false };
      continue;
    }
    const c = p.cartaz || (p.src && p.tipo !== "video" && p.tipo !== "serie" ? p.src : undefined);
    if (c) return { src: c, conter: p.tipo === "vetor" || c.endsWith(".svg") || p.fundo === "claro", claro: p.fundo === "claro" };
  }
  return undefined;
};
