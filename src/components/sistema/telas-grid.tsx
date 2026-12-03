"use client";

/* O grid das peças com a logo oficial: as regras, os formatos, as composições
   e as aplicações. As peças são as do laboratório (comum/grid.js), montadas
   com os vetores oficiais e exportadas em imagem (pecas-oficiais.json);
   o grid só muda de assinatura: o u = H/6 da logo oficial é o mesmo. */

import { useEffect, useRef, useState } from "react";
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
                  <span className="uppercase tracking-[0.14em] text-branco/70">{p.t}</span>{p.s ? ` · ${p.s}` : ""}
                </p>
              </Revela>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export const REGRAS: [string, string, string][] = [
  ["Módulo", "u = H/6", "o traço do Téra; o lado menor da peça tem 54u (nas finas, a altura tem 18u)"],
  ["Margem", "3u", "em volta de tudo; só a imagem passa dela e sangra até a borda"],
  ["Campo", "6u", "a altura do Téra e o quadrado da matriz; só inteiros: 8 no lado menor, contados de baixo e da esquerda; o que sobra vira margem"],
  ["Vão", "3u", "entre a logo, o título, o texto dele e a régua; da imagem à logo, 3u ou mais"],
  ["Pé", "6u", "do bloco do título ao serviço, ou ao texto do comunicado, um campo inteiro"],
  ["Logo", "Téra de 6u · 12u", "6u nas peças com informação; 12u quando a logo é a peça"],
  ["Título", "2u · 3u · 4u · 6u", "Gantari em caixa baixa, medida na altura da maiúscula, entrelinha de 1½; a linha não passa da largura útil"],
  ["Texto", "1u · ¾u", "Wix Madefor Text, entrelinha de 1½u no serviço e de 2u no texto longo; rótulos com ¾u"],
  ["Régua", "2u", "as marcas na mesma altura, da esquerda para a direita, no pé"],
  ["Lado", "à esquerda", "tudo se apoia na margem esquerda; só a assinatura fica no centro"],
  ["Cor", "preto e branco", "a logo preta sobre claro e branca sobre escuro ou sobre a imagem, com véu"],
];

const grupo = (c: string, g?: string) => P.filter(p => p.c === c && (g === undefined || p.g === g));

/* a construção: o cartaz da série A montado passo a passo, com a medida de cada
   passo em vermelho. As imagens saem de scripts/pecas-do-grid,
   todas com a mesma moldura: uma vai sobre a outra e a peça se monta. Quando a
   tela aparece, os passos andam sozinhos; um clique escolhe o passo e para. */
export const PASSOS: [string, string, string][] = [
  ["O módulo", "54u", "O lado menor tem 54u. Num cartaz de 1000 mm, u vale 18,5 mm."],
  ["A margem", "3u", "3u em volta de tudo."],
  ["Os campos", "6u", "Campos de 6u, a altura do Téra: só inteiros, 8 no lado menor, contados da margem de baixo. A sobra vira margem."],
  ["A régua", "2u", "As marcas com 2u, apoiadas na margem de baixo, da esquerda para a direita."],
  ["O serviço", "3u", "A um vão (3u) da régua; texto de 1u, rótulos de ¾u."],
  ["O título", "6u · 3u", "A data fica a um campo inteiro (6u) do serviço: é o pé. O título, a 3u da data, com 3u de altura, em caixa baixa."],
  ["A logo", "3u · 6u", "A um vão (3u) do título, na margem esquerda, com o Téra de 6u: a altura de um campo."],
  ["A imagem", "3u ou mais", "Fica com o que sobra: sangra até a borda e para na linha do grid que deixa 3u ou mais até a logo."],
  ["A peça", "", "O grid sai; as medidas ficam."],
];
const PASSO = (i: number) => `/sistema/oficial/construcao/passo-${String(i + 1).padStart(2, "0")}.jpg`;

