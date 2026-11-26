"use client";

/* As folhas do brand book, diagramadas no formato do livro: A4 deitado
   (297 × 210 mm), desenhadas em 1188 × 840 px e escaladas para a largura da
   tela. A tipografia é a do sistema (Mundial e Indivisible, do kit Adobe do
   laboratório); a logo é a oficial, nos arquivos recebidos. */

import { useEffect, useRef, useState } from "react";
import { SECOES, paginasDe } from "@/lib/sistema/itens";

const FW = 1188, FH = 840;          // a folha, em px de desenho (4 px por mm)
const M = 64;                       // a margem
const MUNDIAL = '"mundial", system-ui, sans-serif';
const INDIV = '"indivisible", system-ui, sans-serif';
const LOGO = "/brand/oficial/tera-bradesco_logo_";

/* a folha: desenhada no tamanho fixo e escalada para caber na largura */
function Folha({ n, fundo = "#0a0a0a", tinta = "#f7f7f5", rodapeX = M, children }: { n?: string; fundo?: string; tinta?: string; rodapeX?: number; children: React.ReactNode }) {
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
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: FW, height: FH, transform: `scale(${k})`, background: fundo, color: tinta, fontFamily: MUNDIAL }}>
        {children}
        {n && (
          <div className="absolute flex justify-between" style={{ left: rodapeX, right: M, bottom: 34, fontFamily: INDIV, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", opacity: 0.5 }}>
            <span>Téra Bradesco · Brand book</span><span>{n}</span>
          </div>
        )}
      </div>
    </div>
  );
}

const rotulo = (s: string, extra: React.CSSProperties = {}) => (
  <p style={{ fontFamily: INDIV, fontSize: 12, letterSpacing: "0.16em", textTransform: "uppercase", opacity: 0.55, ...extra }}>{s}</p>
);

