/* Todos os movimentos, da Entrega 1 à logo oficial, juntos para apresentar.
   Cada grupo é uma rodada, na ordem em que foi feita; dentro dela, as séries.
   Os anteriores a 23/11/2026 usam as assinaturas daquela rodada, não a logo
   oficial: por isso esta página fica fora do brand book.

   De onde vêm os arquivos:
     /media/…                    as apresentações (Entregas 1 e 2) e a logo oficial, no próprio site
     /media/movimentos-outubro/  as opções de 21 e 22/10 e a revisão de 23/10, copiadas da
                                 saída do laboratório (profundidade-splat/saida), só os 16:9
     movimentos-lab.json         os estudos de movimento do laboratório, publicados nele
     LAB/biblioteca/…            as rodadas finais com a assinatura estudada (26/10)
   Fora daqui, de propósito: as versões V01–V16 (a Escolha, registro interno do
   laboratório), as saídas brutas das rodadas 2 a 4 (repetem os estudos) e a
   revisão "a medida" (40 MB). */

import movimentosLab from "./movimentos-lab.json";

export type Peca = { src: string; titulo: string; w?: number; h?: number; cartaz?: string; gif?: boolean };
export type Serie = { nome: string; sobre?: string; pecas: Peca[] };
export type Rodada = { id: string; nome: string; quando: string; sobre: string; series: Serie[]; ao_vivo?: { titulo: string; href: string } };

const LAB = "https://tera-ferramentas-ns-projects-0fd36b52.vercel.app";
const OUT = "/media/movimentos-outubro/";
const OF = "/media/movimento-oficial/tera-bradesco_movimento_";
const BIB = LAB + "/biblioteca/arquivos/movimento/tera-bradesco_";
const H = { w: 1920, h: 1080 }, V = { w: 1080, h: 1920 }, R45 = { w: 4, h: 5 };

type LabMov = { id: string; nome: string; sobre?: string; series: { nome: string; videos: { src: string; cartaz?: string; titulo?: string; w?: number; h?: number }[] }[] };

