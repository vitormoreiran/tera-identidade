/* As ferramentas que fazem a logo se mover: cada uma ao vivo, no navegador, e
   não só o MP4 que saiu dela. Todas abrem pelo site (os endereços do
   laboratório passam pelo repasse do next.config). "oficial" quer dizer que
   a ferramenta já roda com a logo oficial de 23/11; "adaptando", que ainda
   está sendo levada para ela. */

export type Ferramenta = {
  id: string; nome: string; faz: string; movimentos: string[];
  href: string; estado: "oficial" | "adaptando"; nota?: string; mp4?: boolean;
};

export const FERRAMENTAS: Ferramenta[] = [
  { id: "inicio", nome: "A assinatura em pontos, no Início", estado: "oficial", href: "/",
    faz: "A logo oficial em milhões de grãos converge no nome e fica para girar: arrastar gira, dois cliques refazem.",
    movimentos: ["Convergência", "Câmera em órbita"] },
  { id: "pontos", nome: "Pontos · a assinatura em quatro dimensões", estado: "oficial", href: "/estudos/2/movimentos/", mp4: true,
    faz: "A logo oficial com um módulo de espessura, feita de milhões de grãos, cada um com um caminho no tempo. Câmera livre (arrastar, roda, teclado), cinema (foco, rastro, contraluz, película) e gravação em MP4.",
    movimentos: ["Areia", "Convergência", "Vento", "Fiadas", "Origem", "Impressão", "Onda", "Crescimento", "Eco"] },
  { id: "entradas", nome: "As entradas da assinatura", estado: "oficial", href: "/movimento/#entradas",
    faz: "Os movimentos de entrada no mesmo espaço 3D e na mesma luz, cada um em três pontos de vista, com os vetores oficiais.",
    movimentos: ["Chapas", "Matéria", "Aparecimento", "Tipográfica", "Luz", "Câmera"] },
  { id: "assinatura", nome: "A ferramenta da assinatura", estado: "oficial", href: "/assinatura/?modo=movimento&entrada=chapas", mp4: true,
    faz: "O painel completo dos movimentos de entrada: o campo (leitura, diagonal, acento), a câmera (ângulo, lente, recuo, giro, curva), a luz e o Gerar MP4 no próprio navegador.",
    movimentos: ["Chapas", "Matéria", "Aparecimento", "Tipográfica", "Luz", "Câmera"] },
  { id: "layouts", nome: "Os layouts em movimento", estado: "oficial", href: "/movimento/#layouts",
    faz: "A entrada da logo dentro das peças, nos formatos comuns: reels, feed, encerramento, telão e a Tela 1.",
    movimentos: ["9:16", "4:5", "1:1", "16:9", "32:17"] },
  { id: "profundidade", nome: "Profundidade · a matéria em relevo", estado: "oficial", href: "/profundidade-splat/webapp/?mov=resonance", mp4: true,
    faz: "A logo oficial lida como relevo: a profundidade calculada no navegador vira malha ou gaussianas, que sobem, ressoam, oscilam e giram. Foi a ferramenta dos renders de agosto e setembro e do acento.",
    nota: "O efeito deforma a logo de propósito (no auge do ciclo o BRADESCO rasga): a validar. Uma amplitude menor (&amp=) deixa o nome mais legível.",
    movimentos: ["Gust", "Rise", "Resonance", "Pêndulo", "Órbita", "Parado", "Luz que varre", "Pontilhado"] },
  { id: "motor", nome: "Motor da marca · os filmes da logo", estado: "oficial", href: "/motor-da-marca/tera.html", mp4: true,
    faz: "O instrumento dos filmes de setembro, agora sobre a logo oficial: uma malha de módulos corre por dentro de cada letra, recortada pelo desenho oficial, e cada filme é uma regra de passagem que termina na logo exata. A matriz antiga continua em ?logo=matriz.",
    movimentos: ["Engrossa", "Linha", "Corte", "Respira", "Casa a casa", "Preenchimento", "Levanta", "Perspectiva"] },
  { id: "areia", nome: "Areia · o nome preenchido por areia", estado: "oficial", href: "/areia/index.html?paleta=plasma",
    faz: "A primeira ferramenta, da Entrega 1, agora com a logo oficial: milhões de grãos caem e enchem a vertical ou a horizontal, em 2D, em 3D (WebGL) e na placa de vídeo (WebGPU). Arrastar gira; a roda aproxima.",
    movimentos: ["Vertical", "Horizontal", "Plasma", "Subsolo", "Cal", "2D", "3D", "WebGPU"] },
];
