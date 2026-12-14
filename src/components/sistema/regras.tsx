"use client";

/* 11/12: o padrão único das regras do manual digital, lido como uma tabela de três colunas, com o nome de cada
   coluna no alto: o elemento (o que é), a medida (até dois valores, um por linha) e a regra (uma ou duas linhas,
   com a exceção dentro da frase). Tudo no mesmo corpo e na mesma entrelinha, e toda linha da tabela com a mesma
   altura (duas linhas de texto): a diferença entre as colunas fica no peso e no tom. Um fio fino entre as
   linhas. A cabeça (uma frase e uma introdução) abre a tabela quando a página precisa de contexto. Vale no Cal
   e no Subsolo. */

import { Revela } from "./leitura";

/* 14/12: link, quando a linha é um arquivo para baixar (a pasta no Drive); o nome vira o link, com a seta */
export type Regra = { nome: string; medida?: string[]; texto: React.ReactNode; link?: string };

const tom = (claro: boolean) => claro
  ? { fio: "border-[rgba(10,10,10,0.12)]", cab: "text-preto/45", nome: "text-preto", medida: "text-preto/85", texto: "text-preto/70", intro: "text-preto/70" }
  : { fio: "border-white/12", cab: "text-branco/45", nome: "text-branco", medida: "text-branco/85", texto: "text-branco/70", intro: "text-branco/70" };

/* a frase da página e, embaixo, o que a pessoa precisa saber antes das regras */
export function CabecaRegras({ frase, intro, claro = false }: { frase?: React.ReactNode; intro?: React.ReactNode; claro?: boolean }) {
  const t = tom(claro);
  return (
    <Revela>
      {frase && <p className="tera-voz font-univers text-[30px] font-light leading-[1.12] tracking-[-0.022em] [text-wrap:balance] md:text-[44px]">{frase}</p>}
      {intro && <p className={`mt-10 max-w-[760px] font-univers text-[17px] font-light leading-relaxed [text-wrap:pretty] md:text-[19px] ${t.intro}`}>{intro}</p>}
    </Revela>
  );
}

const COLUNAS = "md:grid-cols-[180px_260px_minmax(0,1fr)] md:gap-x-10";
/* um corpo só: 16 px, entrelinha de 26 px; a linha da tabela tem sempre duas linhas de texto */
const CORPO = "font-univers text-[16px] leading-[26px]";
/* as medidas não quebram no meio de "5 × 1" */
const junto = (m: string) => m.replace(/ × /g, " × ");

/* a tabela: elemento, medida e regra (o nome das colunas muda quando a tabela é de formatos ou capítulos; a ordem, não) */
export function Regras({ itens, claro = false, className = "", colunas = ["Elemento", "Medida", "Regra"] }: { itens: Regra[]; claro?: boolean; className?: string; colunas?: [string, string, string] }) {
  const t = tom(claro), cab = `font-univers text-[12px] uppercase tracking-[0.14em] ${t.cab}`;
  return (
    <div className={`w-full border-b ${t.fio} ${className}`}>
      <div className={`hidden pb-3 md:grid ${COLUNAS}`}>
        {colunas.map(c => <span key={c} className={cab}>{c}</span>)}
      </div>
      {itens.map((r, k) => (
        <Revela key={r.nome} atraso={k * 40}>
          <div className={`grid grid-cols-1 gap-y-1 border-t py-[18px] md:min-h-[88px] md:gap-y-0 ${COLUNAS} ${t.fio}`}>
            <p className={`${CORPO} font-normal ${t.nome}`}>
              {r.link
                ? <a href={r.link} target="_blank" rel="noreferrer" className="underline decoration-current/25 underline-offset-4 transition-[text-decoration-color] hover:decoration-current">{r.nome}&nbsp;↓</a>
                : r.nome}
            </p>
            <div className={`${CORPO} font-normal tabular-nums ${t.medida}`}>
              {(r.medida ?? []).map(m => <p key={m}>{junto(m)}</p>)}
            </div>
            <div className={`${CORPO} min-w-0 max-w-[64ch] font-light [text-wrap:pretty] ${t.texto}`}>{r.texto}</div>
          </div>
        </Revela>
      ))}
    </div>
  );
}
