"use client";

/* As folhas do brand book, na linguagem das Entregas 1 e 2, finalizada: 16:9
   (desenhadas em 1920 × 1080 e escaladas para a largura da tela), fundo preto
   e uma folha branca (o manifesto), a Univers leve nos títulos e no texto, os
   rótulos em caixa-alta com entreletra larga, número e fio, as composições
   centradas com a imagem grande. A logo é a oficial, nos arquivos recebidos.
   Os textos são os aprovados nas entregas. */

import { useEffect, useRef, useState } from "react";
import { SECOES, paginasDe } from "@/lib/sistema/itens";

const FW = 1920, FH = 1080;
const MX = 128;                                   // a margem lateral (a do SHELL do deck, na escala da folha)
const UNIVERS = "var(--font-univers), 'Helvetica Neue', Arial, sans-serif";
const LOGO = "/brand/oficial/tera-bradesco_logo_";
const PRETO = "#0a0a0a", BRANCO = "#f7f7f5";

function Folha({ n, fundo = PRETO, tinta = BRANCO, children }: { n?: string; fundo?: string; tinta?: string; children: React.ReactNode }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const medir = () => setK(el.clientWidth / FW);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={caixa} className="relative w-full overflow-hidden shadow-[0_0_0_1px_rgba(255,255,255,.08)]" style={{ aspectRatio: `${FW} / ${FH}` }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: FW, height: FH, transform: `scale(${k})`, background: fundo, color: tinta, fontFamily: UNIVERS }}>
        {children}
        {n && (
          <div className="absolute flex items-center justify-between" style={{ left: MX, right: MX, bottom: 56, ...rotuloEstilo(13), opacity: 0.4 }}>
            <span>Téra Bradesco · Brand book</span><span>{n}</span>
          </div>
        )}
      </div>
    </div>
  );
}

const rotuloEstilo = (tam = 14): React.CSSProperties => ({ fontFamily: UNIVERS, fontSize: tam, letterSpacing: "0.28em", textTransform: "uppercase" });

/* o cabeçalho de seção do deck: o número, o fio e o rótulo */
function Cabeca({ num, kicker, tinta = BRANCO, estilo }: { num: string; kicker: string; tinta?: string; estilo?: React.CSSProperties }) {
  return (
    <div className="absolute flex items-center" style={{ left: MX, top: 112, gap: 22, color: tinta, ...estilo }}>
      <span style={{ fontSize: 16, opacity: 0.4 }}>{num}</span>
      <span style={{ width: 52, height: 1, background: tinta, opacity: 0.3 }} />
      <span style={{ ...rotuloEstilo(14), opacity: 0.5 }}>{kicker}</span>
    </div>
  );
}

