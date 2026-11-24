"use client";

import Link from "next/link";
import { useState } from "react";
import { AREAS, CONTRATO, STATUS, chave } from "@/lib/sistema/dados";
import { textoDasDecisoes, useContagens, useRevisao } from "./revisao";
import { Barra, ORDEM, Ponto, Selo } from "./status";

export function EscopoView() {
  const { porArea } = useContagens();
  const { decisoes, statusDe, limpar } = useRevisao();
  const [copiado, setCopiado] = useState(false);
  const mudadas = Object.keys(decisoes);

  const copiar = async () => {
    const t = textoDasDecisoes(statusDe, decisoes);
    try { await navigator.clipboard.writeText(t); setCopiado(true); setTimeout(() => setCopiado(false), 2000); }
    catch {
      const b = new Blob([t], { type: "text/markdown" });
      const u = URL.createObjectURL(b);
      const l = document.createElement("a"); l.href = u; l.download = "tera-revisao.md"; l.click();
      URL.revokeObjectURL(u);
    }
  };

  // a peça de cada decisão, para mostrar na lista
  const achar = (k: string) => {
    for (const a of AREAS) for (const g of a.grupos) for (const p of g.pecas)
      if (chave(a.id, g.nome, p.titulo) === k) return { a, p };
    return null;
  };

  return (
    <main className="px-4 pb-24 md:px-8">
      <section className="border-b border-white/8 py-12 md:py-16">
        <p className="font-neue-montreal-mono text-[12px] uppercase tracking-[0.12em] text-branco/40">O escopo</p>
        <h1 className="mt-2 text-[44px] leading-[1.02] tracking-[-0.02em] md:text-[72px]">O contrato, linha a linha.</h1>
        <p className="mt-5 max-w-[680px] text-[16px] leading-relaxed text-branco/60">
          Cada item do contrato, as áreas que o cumprem e o que já existe nelas. A entrega final fecha quando
          cada linha tiver a sua evidência no pacote (estrutura aprovada em 24/11).
        </p>
      </section>

      <section className="py-10">
        <div className="hidden grid-cols-[56px_minmax(0,1fr)_minmax(0,1.1fr)] gap-6 border-b border-white/8 pb-3 font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.1em] text-branco/40 md:grid">
          <span>#</span><span>Item</span><span>Onde está</span>
        </div>
        {CONTRATO.map(l => (
          <div key={l.n} className="grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 gap-y-3 border-b border-white/8 py-5 md:grid-cols-[56px_minmax(0,1fr)_minmax(0,1.1fr)] md:gap-6">
            <span className="font-neue-montreal-mono text-[13px] text-branco/45">{l.n}</span>
            <p className="text-[15px] leading-snug">{l.item}</p>
            <div className="col-start-2 flex flex-col gap-3 md:col-start-auto">
              {l.areas.length === 0 && <p className="text-[13px] text-branco/45">A chamada de handoff, conduzida por você; o roteiro sai da área Arquivos.</p>}
              {l.areas.map(id => {
                const a = AREAS.find(x => x.id === id)!;
                const c = porArea[id];
                return (
                  <Link key={id} href={`/${id}`} className="group grid grid-cols-[minmax(0,160px)_minmax(0,1fr)] items-center gap-4">
                    <span className="text-[13.5px] text-branco/80 group-hover:text-branco"><span className="mr-1.5 font-neue-montreal-mono text-[10.5px] text-branco/35">{a.n}</span>{a.nome} →</span>
                    <span className="flex items-center gap-3">
                      <span className="flex-1"><Barra c={c} /></span>
                      <span className="flex shrink-0 gap-2 font-neue-montreal-mono text-[10.5px] text-branco/50">
                        {ORDEM.map(s => c[s] > 0 && <span key={s} className="inline-flex items-center gap-1"><Ponto s={s} />{c[s]}</span>)}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      <section id="revisao" className="scroll-mt-20 rounded-2xl border border-white/10 p-6 md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-[26px] tracking-[-0.01em]">As decisões da revisão</h2>
            <p className="mt-2 max-w-[620px] text-[13.5px] leading-relaxed text-branco/55">
              O que mudou em relação ao proposto. Fica guardado neste navegador; copie o texto para a ata
              (ele traz todas as peças, com o status final de cada uma).
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={copiar} className="rounded-full bg-branco px-4 py-2 text-[13px] text-preto hover:bg-white/85">
              {copiado ? "Copiado" : "Copiar decisões"}
            </button>
            {mudadas.length > 0 && (
              <button type="button" onClick={() => { if (confirm("Voltar todas as peças ao status proposto?")) limpar(); }}
                      className="rounded-full border border-white/20 px-4 py-2 text-[13px] hover:border-white/50">
                Voltar ao proposto
              </button>
            )}
          </div>
        </div>
        {mudadas.length === 0 ? (
          <p className="mt-6 text-[13.5px] text-branco/40">Nenhuma mudança ainda: todas as peças estão com o status proposto.</p>
        ) : (
          <ul className="mt-6 divide-y divide-white/8">
            {mudadas.map(k => {
              const x = achar(k);
              if (!x) return null;
              return (
                <li key={k} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-[13.5px]">
                  <Link href={`/${x.a.id}`} className="font-neue-montreal-mono text-[10.5px] text-branco/40 hover:text-branco">{x.a.n} {x.a.nome}</Link>
                  <span className="flex-1">{x.p.titulo}</span>
                  <span className="text-branco/35 line-through">{STATUS[x.p.status].nome}</span>
                  <Selo s={decisoes[k]} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
