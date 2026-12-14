"use client";

/* A história (11/12): a sequência de lançamento nos posts, do chão à luz, num board só, na ordem da leitura:
   O chão e o nome; A sala; Os acontecimentos; A luz e a Semana. Cada peça inteira, na proporção dela; com vídeo,
   em movimento (8-mockups/saida/video/pecas, copiados para public/sistema/site/historia/mov). As paradas estão em
   public/sistema/site/historia. Só no manual digital; o PDF fica como estava. */

import { Board, type FileiraBoard } from "./board";
import { Tela } from "./leitura";

const MOV = "/sistema/site/historia/mov/";
/* 11/12: todos os posts em movimento; as imagens paradas (o cartaz de cada vídeo) seguem em historia/ */
const anima = (a: string, r: number, nome: string) => ({ src: `${MOV}${a}`, r, nome, video: true });

/* 11/12: seis linhas, como o usuário pediu, todas na largura inteira (a altura muda de linha para linha),
   e os acontecimentos em quatro quadrados num corpo só (Perspectivas sobre a imagem do Tempo, que sai).
   Os acontecimentos ficam parados: nos vídeos dos posts (8-mockups), "Linguagens." sai menor que os pares */
const HISTORIA: FileiraBoard[] = [
  { itens: [anima("totem-abaixo", 9 / 16, "Abaixo."), anima("post-chao", 0.8, "Antes da luz, a terra."), anima("story-escavacao", 9 / 16, "A sala nasce de uma escavação.")] },   // começa com o Abaixo (pedido do usuário)
  { itens: [anima("carrossel-nome", 2.4, "Teras. Tera. Terra.")] },
  { itens: [anima("post-sala-k", 0.8, "A imagem em escala arquitetônica."), anima("post-arquitetura", 0.8, "A arquitetura como matéria de criação."), anima("03-um-lugar", 0.8, "Um lugar para espetáculos que ainda não existem.")] },
  { itens: [anima("03-engenhosidade", 0.8, "Engenhosidade brasileira. Vocação global."), anima("03-regeneracao", 0.8, "Cultura como vetor de regeneração.")] },
  { itens: [anima("04-linguagens", 1, "Linguagens."), anima("04-sentidos", 1, "Sentidos."), anima("04-estados", 1, "Estados."), anima("04-perspectivas-1x1", 1, "Perspectivas.")] },
  { itens: [anima("04-programacao", 0.8, "Programação"), { src: "/sistema/site/grid/texto-tipo", r: 0.8, nome: "Espetáculos multidimensionais", video: true }, { src: "/sistema/site/grid/texto-emcima", r: 0.8, nome: "A programação do dia", video: true }] },
];

export function TelaHistoria({ pagina }: { num?: string; pagina: string }) {
  return (
    <>
      <Tela rotulo="A nossa história" pagina={pagina} cheia faixa>
        <Board fileiras={HISTORIA} />
      </Tela>
      {/* 11/12: sem a linguagem dos acontecimentos (pedido do usuário) */}
    </>
  );
}
