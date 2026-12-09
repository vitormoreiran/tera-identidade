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
  ["05_movimento", "os movimentos da logo e o acervo de movimento (texto, transição e cena, três de cada), em MP4 (H.264, 30 qps), em 16:9 e 9:16"],
  ["05_movimento/configs", "as configurações das cenas em JSON: base, variação, câmera e movimento; reabrem no Laboratório"],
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

/* o fechamento do site (07/12): o pacote e os créditos com o acervo, o key visual e as cenas.
   Só o site lê daqui; o PDF continua com PACOTE e CREDITOS até ser revisto. */
const NO_SITE: Record<string, string> = {
  "04_mockups": "as aplicações em imagem e em vídeo: o key visual (16:9, 9:16 e 32:17), os posts 4:5 e as peças do grid",
  "05_movimento": "os movimentos da logo, o acervo de movimento (texto, transição e cena, três de cada), o key visual e as cenas das fotos da sala, em MP4, H.264, 30 qps, em 16:9 e 9:16",
  "05_movimento/configs": "as configurações das cenas em JSON: base, variação, câmera e movimento, e as receitas (a foto + a configuração); reabrem no Laboratório",
  "08_assets": "as texturas da Matéria, no Subsolo e no Cal; avatar, composições e imagens, com os créditos",
};
export const PACOTE_SITE: [string, string][] = PACOTE.map(([a, b]) => [a, NO_SITE[a] ?? b]);
export const CREDITOS_SITE: [string, string][] = [
  CREDITOS[0], CREDITOS[1],
  ["As fotos", "a sala, por Carol Cerejo: a Sala de LED, o Saguão e a Escada"],
  ["As imagens", "feitas no Laboratório a partir dessas fotos: as cenas, as texturas e o acervo de movimento"],
];

