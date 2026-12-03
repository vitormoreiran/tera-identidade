/* Os dados que o livro do site e o PDF mostram iguais: os códigos da Luz, o
   pacote e os créditos. Mudar aqui muda nos dois. */

/* as quatro cores do gradiente Luz, de cima para baixo: nome, HEX, RGB, CMYK */
export const LUZES: [string, string, string, string][] = [
  ["Rosa", "#EE2F58", "238 / 47 / 88", "0 / 80 / 63 / 7"],
  ["Ciano", "#46A2B7", "70 / 162 / 183", "62 / 12 / 0 / 28"],
  ["Amarelo", "#FFAE0D", "255 / 174 / 13", "0 / 32 / 95 / 0"],
  ["Vermelho", "#F93406", "249 / 52 / 6", "0 / 79 / 98 / 2"],
];

/* p. 30 · o pacote: a pasta e o que tem nela */
export const PACOTE: [string, string][] = [
  ["00_leia.pdf", "o índice do pacote e a regra de nomes"],
  ["01_brand-book", "este livro, em PDF"],
  ["02_logo", "vertical e horizontal, preta e branca: AI, EPS, PDF, SVG, PNG e JPG"],
  ["03_layouts", "os layouts editáveis, em AI"],
  ["04_mockups", "os mockups, em imagem e em vídeo"],
  ["05_movimento", "os movimentos da logo em MP4, H.264, 30 qps: 16:9, 9:16, 4:5 e 1:1"],
  ["06_tipografia", "a Tera-VF, com o termo de uso; a Gantari e a Wix Madefor Text, com a licença OFL"],
  ["07_paleta", "o PDF da paleta e as amostras em ASE e AI"],
  ["08_assets", "grafismos, avatar, composições e imagens, com os créditos"],
  ["Tela 1", "mestre em 7680 × 4080 (32:17, 240 px por quadrado); escala sem recompor para a resolução nativa"],
];

/* p. 30 · os créditos */
export const CREDITOS: [string, string][] = [
  ["A logo", "a logo oficial Téra Bradesco, nos arquivos recebidos, sem alteração"],
  ["As letras", "Tera-VF, a letra do nome; Gantari e Wix Madefor Text, livres, com a licença OFL no pacote"],
  ["As imagens", "a sala, a partir de fotos de Carol Cerejo"],
];
