"use client";

/* As folhas do brand book, na linguagem das Entregas 1 e 2, finalizada: 16:9
   (desenhadas em 1920 × 1080 e escaladas para a largura da tela), fundo preto
   e uma folha branca (o manifesto), a Univers leve nos títulos e no texto, os
   rótulos em caixa-alta com entreletra larga, número e fio, as composições
   centradas com a imagem grande. A logo é a oficial, nos arquivos recebidos.
   Os textos são os aprovados nas entregas. */

import { useEffect, useRef, useState } from "react";
import { SECOES, paginasDe } from "@/lib/sistema/itens";
import { TIERS } from "@/lib/mindmap-data";

export const FW = 1920, FH = 1080;
export const MX = 128;                                   // a margem lateral (a do SHELL do deck, na escala da folha)
export const UNIVERS = "var(--font-univers), 'Helvetica Neue', Arial, sans-serif";
const LOGO = "/brand/oficial/tera-bradesco_logo_";
export const PRETO = "#0a0a0a", BRANCO = "#f7f7f5";

export function Folha({ n, fundo = PRETO, tinta = BRANCO, children }: { n?: string; fundo?: string; tinta?: string; children: React.ReactNode }) {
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

export const rotuloEstilo = (tam = 14): React.CSSProperties => ({ fontFamily: UNIVERS, fontSize: tam, letterSpacing: "0.28em", textTransform: "uppercase" });

/* o cabeçalho de seção do deck: o número, o fio e o rótulo */
export function Cabeca({ num, kicker, tinta = BRANCO, estilo }: { num: string; kicker: string; tinta?: string; estilo?: React.CSSProperties }) {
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

/* p. 3 a 5 · a construção do conceito: o fluxograma da Entrega 1, evoluído.
   A mesma sequência e os mesmos textos (lib/mindmap-data), na linguagem do
   livro: o selo de cada estágio, os nós tipográficos (as únicas fotos são as
   da obra, o lugar de verdade), a afirmação em caixa-alta com o trecho
   sublinhado, a cadeia, as placas da ida e da volta e os fechos. O fio liga
   um estágio ao outro, de uma página à seguinte, até a fusão. */
const ESTAGIO = (no: string) => TIERS.find(t => t.stage?.no === no)!;
const FECHO = TIERS.find(t => t.close)!.close!;
const limpa = (t: string) => t.replace(/\s+-\s+/g, " — ");

/* o texto do fluxograma: **negrito**, *itálico* e [sublinhado] */
function Rico({ t }: { t: string }) {
  return <>{limpa(t).split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\])/).map((p, i) =>
    p.startsWith("**") ? <b key={i} style={{ fontWeight: 700 }}>{p.slice(2, -2)}</b>
    : p.startsWith("*") ? <i key={i}>{p.slice(1, -1)}</i>
    : p.startsWith("[") ? <span key={i} style={{ borderBottom: "3px solid currentColor", paddingBottom: 1 }}>{p.slice(1, -1)}</span>
    : <span key={i}>{p}</span>)}</>;
}
function Selo({ no, tt }: { no: string; tt: string }) {
  return (
    <div className="flex items-center" style={{ gap: 18 }}>
      <span className="flex items-center justify-center" style={{ width: 48, height: 48, border: "1.5px solid rgba(247,247,245,.7)", fontSize: 18, fontWeight: 700 }}>{no}</span>
      <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase" }}>{tt}</span>
    </div>
  );
}
/* um nó tipográfico: a palavra grande, a explicação embaixo */
function NoTexto({ label, desc, tam = 64 }: { label: string; desc?: string; tam?: number }) {
  return (
    <div style={{ borderTop: "1px solid rgba(247,247,245,.22)", paddingTop: 18 }}>
      <p style={{ fontSize: tam, fontWeight: 300, lineHeight: 1, letterSpacing: "-0.02em" }}>{label}</p>
      {desc && <p style={{ marginTop: 14, fontSize: 17, lineHeight: 1.5, opacity: 0.62 }}><Rico t={desc} /></p>}
    </div>
  );
}
/* um nó com foto: só os da obra */
function NoFoto({ label, img, desc }: { label: string; img: string; desc?: string }) {
  return (
    <div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img} alt={label} style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover" }} />
      <p style={{ marginTop: 16, fontSize: 15, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>{label}</p>
      {desc && <p style={{ marginTop: 8, fontSize: 16, lineHeight: 1.5, opacity: 0.62 }}><Rico t={desc} /></p>}
    </div>
  );
}
function Afirma({ t, tam = 30 }: { t: string; tam?: number }) {
  return (
    <p style={{ fontSize: tam, fontWeight: 700, lineHeight: 1.32, letterSpacing: "0.015em", textTransform: "uppercase", whiteSpace: "pre-line" }}>
      <Rico t={t} />
    </p>
  );
}
/* a passagem de um estágio ao outro: o fio e a frase de transição */
function Passa({ t }: { t: string }) {
  return (
    <div className="flex items-center" style={{ gap: 18, fontSize: 14, letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.5 }}>
      <span style={{ width: 64, height: 1, background: "currentColor" }} /><span>{limpa(t)}</span><span>→</span>
    </div>
  );
}

/* p. 3 · o nome e a obra */
function NomeEObra() {
  const nome = ESTAGIO("01"), obra = ESTAGIO("02");
  return (
    <Folha n="3">
      <Cabeca num="03" kicker="A construção do conceito" />
      <div className="absolute grid" style={{ left: MX, right: MX, top: 210, gridTemplateColumns: "1fr 1fr", columnGap: 120 }}>
        <div className="flex flex-col" style={{ gap: 40 }}>
          <Selo no="01" tt={nome.stage!.tt} />
          <div className="grid" style={{ gridTemplateColumns: "1fr 1fr 1fr", columnGap: 28 }}>
            {nome.nodes.map(n => <NoTexto key={n.id} label={n.label} desc={n.desc} />)}
          </div>
          <Afirma t={nome.concl!} />
        </div>
        <div className="flex flex-col" style={{ gap: 40 }}>
          <Selo no="02" tt={obra.stage!.tt} />
          <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", columnGap: 28 }}>
            {obra.nodes.map(n => <NoFoto key={n.id} label={n.label} img={n.img} desc={n.desc} />)}
          </div>
          <Afirma t={obra.concl!} />
        </div>
      </div>
      <div className="absolute" style={{ left: MX, bottom: 112 }}><Passa t={obra.trans!} /></div>
    </Folha>
  );
}

/* p. 4 · a categoria e o conceito */
function CategoriaEConceito() {
  const cat = ESTAGIO("03"), c = ESTAGIO("04");
  return (
    <Folha n="4">
      <Cabeca num="04" kicker="A construção do conceito" />
      <div className="absolute grid" style={{ left: MX, right: MX, top: 210, gridTemplateColumns: "1fr 1fr", columnGap: 120 }}>
        <div className="flex flex-col" style={{ gap: 40 }}>
          <Selo no="03" tt={cat.stage!.tt} />
          <div className="grid" style={{ gridTemplateColumns: "1fr 1fr 1fr", columnGap: 28 }}>
            {cat.nodes.map(n => <NoTexto key={n.id} label={n.label} desc={n.desc} tam={42} />)}
          </div>
          <Afirma t={cat.concl!} />
        </div>
        <div className="flex flex-col" style={{ gap: 40 }}>
          <Selo no="04" tt={c.stage!.tt} />
          <ol className="flex flex-wrap items-center" style={{ gap: 10 }}>
            {c.chain!.map((x, i) => (
              <li key={x} className="flex items-center" style={{ gap: 10 }}>
                {i > 0 && <span style={{ opacity: 0.35, fontSize: 15 }}>→</span>}
                <span style={{ border: "1px solid rgba(247,247,245,.3)", padding: "8px 14px", fontSize: 14, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase" }}>{x}</span>
              </li>
            ))}
          </ol>
          <div className="relative flex flex-col items-start" style={{ gap: 22, padding: "14px 0 14px 72px" }}>
            <span className="absolute" style={{ left: 0, top: 30, bottom: 30, width: 48, border: "1.5px solid rgba(247,247,245,.5)", borderRight: "none", borderRadius: "999px 0 0 999px" }} />
            {[c.loop!.ida, c.loop!.volta].map(x => (
              <span key={x} style={{ background: BRANCO, color: PRETO, padding: "14px 30px", fontSize: 44, fontWeight: 700, lineHeight: 1.05, letterSpacing: "0.02em", textTransform: "uppercase" }}>{x}</span>
            ))}
          </div>
          <p style={{ fontSize: 19, lineHeight: 1.6, opacity: 0.72 }}><Rico t={c.explain![1]} /></p>
        </div>
      </div>
      <div className="absolute" style={{ left: MX, bottom: 112 }}><Passa t={c.trans!} /></div>
    </Folha>
  );
}

/* p. 5 · a fusão: os dois caminhos da Entrega 1, juntos num sistema só (a
   fusão da Entrega 2), e os fechos do fluxograma */
function Fusao() {
  const e = ESTAGIO("05");
  return (
    <Folha n="5">
      <Cabeca num="05" kicker="A construção do conceito" />
      <div className="absolute" style={{ left: MX, right: MX, top: 210 }}>
        <Selo no="05" tt="A fusão" />
        <div className="grid items-start" style={{ marginTop: 40, gridTemplateColumns: "1fr 80px 1fr", columnGap: 24 }}>
          <NoTexto label="Matéria" desc={e.nodes[0].desc} tam={88} />
          <span className="text-center" style={{ marginTop: 22, fontSize: 64, fontWeight: 300, opacity: 0.55 }}>+</span>
          <NoTexto label="Luz" desc={e.nodes[1].desc} tam={88} />
        </div>
        <div className="grid items-end" style={{ marginTop: 56, gridTemplateColumns: "1fr 1fr", columnGap: 104, borderTop: "1px solid rgba(247,247,245,.5)", paddingTop: 36 }}>
          <div className="flex flex-col items-start" style={{ gap: 14 }}>
            {FECHO.statements.filter(x => !x.startsWith("Matéria é a moldura")).map(x => (   /* 08/12: essa frase fica só nas apresentações */
              <span key={x} style={{ background: BRANCO, color: PRETO, padding: "12px 24px", fontSize: 26, fontWeight: 700, lineHeight: 1.3, letterSpacing: "0.05em", textTransform: "uppercase", whiteSpace: "pre-line" }}>{x}</span>
            ))}
          </div>
          <p style={{ fontSize: 34, fontWeight: 300, lineHeight: 1.3, letterSpacing: "-0.01em" }}>
            Espetáculos multidimensionais. Um lugar para espetáculos que ainda não existem.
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
          Esse sistema junta as duas palavras do conceito. A matéria vem da arquitetura: as grades da sala, os painéis de LED, a
          terra que ficou nos pilares. Ela dá a forma. A luz vem da obra que muda a cada espetáculo, e dá a cor.
        </p>
      </div>
    </Folha>
  );
}

export const FOLHAS: Record<string, { titulo: string; nota?: string; render: () => React.ReactNode }> = {
  capa: { titulo: "Capa", render: () => <Capa /> },
  sumario: { titulo: "Sumário", render: () => <Sumario /> },
  nomeObra: { titulo: "O nome e a obra", render: () => <NomeEObra /> },
  categoriaConceito: { titulo: "A categoria e o conceito", render: () => <CategoriaEConceito /> },
  fusao: { titulo: "A fusão", nota: "Os dois caminhos da Entrega 1 num sistema só, como a fusão da Entrega 2 os definiu, com os fechos do fluxograma e a frase da matriz. Todos os textos são os aprovados.", render: () => <Fusao /> },
  manifesto: { titulo: "O manifesto", nota: "O primeiro parágrafo é o aprovado. O segundo troca “dois caminhos” pela fusão e mantém as frases aprovadas: é o único texto para validar.", render: () => <Manifesto /> },
};

/* as fontes da folha são as do site (a Univers já vem do layout) */
export function FontesDoSistema() {
  return null;
}