/* p. 1 · a capa: a sala, a logo oficial */
function Capa() {
  return (
    <Folha>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/capa-sala.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(10,10,10,.55) 0%, rgba(10,10,10,.25) 45%, rgba(10,10,10,.85) 100%)" }} />
      <div className="absolute flex justify-between" style={{ left: M, right: M, top: 52 }}>
        {rotulo("Brand book · identidade visual")}
        {rotulo("2026")}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${LOGO}horizontal_branco.svg`} alt="Téra Bradesco" className="absolute" style={{ left: M, bottom: 96, width: 560 }} />
      <p className="absolute" style={{ right: M, bottom: 100, fontFamily: INDIV, fontSize: 13, letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.7, textAlign: "right", lineHeight: 1.6 }}>
        Espetáculos multidimensionais<br />Cidade Matarazzo · São Paulo
      </p>
    </Folha>
  );
}

/* p. 2 · o sumário */
function Sumario() {
  return (
    <Folha n="2">
      <div className="absolute" style={{ left: M, top: 64 }}>
        {rotulo("Sumário")}
        <p style={{ marginTop: 20, fontSize: 64, fontWeight: 300, lineHeight: 1, letterSpacing: "-0.02em" }}>Da matéria à luz</p>
      </div>
      <div className="absolute grid" style={{ left: M, right: M, top: 260, gridTemplateColumns: "1fr 1fr 1fr 1fr", columnGap: 32, rowGap: 40 }}>
        {SECOES.map((s, i) => (
          <div key={s.id} style={{ borderTop: "1px solid rgba(247,247,245,.25)", paddingTop: 14 }}>
            <p style={{ fontFamily: INDIV, fontSize: 11, letterSpacing: "0.12em", opacity: 0.5 }}>{String(i + 1).padStart(2, "0")} · {paginasDe(s)}</p>
            <p style={{ marginTop: 8, fontSize: 22, fontWeight: 300 }}>{s.nome}</p>
            <ul style={{ marginTop: 10, fontFamily: INDIV, fontSize: 12, lineHeight: 1.7, opacity: 0.6 }}>
              {s.paginas.map(p => <li key={p.n}>{p.titulo}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </Folha>
  );
}

/* p. 3 · o conceito: o fluxograma da Entrega 1 condensado e a fusão */
const ESTAGIOS = [
  { no: "01", tt: "O nome", tx: "Terra, Teras, Tera. O nome já diz o que o lugar é: extraordinário, enorme, nascido do chão." },
  { no: "02", tt: "A obra", tx: "O subsolo foi escavado; os pilares ficaram de pé. A terra saiu. No lugar dela, entrou luz." },
  { no: "03", tt: "A categoria", tx: "Espetáculo multidimensional: o ato de olhar e a capacidade de mudar de estado." },
  { no: "04", tt: "O conceito", tx: "Pedra, mineral, cristal, chip, imagem, luz. Da matéria à luz — e da luz à matéria." },
];
function Conceito() {
  return (
    <Folha n="3" rodapeX={396 + M}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/mood-materia-r0-03.jpeg" alt="O geodo: pedra bruta por fora, cristal por dentro" className="absolute object-cover" style={{ left: 0, top: 0, width: 396, height: FH }} />
      <div className="absolute" style={{ left: 396 + M, right: M, top: 64 }}>
        {rotulo("O conceito")}
        <p style={{ marginTop: 18, fontSize: 60, fontWeight: 300, lineHeight: 1.02, letterSpacing: "-0.02em" }}>Da matéria à luz</p>
        <p style={{ marginTop: 14, fontSize: 19, fontWeight: 300, opacity: 0.75 }}>Onde havia terra, hoje há luz.</p>
        <div className="grid" style={{ marginTop: 44, gridTemplateColumns: "1fr 1fr", columnGap: 36, rowGap: 30 }}>
          {ESTAGIOS.map(e => (
            <div key={e.no} style={{ borderTop: "1px solid rgba(247,247,245,.25)", paddingTop: 12 }}>
              <p style={{ fontFamily: INDIV, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", opacity: 0.5 }}>{e.no} · {e.tt}</p>
              <p style={{ marginTop: 8, fontSize: 15, lineHeight: 1.45, fontWeight: 300, opacity: 0.85 }}>{e.tx}</p>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 44, borderTop: "1px solid rgba(247,247,245,.6)", paddingTop: 16 }}>
          <p style={{ fontFamily: INDIV, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", opacity: 0.5 }}>05 · A fusão</p>
          <p style={{ marginTop: 10, fontSize: 22, lineHeight: 1.3, fontWeight: 300 }}>
            A sala é uma matriz de quadrados vista de um ponto só. A marca é essa matriz vista de frente: a matéria dá a estrutura, a luz dá a cor.
          </p>
        </div>
      </div>
    </Folha>
  );
}

/* p. 4 · o manifesto (o segundo parágrafo, revisto para a fusão, em rascunho) */
function Manifesto() {
  return (
    <Folha n="4" fundo="#f7f7f5" tinta="#0a0a0a">
      <div className="absolute" style={{ left: M, top: 64, width: 760 }}>
        {rotulo("Manifesto")}
        <p style={{ marginTop: 26, fontSize: 56, fontWeight: 300, lineHeight: 1.05, letterSpacing: "-0.02em" }}>Uma identidade para espetáculos que ainda não existem.</p>
      </div>
      <div className="absolute grid" style={{ left: M, right: M, bottom: 110, gridTemplateColumns: "1fr 1fr", columnGap: 48, fontSize: 17, lineHeight: 1.55, fontWeight: 300, opacity: 0.8 }}>
        <p>
          Téra nasce para receber artistas, linguagens e obras de diferentes naturezas. Por isso, sua identidade não define uma
          estética fechada: estabelece um sistema reconhecível, capaz de se transformar a cada espetáculo.
        </p>
        <p>
          Esse sistema junta as duas palavras do conceito. A matéria vem da arquitetura: as grades que revestem a sala, o formato
          e os ângulos dos painéis de LED, a terra que ficou nos pilares — o módulo que dá a estrutura. A luz vem do que acontece
          dentro dela: a obra que muda a cada espetáculo e dá a cor de cada peça.
        </p>
      </div>
    </Folha>
  );
}

export const FOLHAS: Record<string, { titulo: string; nota?: string; render: () => React.ReactNode }> = {
  capa: { titulo: "Capa", render: () => <Capa /> },
  sumario: { titulo: "Sumário", render: () => <Sumario /> },
  conceito: { titulo: "O conceito", nota: "O fluxograma da Entrega 1, condensado em quatro estágios, e a fusão da Entrega 2 como fecho.", render: () => <Conceito /> },
  manifesto: { titulo: "O manifesto", nota: "O primeiro parágrafo é o aprovado. O segundo é um rascunho revisto para a fusão (no lugar de “dois caminhos”), para validar.", render: () => <Manifesto /> },
};

/* o kit de fontes do sistema, uma vez por página */
export function FontesDoSistema() {
  return <link rel="stylesheet" href="https://use.typekit.net/zwi6dkh.css" />;
}
