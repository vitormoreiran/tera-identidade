"use client";

/* O grid das peças com a logo oficial: as regras, os formatos, as composições
   e as aplicações. As peças são as do laboratório (comum/grid.js), montadas
   com os vetores oficiais e exportadas em imagem (pecas-oficiais.json);
   o grid só muda de assinatura: o u = H/6 da logo oficial é o mesmo. */

import { Revela, Tela } from "./leitura";
import PECAS from "@/lib/sistema/pecas-oficiais.json";

type Peca = { a: string; c: string; g: string; t: string; s: string; W: number; H: number };
const P = PECAS as Peca[];
const DIR = "/sistema/oficial/pecas/";
const frase = "font-univers font-light tracking-[-0.022em] [text-wrap:balance]";

/* as fileiras: as peças em grupos cuja soma das proporções fica perto de `alvo` */
function fileiras(ps: Peca[], alvo: number) {
  const out: Peca[][] = [];
  let atual: Peca[] = [], soma = 0;
  for (const p of ps) {
    const r = p.W / p.H;
    if (atual.length && soma + r > alvo * 1.15) { out.push(atual); atual = []; soma = 0; }
    atual.push(p); soma += r;
  }
  if (atual.length) out.push(atual);
  return out;
}
/* as peças em fileiras de mesma altura: cada uma cresce na proporção dela */
function Grupo({ pecas, alvo = 3.2 }: { pecas: Peca[]; alvo?: number }) {
  return (
    <div className="flex w-full flex-col gap-10">
      {fileiras(pecas, alvo).map((f, i) => (
        // a fileira não passa de ~34% da altura da tela: com poucas peças ela não cresce demais
        <div key={i} className="mx-auto flex w-full items-start gap-3 md:gap-5" style={{ maxWidth: `calc(${f.reduce((a, p) => a + p.W / p.H, 0).toFixed(3)} * 34vh + ${(f.length - 1) * 20}px)` }}>
          {f.map((p, k) => (
            <div key={p.a} className="min-w-0" style={{ flex: `${p.W / p.H} 1 0` }}>
              <Revela atraso={k * 90}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={DIR + p.a} alt={`${p.t}${p.s ? `, ${p.s}` : ""}`} loading="lazy" className="block h-auto w-full" style={{ aspectRatio: `${p.W} / ${p.H}` }} />
                <p className="mt-3 font-univers text-[11px] leading-snug text-branco/45">
                  <span className="uppercase tracking-[0.18em] text-branco/70">{p.t}</span>{p.s ? ` · ${p.s}` : ""}
                </p>
              </Revela>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

const REGRAS: [string, string, string][] = [
  ["Módulo", "u = H/6", "o traço do Téra; o lado menor da peça tem 54u (nas finas, a altura tem 18u)"],
  ["Margem", "3u", "em volta de tudo; só a imagem passa dela e sangra até a borda"],
  ["Campo", "6u", "a altura do Téra e o quadrado da matriz; 8 no lado menor, contados da margem de baixo; a sobra fica em cima, com a imagem"],
  ["Vão", "3u", "entre a imagem, a logo, o título, o serviço e a régua"],
  ["Pé", "6u", "o serviço e a régua ficam a um campo inteiro do título"],
  ["Logo", "Téra de 6u · 12u", "6u nas peças com informação; 12u quando a logo é a peça"],
  ["Título", "caixa-alta de 2u", "Mundial, entrelinha de 3u; a linha mais longa não passa da largura útil"],
  ["Texto", "caixa-alta de 1u", "Indivisible, entrelinha de 1½u; rótulos com ¾u"],
  ["Régua", "2u", "as marcas na mesma altura, de margem a margem, no pé"],
  ["Cor", "preto e branco", "a logo preta sobre claro e branca sobre escuro ou sobre a imagem, com véu"],
];

const grupo = (c: string, g?: string) => P.filter(p => p.c === c && (g === undefined || p.g === g));

export const TELAS_GRID: Record<string, () => React.ReactNode> = {
  /* 21 · o grid nos formatos */
  "21": () => (
    <>
      <Tela num="01" rotulo="As regras" pagina="21">
        <div className="w-full max-w-[1180px] border-b border-white/10">
          {REGRAS.map(([o, m, r], k) => (
            <Revela key={o} atraso={k * 50}>
              <div className="grid grid-cols-[110px_1fr] gap-x-6 gap-y-1 border-t border-white/10 py-3.5 md:grid-cols-[150px_200px_1fr]">
                <span className="font-univers text-[16px] font-light text-branco md:text-[18px]">{o}</span>
                <span className="font-univers text-[11px] uppercase tracking-[0.18em] text-branco/50 md:pt-1.5">{m}</span>
                <span className="col-span-2 font-univers text-[14px] font-light leading-snug text-branco/60 md:col-span-1 md:text-[15px]">{r}</span>
              </div>
            </Revela>
          ))}
        </div>
      </Tela>
      <Tela num="02" rotulo="O grid nos formatos" pagina="21">
        <div className="w-full max-w-[1400px]">
          <Revela><p className={`${frase} mb-14 text-center text-[28px] leading-[1.15] md:text-[44px]`}>Margem de 3u e, por dentro, campos de 6u: a altura do Téra.</p></Revela>
          <Grupo pecas={grupo("formatos")} alvo={4.2} />
        </div>
      </Tela>
    </>
  ),

  /* 22 · as composições e as aplicações */
  "22": () => (
    <>
      {[["Evento", "A imagem em cima; a logo, o título e o serviço embaixo, de baixo para cima."],
        ["Sobre a imagem", "A imagem cheia, com um véu no pé; a logo em branco, o título e a data à esquerda."],
        ["Tipografia", "Sem imagem: a logo no alto, o título grande e a data embaixo."],
        ["Assinatura", "Só a logo, com o Téra de 12u, no centro: abre e fecha sequências, telas em repouso."]].map(([g, s], k) => (
        <Tela key={g} num={String(k + 1).padStart(2, "0")} rotulo={`As composições · ${g}`} pagina="22">
          <div className="w-full max-w-[1400px]">
            <Revela><p className="mx-auto mb-12 max-w-[760px] text-center font-univers text-[17px] font-light leading-relaxed text-branco/60 [text-wrap:balance] md:text-[20px]">{s}</p></Revela>
            <Grupo pecas={grupo("possibilidades", g)} alvo={3.4} />
          </div>
        </Tela>
      ))}
      {[["Digital", 4.2], ["Impresso", 4.4], ["Espaço", 4.6], ["Institucional", 4.6]].map(([g, alvo], k) => (
        <Tela key={g as string} num={String(k + 5).padStart(2, "0")} rotulo={`As aplicações · ${g}`} pagina="22">
          <div className="w-full max-w-[1400px]">
            <Grupo pecas={grupo("aplicacoes", g as string)} alvo={alvo as number} />
          </div>
        </Tela>
      ))}
    </>
  ),
};