export function TelaConstrucao({ num, pagina }: { num?: string; pagina: string }) {
  const [k, setK] = useState(0);
  const [solto, setSolto] = useState(true);
  const [visivel, setVisivel] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!solto || !visivel || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // o último passo (a peça pronta) fica mais tempo antes de recomeçar
    const t = setTimeout(() => setK(v => (v + 1) % PASSOS.length), k === PASSOS.length - 1 ? 4200 : 2400);
    return () => clearTimeout(t);
  }, [k, solto, visivel]);
  const escolher = (i: number) => { setSolto(false); setK(i); };
  return (
    <Tela num={num} rotulo="A construção" pagina={pagina} claro>
      <div ref={ref} className="grid w-full max-w-[1320px] items-center gap-10 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-12">
        {/* as imagens, uma sobre a outra: a do passo aparece por cima das de antes */}
        <div className="relative mx-auto w-full max-w-[min(100%,calc((100vh-170px)*1428/1503))]" style={{ aspectRatio: "1428 / 1503" }}>
          {PASSOS.map(([t], i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={t} src={PASSO(i)} alt={i === k ? `A construção, passo ${i + 1}: ${t}` : ""} aria-hidden={i !== k}
              className={`absolute inset-0 h-full w-full mix-blend-multiply transition-opacity duration-500 ease-out motion-reduce:transition-none ${i === k ? "opacity-100" : "opacity-0"}`} />
          ))}
        </div>
        <div>
          <p className="mb-8 font-univers text-[17px] font-light leading-relaxed text-preto/70 [text-wrap:balance] md:text-[19px]">
            Uma peça montada passo a passo: o módulo, a margem e os campos; depois as partes, de baixo para cima, cada uma a uma medida da anterior. A imagem fica com o que sobra e para numa linha do grid.
          </p>
          <ol className="border-b border-preto/12">
            {PASSOS.map(([t, m, s], i) => (
              <li key={t} className="border-t border-preto/12">
                <button type="button" onClick={() => escolher(i)} aria-current={i === k ? "step" : undefined}
                  className="grid w-full grid-cols-[2.2em_1fr_auto] items-baseline gap-x-3 py-2.5 text-left font-univers">
                  <span className={`text-[12px] tabular-nums ${i === k ? "text-[#e5352b]" : "text-preto/45"}`}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={`text-[16px] md:text-[17px] ${i === k ? "text-preto" : "text-preto/55"}`}>{t}</span>
                  <span className={`text-[12px] uppercase tracking-[0.14em] ${i === k ? "text-[#e5352b]" : "text-preto/45"}`}>{m}</span>
                  {i === k && <span className="col-start-2 col-end-4 pt-1.5 text-[14px] font-light leading-snug text-preto/70 md:text-[15px]">{s}</span>}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Tela>
  );
}

export const TELAS_GRID: Record<string, () => React.ReactNode> = {
  /* 19 · a construção de uma peça */
  "19": () => (
    <>
      <TelaConstrucao num="01" pagina="19" />
    </>
  ),

  /* 20 · as regras do grid */
  "20": () => (
    <>
      <Tela num="01" rotulo="As regras" pagina="20">
        <div className="w-full max-w-[1180px] border-b border-white/10">
          {REGRAS.map(([o, m, r], k) => (
            <Revela key={o} atraso={k * 50}>
              <div className="grid grid-cols-[110px_1fr] gap-x-6 gap-y-1 border-t border-white/10 py-3.5 md:grid-cols-[150px_200px_1fr]">
                <span className="font-univers text-[16px] font-light text-branco md:text-[18px]">{o}</span>
                <span className="font-univers text-[12px] uppercase tracking-[0.14em] text-branco/65 md:pt-1.5">{m}</span>
                <span className="col-span-2 font-univers text-[14px] font-light leading-snug text-branco/60 md:col-span-1 md:text-[15px]">{r}</span>
              </div>
            </Revela>
          ))}
        </div>
      </Tela>
    </>
  ),

  /* 21 · os formatos: o grid em cada um */
  "21": () => (
    <>
      <Tela num="01" rotulo="Os formatos" pagina="21">
        <div className="w-full max-w-[1400px]">
          <Revela><p className={`${frase} mb-14 text-center text-[28px] leading-[1.15] md:text-[44px]`}>Margem de 3u e, por dentro, só campos inteiros de 6u: a altura do Téra.</p></Revela>
          <Grupo pecas={grupo("formatos")} alvo={4.2} />
        </div>
      </Tela>
    </>
  ),

  /* 22 · as composições */
  "22": () => (
    <>
      {[["Sobre a imagem", "A imagem cheia, com um véu no pé; a logo em branco no alto, o título de 4u e o serviço embaixo."],
        ["Evento", "A imagem em cima; a logo, o título de 3u, a data e o serviço, montados de baixo para cima."],
        ["Tipografia", "Sem imagem: a logo no alto e o título de 6u embaixo, com uma linha de texto."],
        ["Comunicado", "Para textos longos, em pé: uma faixa de imagem, o título de 4u e o texto, com o rótulo em 2 campos e o texto em 6."],
        ["Programação", "Uma linha a cada campo e meio: o dia em 2 campos, o nome de 2u no resto."],
        ["Assinatura", "Só a logo, com o Téra de 12u, no centro: abre e fecha sequências, telas em repouso."]].map(([g, s], k) => (
        <Tela key={g} num={String(k + 1).padStart(2, "0")} rotulo={`As composições · ${g}`} pagina="22">
          <div className="w-full max-w-[1400px]">
            <Revela><p className="mx-auto mb-12 max-w-[760px] text-center font-univers text-[17px] font-light leading-relaxed text-branco/60 [text-wrap:balance] md:text-[20px]">{s}</p></Revela>
            <Grupo pecas={grupo("composicoes", g)} alvo={3.4} />
          </div>
        </Tela>
      ))}
    </>
  ),

  /* 30 · as aplicações: as peças do grid, por família */
  "30": () => (
    <>
      {[["Digital", 4.2], ["Impresso", 4.4], ["Espaço", 4.6], ["Institucional", 4.6]].map(([g, alvo], k) => (
        <Tela key={g as string} num={String(k + 1).padStart(2, "0")} rotulo={`Aplicações · ${g}`} pagina="30">
          <div className="w-full max-w-[1400px]">
            <Grupo pecas={grupo("aplicacoes", g as string)} alvo={alvo as number} />
          </div>
        </Tela>
      ))}
    </>
  ),
};
