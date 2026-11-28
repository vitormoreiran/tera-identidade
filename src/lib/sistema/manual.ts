/* O manual da marca: a versão oficial, na forma que funcionou no laboratório
   (/identidade/): poucas áreas, numa barra só; uma página por área; e, em
   cada página, os capítulos numerados (1.1, 1.2…), com o título à esquerda,
   o texto à direita e as figuras embaixo. Tudo com a logo oficial de
   23/11/2026. O movimento fica junto da logo: uma ferramenta só, o motion
   da logo, com os três modos que desenvolvemos (areia, câmera e vetor).
   Os capítulos reusam as páginas do livro (pelo número) ou um bloco próprio
   do manual (os palcos vivos do movimento, o pacote). */

import { SECOES, type PaginaBB } from "./itens";

export type Bloco = "motion" | "pacote";
export type Capitulo = { id: string; titulo: string; texto: string; paginas?: string[]; bloco?: Bloco };
export type Area = { id: string; num: string; verbo: string; nome: string; claro: boolean; lead: string; capitulos: Capitulo[] };

export const AREAS: Area[] = [
  {
    id: "identidade", num: "01", verbo: "Compreender", nome: "Identidade", claro: true,
    lead: "A logo Téra Bradesco, como foi aprovada em 23/11/2026, e as regras tiradas dela: a construção, a cor, a proteção, o convívio com as outras marcas e o uso.",
    capitulos: [
      { id: "logo", titulo: "A logo oficial", paginas: ["7"],
        texto: "O Téra e o BRADESCO, em duas versões: a vertical, com o BRADESCO embaixo, e a horizontal, com ele ao lado. Os arquivos são os recebidos, sem alteração, e cada versão tem o seu lugar." },
      { id: "motion", titulo: "O motion da logo", bloco: "motion",
        texto: "O que desenvolvemos para o nome se mover, numa ferramenta só, em três modos. Areia: os grãos enchem a logo. Câmera: a logo no espaço, vista por uma câmera que você move. Vetor: a malha corre dentro das letras e cada filme é uma regra de passagem. Todos com a logo oficial, e todos terminam nela, exata." },
      { id: "construcao", titulo: "A construção e o acento", paginas: ["8"],
        texto: "Tudo se mede no traço do Téra, o módulo u: um sexto da altura dele. A mesma medida, 1,5u, se repete no acento, na abertura do E e no vão até o BRADESCO. O acento vem da Casa Bradesco: é o contorno do ícone dela, a 30%." },
      { id: "cor", titulo: "Versões e cores", paginas: ["9"],
        texto: "A logo é preta ou branca, sempre inteira. Sobre a imagem, a que der mais contraste, sem caixa e sem sombra." },
      { id: "protecao", titulo: "A proteção e as reduções", paginas: ["10"],
        texto: "3u em volta, o acento incluído: nada entra nessa área. E o menor tamanho em que o nome ainda se lê, na tela e no impresso." },
      { id: "marcas", titulo: "Com as outras marcas", paginas: ["12"],
        texto: "Ao lado da Casa Bradesco e do Bradesco: as distâncias, cotadas, e o que não se faz. Desenhado com os vetores originais das três marcas." },
      { id: "usos", titulo: "Os usos", paginas: ["13", "14"],
        texto: "O que se faz e o que não se faz com a logo: os usos corretos, sobre fundos e imagens, e os oito erros que deformam, recolorem ou cortam o nome." },
      { id: "videos", titulo: "Os vídeos", paginas: ["11"],
        texto: "Os movimentos gravados, nos formatos das peças: 16:9, 9:16 e 1:1, em MP4, no pacote (05_movimento). As durações e as regras de uso." },
    ],
  },
  {
    id: "sistema", num: "02", verbo: "Construir", nome: "Sistema", claro: false,
    lead: "O que acompanha a logo nas peças: a letra, a cor, o grid e a imagem.",
    capitulos: [
      { id: "tipografia", titulo: "A tipografia", paginas: ["15", "16", "17"],
        texto: "Três letras, três papéis: a Tera-VF desenha só o nome; a Mundial é a voz; a Indivisible, a informação. A hierarquia das mensagens e as formas de compor." },
      { id: "paleta", titulo: "A paleta", paginas: ["18", "19"],
        texto: "Matéria e Luz: o branco e o preto da base, os tons da matéria e a luz que vem de cada obra. Os códigos de cada cor." },
      { id: "grid", titulo: "O grid", paginas: ["20", "21", "22"],
        texto: "O módulo da logo vira o módulo das peças: a matriz, as regras, os formatos e as composições." },
      { id: "imagem", titulo: "Grafismos e imagem", paginas: ["23", "24"],
        texto: "Os grafismos do sistema e a direção de imagem: o que a imagem mostra, a cor, o véu e os créditos." },
    ],
  },
  {
    id: "aplicacoes", num: "03", verbo: "Aplicar", nome: "Aplicações", claro: false,
    lead: "O sistema nas peças do Téra: o key visual, o painel, o OOH, as redes.",
    capitulos: [
      { id: "kv", titulo: "O key visual", paginas: ["25"], texto: "A peça que reúne o sistema: a logo, a imagem, a letra e a luz." },
      { id: "painel", titulo: "O painel 32K", paginas: ["26"], texto: "A parede de LED da sala: a logo e o movimento na escala do espaço." },
      { id: "ooh", titulo: "OOH digital", paginas: ["27"], texto: "As telas na rua, em movimento." },
      { id: "redes", titulo: "As redes", paginas: ["28", "29"], texto: "Reels e stories em 9:16, e o post estático em 4:5." },
    ],
  },
  {
    id: "biblioteca", num: "04", verbo: "Levar", nome: "Biblioteca", claro: true,
    lead: "Os arquivos oficiais, como saem no pacote da entrega: a logo, a letra, a cor, o movimento e as peças.",
    capitulos: [
      { id: "pacote", titulo: "O pacote", bloco: "pacote",
        texto: "Uma pasta por assunto, todos os arquivos com o mesmo nome: tera-bradesco_<item>_<variação>_<cor-ou-formato>." },
      { id: "creditos", titulo: "Arquivos e créditos", paginas: ["30"], texto: "Quem fez, as fontes e as licenças." },
    ],
  },
];

const PAGINAS = new Map<string, PaginaBB>(SECOES.flatMap(s => s.paginas.map(p => [p.n, p] as const)));
export const paginaDoLivro = (n: string) => PAGINAS.get(n);

/* onde fica, no manual, uma página do livro (para a pauta e os links antigos) */
export function lugarNoManual(n: string): string {
  // a capa, o conceito e o manifesto abrem o início
  if (["1", "2", "3", "4", "5", "6"].includes(n)) return `/#p${n}`;
  for (const a of AREAS) for (const c of a.capitulos) if (c.paginas?.includes(n)) return `/marca/${a.id}#p${n}`;
  return "/";
}
export const areaDe = (id: string) => AREAS.find(a => a.id === id);