export const RODADAS: Rodada[] = [
  {
    id: "entrega-1", nome: "Entrega 1", quando: "agosto",
    sobre: "Os dois caminhos, Matéria e Luz, e o téra curvo: o movimento já era o modo de apresentar a marca.",
    series: [
      { nome: "A marca em difração", pecas: [{ src: "/media/tera-logo.mp4", titulo: "O téra curvo em difração" }] },
      { nome: "Caminho Matéria", pecas: [
        { src: "/media/capa-modulacao.gif", titulo: "A capa: o grid pixelado", gif: true },
        { src: "/media/comp-1-68.mp4", titulo: "A matéria em movimento" },
      ] },
      { nome: "Caminho Luz", pecas: [
        { src: "/media/mood-luz-r0-01.mp4", titulo: "A capa: o plasma" },
        { src: "/media/mood-luz-r0-04.mp4", titulo: "A onda" },
        { src: "/media/mood-luz-r1-01.mp4", titulo: "O preenchimento" },
      ] },
    ],
    ao_vivo: { titulo: "Areia · o wordmark preenchido por areia, ao vivo", href: "/areia/index.html?paleta=plasma" },
  },
  {
    id: "entrega-2", nome: "Entrega 2", quando: "setembro",
    sobre: "As quatro logos estudadas, com as aplicações em movimento, e a sala.",
    series: [
      { nome: "A capa", pecas: [
        { src: "/media/entrega2-capa.mp4", titulo: "A luz em movimento" },
        { src: "/media/entrega2-capa-resonance.mp4", titulo: "Ressonância" },
      ] },
      { nome: "Logo 1", pecas: [{ src: "/media/mockup-gradiente.mp4", titulo: "O gradiente em movimento", ...R45 }] },
      { nome: "Logo 2 · os filmes", pecas: ["a", "b", "c"].map(l => ({ src: `/media/logo2-filme-${l}.mp4`, titulo: `Filme ${l.toUpperCase()}` })) },
      { nome: "Logo 2 · as aplicações", pecas: [1, 2, 3, 4, 5, 6].map(n => ({ src: `/media/logo2/l2-0${n}.mp4`, titulo: `Aplicação ${n}` })) },
      { nome: "Logo 4 · grotesca", pecas: [
        ...["palavra", "laje", "invertida", "degradê", "minúscula", "cadência"].map((t, i) => ({ src: `/media/aplicacoes/logo4-0${i + 1}.mp4`, titulo: t.charAt(0).toUpperCase() + t.slice(1), ...R45 })),
        { src: "/media/cartazes/prismas.mp4", titulo: "Prismas", ...H },
      ] },
      { nome: "A sala", pecas: [
        { src: "/media/sala/sala-01.mp4", titulo: "A sala em movimento", w: 1.7316, h: 1 },
        { src: "/media/sala/sala-03.mp4", titulo: "Sala abaixo, luz", ...R45 },
        { src: "/media/sala/sala-02.mp4", titulo: "Segundo corte", w: 1.7316, h: 1 },
        { src: "/media/sala/sala-04.mp4", titulo: "Sala abaixo, rajada", ...R45 },
      ] },
    ],
  },
  {
    id: "opcoes", nome: "As opções da assinatura", quando: "21 a 23 de outubro",
    sobre: "As primeiras opções de entrada com a assinatura em Bradesco Sans, e a revisão do motor e da tipográfica.",
    series: [
      { nome: "As opções · 21 e 22/10", pecas: [
        { src: OUT + "opcao-1_camera_16x9.mp4", titulo: "Opção 1 · Câmera", ...H },
        { src: OUT + "opcao-2_materia_16x9.mp4", titulo: "Opção 2 · Matéria", ...H },
        { src: OUT + "opcao-3_aparecimento_16x9.mp4", titulo: "Opção 3 · Aparecimento", ...H },
        { src: OUT + "opcao-1_tipografica_16x9.mp4", titulo: "Tipográfica", ...H },
        { src: OUT + "opcao-2_luz_16x9.mp4", titulo: "Luz", ...H },
      ] },
      { nome: "A revisão · 23/10", pecas: [
        { src: OUT + "revisao_motor_institucional_16x9.mp4", titulo: "Motor · institucional", ...H },
        { src: OUT + "revisao_motor_imersivo_16x9.mp4", titulo: "Motor · imersivo", ...H },
        { src: OUT + "revisao_motor_audiovisual_16x9.mp4", titulo: "Motor · audiovisual", ...H },
        { src: OUT + "revisao_institucional_16x9.mp4", titulo: "Institucional", ...H },
        { src: OUT + "revisao_tipografica-acento-acende_16x9.mp4", titulo: "Tipográfica · o acento acende", ...H },
        { src: OUT + "revisao_tipografica-fonte-de-luz_16x9.mp4", titulo: "Tipográfica · fonte de luz", ...H },
        { src: OUT + "revisao_tipografica-fonte-de-luz-2_16x9.mp4", titulo: "Tipográfica · fonte de luz 2", ...H },
      ] },
    ],
  },
  {
    id: "estudos", nome: "Os estudos de movimento", quando: "outubro",
    sobre: "Os sete movimentos do laboratório, série por série, nas composições da assinatura estudada.",
    series: (movimentosLab as LabMov[]).flatMap(m => m.series.map(s => ({
      nome: `${m.nome} · ${s.nome}`, sobre: s === m.series[0] ? m.sobre : undefined,
      pecas: s.videos.map(v => ({ src: v.src, cartaz: v.cartaz, titulo: v.titulo || m.nome, w: v.w, h: v.h })),
    }))),
  },
  {
    id: "rodada-final", nome: "A rodada final com a assinatura estudada", quando: "26 de outubro",
    sobre: "Chapas, Matéria e Aparecimento, na empilhada e em linha: a base dos movimentos refeitos com a logo oficial.",
    series: ["empilhada-25", "em-linha"].map(c => ({
      nome: c === "em-linha" ? "Em linha" : "Empilhada",
      pecas: ["chapas", "materia", "aparecimento"].flatMap(m => [
        { src: `${BIB}${c}_${m}_16x9.mp4`, titulo: `${m === "materia" ? "Matéria" : m.charAt(0).toUpperCase() + m.slice(1)} · 16:9`, ...H },
        { src: `${BIB}${c}_${m}_9x16.mp4`, titulo: `${m === "materia" ? "Matéria" : m.charAt(0).toUpperCase() + m.slice(1)} · 9:16`, ...V },
      ]),
    })),
  },
  {
    id: "oficial", nome: "Com a logo oficial", quando: "26 de novembro",
    sobre: "Os mesmos movimentos, refeitos com os vetores oficiais de 23/11, e os Pontos. No pacote, em 05_movimento, também em 1:1.",
    series: [
      ...["chapas", "materia", "aparecimento"].map(m => {
        const nome = m === "materia" ? "Matéria" : m.charAt(0).toUpperCase() + m.slice(1);
        return { nome, pecas: [
          { src: `${OF}${m}-vertical_16x9.mp4`, titulo: "Vertical · 16:9", ...H },
          { src: `${OF}${m}-horizontal_16x9.mp4`, titulo: "Horizontal · 16:9", ...H },
          { src: `${OF}${m}-vertical_9x16.mp4`, titulo: "Vertical · 9:16", ...V },
        ] };
      }),
      { nome: "Pontos", pecas: [
        { src: `${OF}pontos-convergencia-vertical_16x9.mp4`, titulo: "Convergência", ...H },
        { src: `${OF}pontos-areia-vertical_16x9.mp4`, titulo: "Areia", ...H },
      ] },
    ],
    ao_vivo: { titulo: "Os Pontos ao vivo, no laboratório", href: "/estudos/2/movimentos/" },
  },
];

export const TOTAL_DE_MOVIMENTOS = RODADAS.reduce((a, r) => a + r.series.reduce((b, s) => b + s.pecas.length, 0), 0);
