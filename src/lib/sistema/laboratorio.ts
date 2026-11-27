/* O laboratório (6-ferramentas), servido no mesmo endereço do site pelas
   rewrites de next.config.ts. As descrições são as do próprio laboratório
   (inicio/, laboratorio/ e comum/vitrine.js). Abre em outra aba: é outra
   aplicação, com a navegação dela. */

export type FerramentaLab = { nome: string; href: string; sobre: string };

export const LABORATORIO: FerramentaLab[] = [
  { nome: "Início do laboratório", href: "/inicio/", sobre: "As diretrizes, o movimento, as ferramentas de criação e os arquivos oficiais, numa plataforma só." },
  { nome: "Identidade", href: "/identidade/", sobre: "A marca, as medidas, a cor, a construção, o convívio com as outras marcas e as aplicações." },
  { nome: "Grid das peças", href: "/identidade/grid/", sobre: "O módulo, os formatos, as regras, as composições e as aplicações." },
  { nome: "Movimento", href: "/movimento/", sobre: "Os movimentos da logo: a mesma câmera, a mesma luz, e o último quadro é sempre a logo exata." },
  { nome: "Ferramentas", href: "/laboratorio/", sobre: "Assinatura, Matéria, Cromática e Sala: escolher, ajustar, observar e exportar." },
  { nome: "Pontos", href: "/estudos/2/movimentos/", sobre: "A logo em partículas, com a câmera de cinema." },
  { nome: "Biblioteca", href: "/biblioteca/", sobre: "Os arquivos, com nomes que não mudam entre entregas." },
  { nome: "Estudos", href: "/estudos/", sobre: "Todos os estudos da assinatura: as letras, as composições e os movimentos." },
];
