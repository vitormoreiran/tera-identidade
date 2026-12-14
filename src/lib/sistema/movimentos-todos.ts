/* Todos os movimentos que fizemos, da Entrega 1 à logo oficial, juntos para
   escolher o que fica e o que sai. O catálogo (movimentos-catalogo.json) sai
   do inventário de todos os vídeos e gifs do Desktop/téra e do Drive/TERA:
   cada peça aparece uma vez só (as cópias iguais, pelo conteúdo, viram uma),
   sem as referências baixadas (Pinterest, Cosmos, Instagram, os moodboards).
   O que não estava publicado foi copiado ou convertido (H.264, até 1280 px,
   sem som; os longos, nos primeiros 30 s) para public/media/todos.
   Gerado pelo inventario.py e pelo catalogo.py (em scripts/movimentos). */

import catalogo from "./movimentos-catalogo.json";
import dezembro from "./movimentos-dezembro.json";   // 07/12: o que saiu da tábua de aprovação e do livro (scripts/movimentos/dezembro.py)

export type Peca = { id: string; rodada: string; serie: string; titulo: string; src: string; w?: number | null; h?: number | null; data: string; arquivo: string; copias: number; logo?: boolean };
export type Serie = { nome: string; pecas: Peca[] };
export type Rodada = { id: string; nome: string; quando: string; sobre: string; series: Serie[]; ao_vivo?: { titulo: string; href: string } };

const META: Omit<Rodada, "series">[] = [
  { id: "entrega-1", nome: "Entrega 1", quando: "agosto", sobre: "Os caminhos Matéria e Luz, o téra curvo e o processo: o movimento já era o modo de apresentar a marca.",
    ao_vivo: { titulo: "Areia · o wordmark preenchido por areia, ao vivo", href: "/areia/index.html?paleta=plasma" } },
  { id: "entrega-2", nome: "Entrega 2", quando: "setembro", sobre: "As logos estudadas e as aplicações em movimento, os filmes da logo, a matéria em renders e splats, as peças e a sala." },
  { id: "opcoes", nome: "As opções da assinatura", quando: "21 a 23 de outubro", sobre: "Os primeiros testes com a assinatura em Bradesco Sans, as opções de entrada e a revisão do motor e da tipográfica." },
  { id: "estudos", nome: "Os estudos de movimento", quando: "outubro", sobre: "Os movimentos do laboratório, série por série, nas composições da assinatura estudada." },
  { id: "versoes", nome: "As versões da assinatura", quando: "outubro", sobre: "Cada versão da assinatura estudada (V01 a V14) no movimento que a apresentava." },
  { id: "rodada-final", nome: "A rodada final com a assinatura estudada", quando: "23 a 26 de outubro", sobre: "Chapas, Matéria e Aparecimento, na empilhada e em linha: a base dos movimentos refeitos com a logo oficial." },
  { id: "outubro", nome: "A sala e a cromática", quando: "outubro", sobre: "A matéria livre sobre a foto da sala e a cromática numa peça de evento." },
  { id: "poppins", nome: "Na Poppins", quando: "novembro", sobre: "As versões V15 e V16, com o bradesco em Poppins." },
  { id: "oficial", nome: "Com a logo oficial", quando: "26 de novembro", sobre: "Os movimentos refeitos com os vetores oficiais de 23/11, nos três formatos, e os Pontos.",
    ao_vivo: { titulo: "Os Pontos ao vivo, no laboratório", href: "/estudos/2/movimentos/" } },
  { id: "dezembro", nome: "A tábua de aprovação e o livro", quando: "1 a 7 de dezembro",
    sobre: "O conjunto final da p. 10, aprovado na tábua de 07/12 (o Aparecimento horizontal e o vertical estão em 26/11, acima), o que ficou fora nas quatro rodadas da tábua, e o que o livro ganhou em movimento e em imagem: o acervo, o key visual, as cenas da Matéria, os posts, a grade e as aplicações.",
    ao_vivo: { titulo: "O gerador de cenas, no laboratório", href: "/gerador-de-cenas/" } },
];

/* o que é a logo em movimento (o nome Téra), e não aplicação, sala, peça ou
   imagem de apoio: as rodadas da assinatura inteiras e, nas Entregas 1 e 2,
   os arquivos do nome (os filmes da logo, os renders tera-*, o acento) */
const RODADAS_DA_LOGO = new Set(["opcoes", "estudos", "rodada-final", "poppins", "oficial"]);
const DO_NOME = /(t[eé]ra|logo|filme|acento|closed|motion|engrossa|linha|corte|respira|casa-a-casa|preenchimento|levanta|perspectiva|pre-comp|capa)/i;
const NAO_E = /(sala|espetaculo|evento|aplic|cromatica|manual|gravando|sequ|^232\.mp4|exemplo|mod-|dobra|quebra|continuidade|app-1|comp-1|caminho|prismas)/i;
const PECAS = [...(catalogo as Peca[]), ...(dezembro as Peca[])].map(p => ({ ...p, logo: p.logo ?? (RODADAS_DA_LOGO.has(p.rodada) || (DO_NOME.test(p.arquivo) && !NAO_E.test(p.arquivo))) }));

export const RODADAS: Rodada[] = META.map(m => {
  const minhas = PECAS.filter(p => p.rodada === m.id);
  const nomes = [...new Set(minhas.map(p => p.serie))];
  // as séries na ordem da primeira peça de cada uma (dezembro fica na ordem da lista: o aprovado primeiro)
  const series = nomes.map(nome => ({ nome, pecas: minhas.filter(p => p.serie === nome) }))
    .sort((a, b) => m.id === "dezembro" ? 0 : a.pecas[0].data.localeCompare(b.pecas[0].data));
  return { ...m, series };
}).filter(r => r.series.length);

export const TODAS_AS_PECAS = RODADAS.flatMap(r => r.series.flatMap(s => s.pecas));
