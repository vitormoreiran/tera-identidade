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
export type Tipo = "imagem" | "video" | "vetor" | "pagina" | "vazio" | "serie";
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
};
export type Grupo = { nome: string; sobre?: string; pecas: Peca[] };
export type Area = {
  id: string;
  n: string;
  nome: string;
  sobre: string;
  contrato: string[];   // o que o contrato pede desta área
  grupos: Grupo[];
};

export const STATUS: Record<Status, { nome: string; sobre: string }> = {
  fica: { nome: "Fica", sobre: "Entra como está" },
  adaptar: { nome: "Adaptar", sobre: "Fica, refeita com a logo oficial" },
  avaliar: { nome: "Avaliar", sobre: "Decidir na revisão" },
  descarte: { nome: "Descarte", sobre: "Sai; vira histórico" },
  desenvolver: { nome: "Desenvolver", sobre: "Ainda não existe" },
};

export const LAB = "https://tera-ferramentas-ns-projects-0fd36b52.vercel.app";
const L = "/brand/oficial/tera-bradesco_logo_";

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

export const AREAS: Area[] = [
  {
    id: "a-tera", n: "00", nome: "A Téra",
    sobre: "O que a Téra é: o nome, a obra, a categoria e o conceito, da matéria à luz. É a abertura do brand book.",
    contrato: ["Abertura do brand book (contexto da marca)"],
    grupos: [
      { nome: "O conceito", pecas: [
        { titulo: "Conceito central · da matéria à luz", tipo: "imagem", src: "/media/conceito-central.png", origem: "Entrega 1", status: "fica" },
        { titulo: "A sala, no subsolo da Cidade Matarazzo", tipo: "imagem", src: "/brand/capa-sala.jpg", origem: "Entrega 1", status: "fica" },
        { titulo: "Fluxograma do conceito: do nome aos caminhos", tipo: "pagina", link: "/apresentacao#conceito-geral", cartaz: "/media/conceito-geral.png", origem: "Entrega 1", status: "fica", nota: "Texto reaproveitado na abertura; os dois caminhos saem, a fusão fica." },
        { titulo: "Manifesto · uma identidade para espetáculos que ainda não existem", tipo: "pagina", link: "/apresentacao#conceito-geral", cartaz: "/media/continuidade-conceito.png", origem: "Entrega 1", status: "fica" },
        { titulo: "Mapa conceitual", tipo: "pagina", link: "/apresentacao#capa", cartaz: "/media/mood-materia-r0-03.jpeg", origem: "Entrega 1", status: "avaliar" },
      ]},
    ],
  },
  {
    id: "marca", n: "01", nome: "A marca",
    sobre: "A logo oficial de 23/11/2026: TÉRA com BRADESCO em caixa-alta, horizontal e vertical. A referência de tudo; não se redesenha.",
    contrato: ["Brand book · logo e versões", "Arquivos · logo em vetor (AI, EPS, SVG, PDF) e bitmap (PNG, JPG)"],
    grupos: [
      { nome: "A logo oficial", pecas: [
        { titulo: "Horizontal · preto", tipo: "vetor", src: L + "horizontal_preto.svg", origem: "Logo oficial", status: "fica", fundo: "claro" },
        { titulo: "Horizontal · branco", tipo: "vetor", src: L + "horizontal_branco.svg", origem: "Logo oficial", status: "fica", fundo: "escuro" },
        { titulo: "Vertical · preto", tipo: "vetor", src: L + "vertical_preto.svg", origem: "Logo oficial", status: "fica", fundo: "claro" },
        { titulo: "Vertical · branco", tipo: "vetor", src: L + "vertical_branco.svg", origem: "Logo oficial", status: "fica", fundo: "escuro" },
      ]},
      { nome: "A construção", sobre: "O Téra da logo oficial é o da família do Logo 1 (o TÉRA modular).", pecas: [
        { titulo: "O Téra no módulo · sólido", tipo: "vetor", src: "/brand/tera-modulo-solido.svg", origem: "Entrega 2", status: "fica", fundo: "escuro", nota: "A base da construção da logo oficial." },
        { titulo: "O Téra no módulo · grade", tipo: "vetor", src: "/brand/tera-modulo-grade.svg", origem: "Entrega 2", status: "fica", fundo: "escuro" },
        { titulo: "Manual Téra · construção e versões", tipo: "pagina", link: "/manual/index.html", cartaz: "/brand/tera-modulo-grade.svg", origem: "Entrega 2", status: "avaliar", nota: "Verificar o que vale para a logo oficial." },
        { titulo: "A construção cotada e a unidade de medida (F1.1)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "As versões e o uso de cada uma (F1.2)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
      ]},
      { nome: "Os estudos que saem", sobre: "Ficam como histórico do processo.", pecas: [
        { titulo: "Logo 2 · v1 7×7", tipo: "vetor", src: "/brand/tera-v1-7x7-solido.svg", origem: "Entrega 2", status: "descarte", fundo: "escuro" },
        { titulo: "Logo 3 · v2", tipo: "vetor", src: "/brand/tera-v2-solido.svg", origem: "Entrega 2", status: "descarte", fundo: "escuro" },
        { titulo: "Logo 4 · grotesca", tipo: "vetor", src: "/brand/tera-v4-solido.svg", origem: "Entrega 2", status: "descarte", fundo: "escuro" },
        { titulo: "O téra curvo e as variações", tipo: "vetor", src: "/brand/tera-logo.svg", origem: "Entrega 1", status: "descarte", fundo: "claro" },
        { titulo: "Estudos de símbolo (vão, arco, rastro, torção, grade)", tipo: "vetor", src: "/brand/simbolo-46-grade.svg", origem: "Entrega 1", status: "descarte", fundo: "claro" },
        { titulo: "Assinaturas Téra Bradesco estudadas (rodadas 1 e 2)", tipo: "pagina", link: LAB + "/estudos/", cartaz: "/sistema/lab/lab-estudos2.png", origem: "Laboratório", status: "descarte", nota: "Substituídas pela logo oficial." },
      ]},
    ],
  },
  {
    id: "regras", n: "02", nome: "As regras",
    sobre: "Como a logo é usada: hierarquia, proporções, área de proteção, reduções, cor, usos corretos e incorretos, e o convívio com a Casa Bradesco e o Bradesco.",
    contrato: ["Brand book · regras de uso: hierarquia, proporções, área de proteção, reduções, usos corretos e incorretos"],
    grupos: [
      { nome: "O que já existe", pecas: [
        { titulo: "A régua de medidas: unidade, espaço, proteção, mínimo", tipo: "imagem", src: "/sistema/lab/regras-construcao.png", link: LAB + "/identidade/#construcao", origem: "Laboratório", status: "adaptar", fundo: "claro", nota: "O método vale; as medidas se refazem na logo oficial." },
        { titulo: "O convívio com a Casa e o Bradesco", tipo: "pagina", link: LAB + "/identidade/#casa", cartaz: "/sistema/lab/regras-construcao.png", origem: "Laboratório", status: "adaptar" },
      ]},
      { nome: "O que falta", pecas: [
        { titulo: "Área de proteção e reduções (F1.3)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "Cor da logo (F1.4)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "Hierarquia e proporções (F4.1)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "Usos corretos (F4.2)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "Usos incorretos (F4.3)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
      ]},
    ],
  },
  {
    id: "tipografia", n: "03", nome: "Tipografia",
    sobre: "As famílias do sistema e a fonte criada para o Téra. A escolha da fusão ainda está aberta (F2.1).",
    contrato: ["Brand book · tipografia", "Arquivos · tipografia criada e fontes de terceiros com licenças"],
    grupos: [
      { nome: "A tipografia criada", pecas: [
        { titulo: "Tera-VF · a fonte variável do Téra", tipo: "pagina", link: "/manual/lab/index.html", cartaz: "/brand/tera-modulo-solido.svg", origem: "Entrega 2", status: "fica", nota: "Entra no pacote; falta confirmar o termo de uso." },
      ]},
      { nome: "Os caminhos já apresentados", pecas: [
        { titulo: "Matéria · Futura PT + Inter", tipo: "pagina", link: "/apresentacao#caminho1-racional", cartaz: "/media/caminho1-racional.png", origem: "Entrega 1", status: "avaliar" },
        { titulo: "Luz · PP Neue Montreal + Mono", tipo: "pagina", link: "/apresentacao#caminho1-racional", cartaz: "/media/interferencia-luz.png", origem: "Entrega 1", status: "avaliar" },
        { titulo: "Laboratório · Mundial + Indivisible", tipo: "pagina", link: LAB + "/identidade/", cartaz: "/sistema/lab/lab-inicio.png", origem: "Laboratório", status: "avaliar" },
      ]},
      { nome: "O que falta", pecas: [
        { titulo: "A tipografia da fusão: famílias, pesos e escala (F2.1)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "A lista de fontes com as licenças (F7.4)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
      ]},
    ],
  },
  {
    id: "cor", n: "04", nome: "Cor",
    sobre: "A marca é preto e branco; a cor vem da obra em cartaz. A paleta de apoio e os códigos ainda se definem (F2.2).",
    contrato: ["Brand book · paleta", "Arquivos · paleta em CMYK, RGB, HEX e Pantone"],
    grupos: [
      { nome: "As paletas já apresentadas", pecas: [
        { titulo: "Matéria · Branco Cal, Preto Subsolo, Cimento, Terra, Corten, Ocre", tipo: "imagem", src: "/media/vibracao-materia.png", origem: "Entrega 1", status: "avaliar", nota: "Tem RGB e CMYK; falta HEX e Pantone." },
        { titulo: "Luz · branco, preto e a luz em gradiente", tipo: "imagem", src: "/media/interferencia-luz.png", origem: "Entrega 1", status: "avaliar" },
        { titulo: "Laboratório · preto e branco puros", tipo: "imagem", src: "/sistema/lab/lab-inicio.png", origem: "Laboratório", status: "avaliar" },
        { titulo: "Cromática · a cor de cada evento, da data e do nome", tipo: "pagina", link: LAB + "/cromatica/tera_cromatica_v7.html", cartaz: "/media/interferencia-luz.png", origem: "Laboratório", status: "avaliar" },
      ]},
      { nome: "O que falta", pecas: [
        { titulo: "A paleta da fusão, com os quatro códigos (F2.2)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
      ]},
    ],
  },
  {
    id: "grid", n: "05", nome: "Grid",
    sobre: "A sala é uma matriz de quadrados: o módulo de 48 cm, a parede de 32 × 17 e a diagonal de 45°. Todo formato fecha em quadrados inteiros.",
    contrato: ["Brand book · grids e composição", "Arquivos · layouts editáveis"],
    grupos: [
      { nome: "A matriz", pecas: [
        { titulo: "Matriz 1:1 e ponto de perspectiva (a defesa da Entrega 2)", tipo: "pagina", link: "/apresentacao#entrega-02", cartaz: "/brand/tera-modulo-grade.svg", origem: "Entrega 2", status: "fica", nota: "A base do grid final." },
        { titulo: "As aplicações em quadrados: feed, story, cartaz, web", tipo: "pagina", link: "/apresentacao#entrega-02", cartaz: "/media/capa-modulacao.gif", origem: "Entrega 2", status: "fica" },
        { titulo: "A Tela 1 · 32 × 17 módulos de 48 cm", tipo: "imagem", src: "/sistema/lab/tela1.png", origem: "Laboratório", status: "fica", fundo: "claro" },
      ]},
      { nome: "O motor de grid do laboratório", pecas: [
        { titulo: "O grid nos formatos", tipo: "imagem", src: "/sistema/lab/grid-formatos.png", link: LAB + "/identidade/grid/", origem: "Laboratório", status: "adaptar", fundo: "claro", nota: "Reconciliar com a matriz da Entrega 2." },
        { titulo: "As composições: evento, sobre a imagem, tipografia, assinatura", tipo: "imagem", src: "/sistema/lab/grid-evento.png", link: LAB + "/identidade/grid/", origem: "Laboratório", status: "adaptar", fundo: "claro" },
      ]},
      { nome: "O que falta", pecas: [
        { titulo: "O grid por formato, com a logo oficial (F2.3)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "Os layouts editáveis em AI (F7.2)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
      ]},
    ],
  },
  {
    id: "grafismos", n: "06", nome: "Grafismos",
    sobre: "Os elementos gráficos próprios, tirados da sala: a grade, a diagonal, o módulo, a perspectiva.",
    contrato: ["Brand book · grafismos", "Arquivos · grafismos e ícones"],
    grupos: [
      { nome: "Candidatos que já existem", pecas: [
        { titulo: "A grade do módulo", tipo: "vetor", src: "/brand/tera-modulo-grade.svg", origem: "Entrega 2", status: "avaliar", fundo: "escuro" },
        { titulo: "A modulação animada", tipo: "imagem", src: "/media/capa-modulacao.gif", origem: "Entrega 1", status: "avaliar" },
        { titulo: "A dobra", tipo: "imagem", src: "/media/dobra-1.png", origem: "Entrega 1", status: "avaliar" },
      ]},
      { nome: "O que falta", pecas: [
        { titulo: "De 4 a 6 grafismos com regras de uso (F2.4)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "Ícones (se o sistema precisar)", tipo: "vazio", origem: "Novo", status: "avaliar" },
      ]},
    ],
  },
  {
    id: "imagem", n: "07", nome: "Imagem e KV",
    sobre: "Como a imagem entra: a sala, a obra, a luz e as partículas. E o key visual: a logo acesa na parede da sala.",
    contrato: ["Brand book · direção de imagem e KVs", "Arquivos · mockup do key visual"],
    grupos: [
      { nome: "O que já existe", pecas: [
        { titulo: "A sala (foto)", tipo: "imagem", src: "/brand/capa-sala.jpg", origem: "Entrega 1", status: "fica" },
        { titulo: "A órbita da sala (Matéria, foto de Carol Cerejo)", tipo: "video", src: LAB + "/comum/imagens/sala-orbita.mp4", cartaz: LAB + "/comum/imagens/sala-orbita.jpg", origem: "Laboratório", status: "avaliar" },
        { titulo: "Moodboard Matéria", tipo: "imagem", src: "/media/mood-materia-r0-00.jpeg", origem: "Entrega 1", status: "avaliar", nota: "Referências de terceiros: só como referência interna." },
        { titulo: "Moodboard Luz", tipo: "video", src: "/media/mood-luz-r0-01.mp4", origem: "Entrega 1", status: "avaliar", nota: "Referências de terceiros: só como referência interna." },
        { titulo: "Composição de matéria", tipo: "video", src: "/media/comp-1-68.mp4", origem: "Entrega 1", status: "avaliar" },
      ]},
      { nome: "O que falta", pecas: [
        { titulo: "A direção de imagem: o que se faz e o que não (F2.5)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "O key visual (F2.6)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
      ]},
    ],
  },
  {
    id: "movimento", n: "08", nome: "Movimento",
    sobre: "Como a marca entra em cena. Os três movimentos do laboratório (Chapas, Matéria, Aparecimento) ficam e passam para os vetores da logo oficial; os motions das entregas e os estudos antigos ficam aqui para a revisão.",
    contrato: ["Arquivos · mockups em vídeo (Reels/Stories)"],
    grupos: [
      { nome: "Os três movimentos (laboratório)", sobre: "Gravados com a assinatura estudada; ficam e se refazem com a logo oficial.", pecas: [
        { titulo: "Chapas", tipo: "video", src: LAB + "/biblioteca/arquivos/movimento/tera-bradesco_empilhada-25_chapas_16x9.mp4", origem: "Laboratório", status: "adaptar" },
        { titulo: "Matéria", tipo: "video", src: LAB + "/biblioteca/arquivos/movimento/tera-bradesco_empilhada-25_materia_16x9.mp4", origem: "Laboratório", status: "adaptar" },
        { titulo: "Aparecimento", tipo: "video", src: LAB + "/biblioteca/arquivos/movimento/tera-bradesco_empilhada-25_aparecimento_16x9.mp4", origem: "Laboratório", status: "adaptar" },
        { titulo: "Os três, com a logo oficial (F3)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
      ]},
      { nome: "Os motions das entregas", pecas: [
        { titulo: "Capa da Entrega 2 (Logo 1)", tipo: "video", src: "/media/entrega2-capa.mp4", origem: "Entrega 2", status: "avaliar", nota: "Da família da logo oficial." },
        { titulo: "Capa · ressonância", tipo: "video", src: "/media/entrega2-capa-resonance.mp4", origem: "Entrega 2", status: "avaliar" },
        { titulo: "Gradiente (Logo 1)", tipo: "video", src: "/media/mockup-gradiente.mp4", origem: "Entrega 2", status: "adaptar" },
        { titulo: "A sala em movimento", tipo: "video", src: "/media/sala/sala-01.mp4", origem: "Entrega 2", status: "avaliar" },
        { titulo: "Logo 2 · filme", tipo: "video", src: "/media/logo2-filme-a.mp4", origem: "Entrega 2", status: "descarte" },
        { titulo: "Logo 4 · aplicação", tipo: "video", src: "/media/aplicacoes/logo4-01.mp4", origem: "Entrega 2", status: "descarte" },
        { titulo: "O téra curvo · motion", tipo: "video", src: "/media/tera-logo.mp4", origem: "Entrega 1", status: "descarte" },
      ]},
      { nome: "Os estudos de movimento (laboratório, rodada 2)", sobre: "Todos os vídeos gravados com as assinaturas estudadas. Os movimentos ficam; a letra muda para a logo oficial.", pecas: ESTUDOS_MOV },
      { nome: "Os motores ao vivo", pecas: [
        { titulo: "Os layouts animados em cinco formatos", tipo: "pagina", link: LAB + "/movimento/", cartaz: "/sistema/lab/lab-movimento.png", origem: "Laboratório", status: "adaptar" },
        { titulo: "Pontos · milhões de partículas, câmera de cinema", tipo: "pagina", link: LAB + "/estudos/2/movimentos/", cartaz: "/sistema/lab/lab-estudos2.png", origem: "Laboratório", status: "avaliar" },
      ]},
    ],
  },
  {
    id: "aplicacoes", n: "09", nome: "Aplicações",
    sobre: "A marca no mundo: o painel 32K, o OOH digital, os Reels e Stories, o post 4:5, os impressos e o espaço.",
    contrato: ["Arquivos · mockups: key visual, painel 32K, OOH digital, Reels/Stories 9:16, post 4:5"],
    grupos: [
      { nome: "O que já existe", pecas: [
        { titulo: "Porta (Logo 1)", tipo: "imagem", src: "/media/mockup-porta.jpg", origem: "Entrega 2", status: "adaptar" },
        { titulo: "Boné (Logo 1)", tipo: "imagem", src: "/media/mockup-bone.jpg", origem: "Entrega 2", status: "adaptar" },
        { titulo: "A Tela 1 em perspectiva", tipo: "imagem", src: "/sistema/lab/tela1.png", origem: "Laboratório", status: "adaptar", fundo: "claro" },
        { titulo: "Cartazes (Logo 4)", tipo: "imagem", src: "/media/cartazes/cartaz-01.jpg", origem: "Entrega 2", status: "descarte" },
        { titulo: "Logo 2 · placa", tipo: "imagem", src: "/media/logo2/l2-placa.jpg", origem: "Entrega 2", status: "descarte" },
        { titulo: "Logo 3 · aplicação", tipo: "imagem", src: "/media/logo3/l3-01.jpg", origem: "Entrega 2", status: "descarte" },
      ]},
      { nome: "Os mockups do contrato", pecas: [
        { titulo: "Key visual (F5.6)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "Painel 32K (F5.2)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "OOH digital (F5.3)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "Reels e Stories 9:16 (F5.4)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "Post estático 4:5 (F5.5)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
      ]},
    ],
  },
  {
    id: "laboratorio", n: "10", nome: "Laboratório",
    sobre: "As ferramentas que fizemos ao longo das entregas. Servem para produzir as peças; algumas podem ir para o cliente.",
    contrato: ["Apoio à produção (não é item do contrato)"],
    grupos: [
      { nome: "As ferramentas", pecas: [
        { titulo: "Assinatura · compõe, mede e anima", tipo: "pagina", link: LAB + "/assinatura/", cartaz: "/sistema/lab/lab-assinatura.png", origem: "Laboratório", status: "adaptar", nota: "Passar a usar a logo oficial." },
        { titulo: "Matéria · a imagem em relevo e movimento", tipo: "pagina", link: LAB + "/webapp/", cartaz: LAB + "/comum/imagens/sala-orbita.jpg", origem: "Laboratório", status: "fica" },
        { titulo: "Cromática · a cor de cada evento", tipo: "pagina", link: LAB + "/cromatica/tera_cromatica_v7.html", cartaz: "/media/interferencia-luz.png", origem: "Laboratório", status: "avaliar" },
        { titulo: "Sala · a câmera e as faces da tela", tipo: "pagina", link: LAB + "/sala/index.html", cartaz: "/sistema/lab/tela1.png", origem: "Laboratório", status: "fica" },
        { titulo: "Pontos · o motor de partículas", tipo: "pagina", link: LAB + "/estudos/2/movimentos/", cartaz: "/sistema/lab/lab-estudos2.png", origem: "Laboratório", status: "avaliar" },
        { titulo: "Areia · a luz em matéria (Entrega 1)", tipo: "pagina", link: "/areia/index.html?paleta=plasma", cartaz: "/media/interferencia-luz.png", origem: "Entrega 1", status: "avaliar" },
        { titulo: "Poster Lab · cartazes com a Tera-VF", tipo: "pagina", link: "/manual/lab/index.html", cartaz: "/brand/tera-modulo-solido.svg", origem: "Entrega 2", status: "avaliar" },
        { titulo: "Logo Lab · as variações do Logo 2", tipo: "pagina", link: "/apresentacao#entrega-02", cartaz: "/brand/tera-v1-7x7-solido.svg", origem: "Entrega 2", status: "descarte" },
      ]},
    ],
  },
  {
    id: "arquivos", n: "11", nome: "Arquivos",
    sobre: "O pacote final, na estrutura aprovada em 24/11: oito pastas numeradas, um índice e a regra de nomes tera-bradesco_<item>_<variação>_<cor-ou-formato>.",
    contrato: ["Arquivos-fonte abertos, organizados e nomeados"],
    grupos: [
      { nome: "O pacote", pecas: [
        { titulo: "01 · Brand book (PDF de 24 a 32 páginas)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "02 · Logo: AI, EPS, PDF, SVG, PNG, JPG", tipo: "vazio", origem: "Novo", status: "desenvolver", nota: "O exportador pelo Illustrator já existe." },
        { titulo: "03 · Layouts editáveis (AI)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "04 · Mockups (imagem e vídeo)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "05 · Movimento (MP4)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "06 · Tipografia e licenças", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "07 · Paleta (PDF e ASE)", tipo: "vazio", origem: "Novo", status: "desenvolver" },
        { titulo: "08 · Grafismos, ícones e imagens", tipo: "vazio", origem: "Novo", status: "desenvolver" },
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

/* a imagem que representa a área no índice */
export const capaDe = (a: Area): Peca | undefined => {
  for (const g of a.grupos) for (const p of g.pecas)
    if (p.status !== "descarte" && (p.cartaz || (p.src && p.tipo !== "video" && p.tipo !== "serie"))) return p;
  return undefined;
};
