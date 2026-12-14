"use client";

/* 11/12: nas seções claras do livro, a logo em movimento usa a versão própria sobre o Cal, em 1080
   (public/media/movimento-logo-1080, feita por scripts/logo-1080/duas.py), no lugar do vídeo preto invertido.
   SecaoCorpo diz se a seção é clara; VideoVisivel troca o endereço quando há a versão Cal. */
import { createContext, useContext } from "react";

export const TomClaro = createContext(false);

const ML = "/media/movimento-logo/tera-bradesco_logo-movimento_", MO = "/media/movimento-oficial/tera-bradesco_movimento_";
// a p. 10 segue um padrão: o 16:9 com a logo horizontal, o 9:16 com a vertical; os que não seguem nos arquivos têm a versão própria
const CAL = (nome: string, fmt: string) => `/media/movimento-logo-1080/tera-bradesco_logo-movimento_${nome}_cal_${fmt}.mp4`;
const VERSAO_CAL: Record<string, string> = {};
for (const [src, nome, fmt] of [
  [`${ML}assinatura_16x9.mp4`, "assinatura", "16x9"], [`${ML}assinatura_9x16.mp4`, "assinatura_vertical", "9x16"],
  [`${MO}aparecimento-horizontal_16x9.mp4`, "aparecimento", "16x9"], [`${MO}aparecimento-vertical_9x16.mp4`, "aparecimento", "9x16"],
  [`${ML}desdobra_16x9.mp4`, "desdobra", "16x9"], [`${ML}desdobra_9x16.mp4`, "desdobra", "9x16"],
  [`${MO}acento-abre_16x9.mp4`, "acento", "16x9"], [`${MO}acento-abre_9x16.mp4`, "acento_vertical", "9x16"],
  [`${ML}luz_16x9.mp4`, "luz", "16x9"], [`${ML}luz_9x16.mp4`, "luz", "9x16"],
  [`${MO}logo-pelo-espaco_16x9.mp4`, "logo-pelo-espaco", "16x9"], [`${MO}logo-pelo-espaco_9x16.mp4`, "logo-pelo-espaco_vertical", "9x16"],
  [`${ML}revelacao_16x9.mp4`, "revelacao", "16x9"], [`${ML}revelacao_9x16.mp4`, "revelacao_vertical", "9x16"],
]) VERSAO_CAL[src] = CAL(nome, fmt);

export function useVideoDoTom(src: string) {
  const claro = useContext(TomClaro);
  return (claro && VERSAO_CAL[src]) || src;
}