/* p. 1 · a capa: a sala, com os véus da capa da Entrega 1, e a logo oficial no centro */
function Capa() {
  return (
    <Folha>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/capa-sala.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0" style={{ background: "rgba(10,10,10,.42)" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(0deg, rgba(10,10,10,.8) 0%, rgba(10,10,10,.15) 50%, rgba(10,10,10,.5) 100%)" }} />
      <p className="absolute text-center" style={{ left: 0, right: 0, top: 112, ...rotuloEstilo(15), opacity: 0.6 }}>Brand book</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${LOGO}vertical_branco.svg`} alt="Téra Bradesco" className="absolute" style={{ left: "50%", top: "50%", width: 560, transform: "translate(-50%, -54%)" }} />
      <p className="absolute text-center" style={{ left: 0, right: 0, bottom: 112, ...rotuloEstilo(13), opacity: 0.55 }}>Identidade visual · 2026</p>
    </Folha>
  );
}

/* p. 2 · o sumário */
function Sumario() {
  return (
    <Folha n="2">
      <Cabeca num="02" kicker="Sumário" />
      <p className="absolute" style={{ left: MX, top: 190, fontSize: 96, fontWeight: 300, lineHeight: 1, letterSpacing: "-0.025em" }}>Da matéria à luz.</p>
      <div className="absolute grid" style={{ left: MX, right: MX, top: 470, gridTemplateColumns: "repeat(4, 1fr)", columnGap: 48, rowGap: 120 }}>
        {SECOES.map((s, i) => (
          <div key={s.id} style={{ borderTop: "1px solid rgba(247,247,245,.18)", paddingTop: 22 }}>
            <div className="flex items-baseline justify-between">
              <span style={{ fontSize: 15, opacity: 0.4 }}>{String(i + 1).padStart(2, "0")}</span>
              <span style={{ ...rotuloEstilo(12), opacity: 0.4 }}>{paginasDe(s).replace("p. ", "")}</span>
            </div>
            <p style={{ marginTop: 18, fontSize: 46, fontWeight: 300, lineHeight: 1.05, letterSpacing: "-0.015em" }}>{s.nome}</p>
          </div>
        ))}
      </div>
    </Folha>
  );
}

/* p. 3 · o conceito: o geodo, como no conceito central da Entrega 1 */
function Conceito() {
  return (
    <Folha n="3">
      <Cabeca num="03" kicker="O conceito" />
      <figure className="absolute overflow-hidden" style={{ left: "50%", top: 190, width: 1240, height: 698, transform: "translateX(-50%)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/mood-materia-r0-03.jpeg" alt="O geodo: a pedra bruta por fora, o cristal que emite luz por dentro" className="h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(10,10,10,.1) 0%, rgba(10,10,10,.15) 50%, rgba(10,10,10,.6) 100%)" }} />
        <figcaption className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <p style={{ fontSize: 112, fontWeight: 300, lineHeight: 1, letterSpacing: "-0.025em", textShadow: "0 2px 24px rgba(0,0,0,.55)" }}>Da matéria à luz</p>
          <p style={{ marginTop: 28, fontSize: 32, fontWeight: 300, opacity: 0.92, textShadow: "0 2px 18px rgba(0,0,0,.6)" }}>Onde havia terra, hoje há luz.</p>
        </figcaption>
      </figure>
    </Folha>
  );
}

/* p. 4 · a tese e o percurso */
const PERCURSO = ["Terra vira cristal.", "Cristal vira circuito.", "Circuito controla cristal.", "Cristal emite luz.", "Luz encontra o corpo."];
function Tese() {
  return (
    <Folha n="4">
      <Cabeca num="04" kicker="A tese" />
      <p className="absolute" style={{ left: MX, top: 300, width: 860, fontSize: 64, fontWeight: 300, lineHeight: 1.12, letterSpacing: "-0.02em" }}>
        A tecnologia não é o oposto da natureza. É a natureza reorganizada pela inteligência.
      </p>
      <ol className="absolute flex flex-col items-center" style={{ right: MX + 80, top: 250, width: 520 }}>
        {PERCURSO.map((l, i) => (
          <li key={l} className="flex flex-col items-center">
            {i > 0 && <span style={{ width: 1, height: 44, background: "rgba(247,247,245,.22)" }} />}
            <span style={{ padding: "10px 0", fontSize: 34, fontWeight: 300 }}>{l}</span>
          </li>
        ))}
      </ol>
      <div className="absolute flex items-center" style={{ left: MX, bottom: 150, gap: 28, ...rotuloEstilo(14), opacity: 0.55 }}>
        <span>Da matéria à luz</span><span style={{ letterSpacing: 0, opacity: 0.6 }}>⇄</span><span>Da luz à matéria</span>
      </div>
    </Folha>
  );
}

/* p. 5 · o fluxograma e a fusão: os estágios da Entrega 1 e os fechos */
const ESTAGIOS = [
  { no: "01", tt: "O nome", tx: "Terra, Teras, Tera. O nome já diz o que o lugar é: extraordinário, enorme, nascido do chão." },
  { no: "02", tt: "A obra", tx: "O subsolo foi escavado; os pilares ficaram de pé. A terra saiu. No lugar dela, entrou luz." },
  { no: "03", tt: "A categoria", tx: "Espetáculo multidimensional. A categoria já é sobre mudar de estado — e sobre o ato de olhar." },
  { no: "04", tt: "O conceito", tx: "Pedra, mineral, elemento, cristal, chip, imagem, luz. Da matéria à luz, e da luz à matéria." },
];
function Fluxograma() {
  return (
    <Folha n="5">
      <Cabeca num="05" kicker="A construção do conceito" />
      <div className="absolute grid" style={{ left: MX, right: MX, top: 250, gridTemplateColumns: "repeat(4, 1fr)", columnGap: 56 }}>
        {ESTAGIOS.map(e => (
          <div key={e.no} style={{ borderTop: "1px solid rgba(247,247,245,.22)", paddingTop: 24 }}>
            <p style={{ ...rotuloEstilo(13), opacity: 0.5 }}>{e.no} · {e.tt}</p>
            <p style={{ marginTop: 22, fontSize: 30, fontWeight: 300, lineHeight: 1.32, opacity: 0.88 }}>{e.tx}</p>
          </div>
        ))}
      </div>
      <div className="absolute" style={{ left: MX, right: MX, top: 610, borderTop: "1px solid rgba(247,247,245,.5)", paddingTop: 40 }}>
        <p style={{ ...rotuloEstilo(13), opacity: 0.5 }}>A fusão</p>
        <div className="grid" style={{ marginTop: 24, gridTemplateColumns: "1fr 1fr", columnGap: 96 }}>
          <p style={{ fontSize: 60, fontWeight: 300, lineHeight: 1.1, letterSpacing: "-0.02em" }}>Matéria é a moldura.<br />Luz é o que a preenche.</p>
          <p style={{ fontSize: 32, fontWeight: 300, lineHeight: 1.4, opacity: 0.8 }}>
            A sala é uma matriz de quadrados vista de um ponto só. A marca é essa matriz vista de frente.
          </p>
        </div>
      </div>
    </Folha>
  );
}

/* p. 6 · o manifesto: a única folha branca, como na Entrega 1 */
function Manifesto() {
  return (
    <Folha n="6" fundo={BRANCO} tinta={PRETO}>
      <Cabeca num="06" kicker="Manifesto" tinta={PRETO} />
      <p className="absolute" style={{ left: MX, top: 220, width: 1240, fontSize: 112, fontWeight: 300, lineHeight: 1.04, letterSpacing: "-0.025em" }}>
        Uma identidade para espetáculos que ainda não existem.
      </p>
      <div className="absolute grid" style={{ left: MX, width: 1240, top: 660, gridTemplateColumns: "1fr 1fr", columnGap: 72, fontSize: 25, lineHeight: 1.55, opacity: 0.72 }}>
        <p>
          Téra nasce para receber artistas, linguagens e obras de diferentes naturezas. Por isso, sua identidade não define uma
          estética fechada: estabelece um sistema reconhecível, capaz de se transformar a cada espetáculo.
        </p>
        <p>
          Esse sistema junta as duas palavras do conceito. Matéria vem da arquitetura: as grades que revestem a sala, o formato e
          os ângulos dos painéis de LED, a terra que ficou nos pilares. Luz vem do que acontece dentro dela: a obra que muda a cada
          espetáculo.
        </p>
      </div>
    </Folha>
  );
}

export const FOLHAS: Record<string, { titulo: string; nota?: string; render: () => React.ReactNode }> = {
  capa: { titulo: "Capa", render: () => <Capa /> },
  sumario: { titulo: "Sumário", render: () => <Sumario /> },
  conceito: { titulo: "O conceito", render: () => <Conceito /> },
  tese: { titulo: "A tese e o percurso", render: () => <Tese /> },
  fluxograma: { titulo: "O fluxograma e a fusão", nota: "Os quatro estágios do fluxograma da Entrega 1 e os fechos aprovados: “Matéria é a moldura. Luz é o que a preenche.” e a matriz da Entrega 2.", render: () => <Fluxograma /> },
  manifesto: { titulo: "O manifesto", nota: "O primeiro parágrafo é o aprovado. O segundo troca “dois caminhos” pela fusão e mantém as frases aprovadas: é o único texto para validar.", render: () => <Manifesto /> },
};

/* as fontes da folha são as do site (a Univers já vem do layout) */
export function FontesDoSistema() {
  return null;
}
