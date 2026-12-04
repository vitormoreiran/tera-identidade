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
export const NOTA_CMYK = "CMYK no perfil FOGRA39, papel couché. Em texto pequeno, só o preto: 0 / 0 / 0 / 100.";

/* os dois tons da antiga Luz, rosa e verde: saíram do livro em 04/12/2026 (viraram
   parte dos acontecimentos); só o site ainda os usa, até o passo 9. Nome, HEX, RGB, CMYK (este, do perfil
   FOGRA39, papel couché) */
export const LUZES: [string, string, string, string][] = [
  ["Rosa", "#DC9CB9", "220 / 156 / 185", "13 / 49 / 10 / 0"],
  ["Verde", "#B6C08F", "182 / 192 / 143", "34 / 15 / 51 / 2"],
];

/* os acontecimentos (04/12/2026): as cores que a luz faz quando encontra a
   matéria - azuis, verdes, rosas, a interferência, a irradiação. Não são cores
   de aplicação: não têm código nem Pantone; aparecem na imagem, como detalhe.
   O rosa e o verde medidos nos templates passam a ser parte deles. A linha da
   p. 16 só os ilustra: o espectro inteiro da luz, em volta completa (do rosa ao
   rosa), com a mesma claridade e croma em todo o giro (OKLCH L 0,74, C 0,13,
   a mesma vivacidade do Aço Corten). Não são códigos. */
export const ACONTECIMENTOS_FAIXA = ["#EA86AF", "#D48DD8", "#B199F4", "#82A8FD", "#47B7F1", "#0DC1D0", "#2DC5A6", "#73C076", "#A8B44B", "#D0A43A", "#E99355", "#F28881", "#EA86AF"];

/* p. 31 · o pacote: a pasta e o que tem nela */
export const PACOTE: [string, string][] = [
  ["00_leia.pdf", "o índice do pacote e a regra de nomes"],
  ["01_brand-book", "este livro, em PDF"],
  ["02_logo", "vertical e horizontal, preta e branca: AI, EPS, PDF, SVG, PNG e JPG"],
  ["03_layouts", "os layouts editáveis, em AI"],
  ["04_mockups", "os mockups, em imagem e em vídeo"],
  ["05_movimento", "os movimentos da logo e da sala em MP4, H.264, 30 qps: 16:9, 9:16, 4:5 e 1:1"],
  ["06_tipografia", "a Tera-VF, com o termo de uso; a Téra Voz e a Téra Texto, nos arquivos da Gantari e da Wix Madefor Text, com a licença OFL"],
  ["07_paleta", "o PDF da paleta e as amostras em ASE e AI"],
  ["08_assets", "grafismos, avatar, composições e imagens, com os créditos"],
  ["Tela 1", "mestre em 7680 × 4080 (32:17, 240 px por quadrado); escala sem recompor para a resolução nativa"],
];

/* p. 31 · os créditos */
export const CREDITOS: [string, string][] = [
  ["A logo", "a logo oficial Téra Bradesco, nos arquivos recebidos, sem alteração"],
  ["As letras", "Tera-VF, a letra do nome; Téra Voz e Téra Texto, que são a Gantari e a Wix Madefor Text, livres, com a licença OFL no pacote"],
  ["As imagens", "a sala, a partir de fotos de Carol Cerejo"],
];
