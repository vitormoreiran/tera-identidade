/* As condições de uso da logo oficial: cada regra, a página onde está e em
   que estado: aprovada (veio do cliente ou já foi apresentada), medida (tirada
   da logo oficial, para validar), proposta (desenhada agora, para validar) ou
   pendente (depende de uma decisão ou de outra pessoa). Usada na pauta do Encontro 1
   e na pauta do Encontro 1. Atualizada em 29/11/2026. */

export type EstadoRegra = "aprovada" | "medida" | "proposta" | "pendente";
export const ESTADO_REGRA: Record<EstadoRegra, { nome: string; cor: string }> = {
  aprovada: { nome: "Aprovada", cor: "#8fd19e" },
  medida: { nome: "Medida · validar", cor: "#9fc3e6" },
  proposta: { nome: "Proposta · validar", cor: "#e2b860" },
  pendente: { nome: "Pendente", cor: "#ef8a7a" },
};
export type Condicao = { regra: string; p: string; estado: EstadoRegra; nota: string };

export const CONDICOES: Condicao[] = [
  { regra: "A logo oficial e os arquivos", p: "6", estado: "aprovada", nota: "recebida em 23/11/2026; vertical e horizontal, preta e branca; nunca se redesenha" },
  { regra: "A construção em traços (o traço = 1/6 da altura do Téra); no grid, a logo em campos: 2½ × ½, 5 × 1, 10 × 2", p: "7", estado: "medida", nota: "medida nos caminhos dos arquivos oficiais; a logo medida em campos, como no key visual (09/12); o u fica só para o grid e o texto" },
  { regra: "A cor: preta ou branca, nunca outra", p: "8", estado: "medida", nota: "a cor mora na imagem; sobre a imagem, a logo segue o véu" },
  { regra: "A área de proteção: 3 traços em volta da logo", p: "9", estado: "aprovada", nota: "contados da borda da logo, com o acento; 3 traços = meia altura das letras, sem o acento (09/12, texto acertado em 11/12)" },
  { regra: "As reduções: Téra de 24 px (vertical) e 18 px (horizontal); 6 e 4,5 mm", p: "9", estado: "medida", nota: "abaixo disso o BRADESCO deixa de ser lido" },
  { regra: "As distâncias nas peças: margem 3u, vão 3u, pé 6u", p: "21", estado: "medida", nota: "as do grid (p. 21), cotadas numa peça 4:5" },
  { regra: "A zona da interface nas telas 9:16: fora dos 14% de cima e dos 35% de baixo", p: "36", estado: "medida", nota: "as peças 9:16 do grid já saem assim: a informação sobe e o pé fica livre para a interface" },
  { regra: "O contraste sobre as cores da paleta", p: "12", estado: "medida", nota: "só a versão com 4,5:1 ou mais: preta no Branco Cal, no Cimento e no Ocre; branca no Subsolo, na Terra e no Corten" },
  { regra: "Sobre a imagem: o véu no pé (0 → 55 → 80%)", p: "12", estado: "medida", nota: "o do grid; a logo fica parada quando a imagem se move" },
  { regra: "Sobre a imagem clara: véu claro e logo preta", p: "8", estado: "aprovada", nota: "a logo segue o véu: preta na base Cal, branca na base Subsolo (08/12)" },
  { regra: "No avatar redondo: a vertical com 72% do diâmetro", p: "12", estado: "medida", nota: "a 110 px, o Téra tem 24 px, o mínimo; os arquivos estão no pacote" },
  { regra: "Na Tela 1: 32:17, mestre em 7680 × 4080; campo de 96 cm (dois quadrados), u = 16 cm, 16 × 8½ campos; a logo de 10 × 2 campos tem 9,6 × 1,9 m", p: "30", estado: "aprovada", nota: "240 px por quadrado (pitch de 2 mm); escala para a resolução nativa sem recompor; campo de dois quadrados decidido em 09/12, como no key visual já feito" },
  { regra: "Com a Casa Bradesco (a área de proteção) e com o Bradesco (1½ x)", p: "11", estado: "medida", nota: "confirmar com o Bradesco a orientação de naming rights" },
  { regra: "Os usos incorretos: doze casos", p: "13", estado: "medida", nota: "cada um é a logo oficial com o erro aplicado só na tela" },
  { regra: "A logo em movimento: só pelos movimentos aprovados, terminando na logo parada", p: "10", estado: "aprovada", nota: "os movimentos refeitos com os vetores oficiais" },
  { regra: "Os grafismos com a logo: recortados na área de proteção", p: "26", estado: "proposta", nota: "fio de u/12, diagonal de u/5; a grade nos campos de 6u; a logo no ponto de fuga" },
  { regra: "O key visual: a logo acesa na parede da sala", p: "28", estado: "proposta", nota: "em imagem e animado" },
  { regra: "Os mockups em tela: painel 32K, OOH digital, 9:16 e 4:5", p: "26–29", estado: "proposta", nota: "com os vídeos; o OOH em 9:16 e 16:9, o 4:5 animado no pacote" },
];
