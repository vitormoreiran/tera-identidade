/* O tom do livro (11/12): o fundo da moldura e das aberturas muda por seção.
   Da Abertura até Imagem, Cal; de Aplicações ao Fechamento, Subsolo.
   A matéria é o gradiente da marca (Terra ao Ocre puxado para o Cimento), o mesmo
   dos botões da réplica (0-briefing-documentacao/interface-refinada-2026-12-11). */

import { LIVRO } from "@/lib/sistema/itens";

const ULTIMA_CLARA = LIVRO.findIndex(s => s.id === "imagem");

/* a seção tem fundo claro? */
export const secaoClara = (id?: string) => {
  const i = LIVRO.findIndex(s => s.id === id);
  return i >= 0 && i <= ULTIMA_CLARA;
};

export const MATERIA = "linear-gradient(100deg, #6E4A30 0%, color-mix(in srgb, #C7955D 72%, #B8B5AF) 100%)";

/* as cores da moldura, por tom: o fundo, a tinta (em r g b, para as transparências) e o texto apagado */
export const tomDaMoldura = (claro: boolean) => ({
  "--chao": claro ? "#F7F7F5" : "#0A0A0A",
  "--tinta": claro ? "10 10 10" : "247 247 245",
  "--apagado": claro ? "#77736C" : "#B8B5AF",
}) as React.CSSProperties;
