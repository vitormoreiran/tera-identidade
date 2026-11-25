"use client";

/* O processo: todas as tarefas da entrega, por marco (Encontro 1, Encontro 2,
   entrega final), com o estado de cada uma, quantos dias faltam e o
   andamento. É aqui que o time atualiza o que está feito. */

import { useState } from "react";
import { ESTADOS, MARCOS, ORDEM_ESTADOS, ORDEM_MARCOS, TODAS_AS_TAREFAS, type Estado } from "@/lib/sistema/itens";
import { contarTarefas, diasAte, useAndamento } from "./revisao";
import { Progresso, TarefaLinha } from "./tarefa";

const faltam = (n: number) => (n > 1 ? `faltam ${n} dias` : n === 1 ? "é amanhã" : n === 0 ? "é hoje" : `foi há ${-n} dia${n === -1 ? "" : "s"}`);

export function ProcessoView() {
  const { de, montado } = useAndamento();
  const quanto = (data: string) => (montado ? ` · ${faltam(diasAte(data))}` : "");
  const [filtro, setFiltro] = useState<Estado | null>(null);
  const total = contarTarefas(TODAS_AS_TAREFAS, de);

  return (
    <main className="pb-32">
      <section className="border-b border-white/10 px-5 py-10 md:px-8 md:py-14">
        <p className="font-neue-montreal-mono text-[12px] tracking-[0.12em] text-branco/40">O processo</p>
        <h1 className="mt-3 text-[40px] leading-[1.02] tracking-[-0.02em] md:text-[60px]">Até a entrega final</h1>
        <p className="mt-4 max-w-[720px] text-[16px] leading-relaxed text-branco/60">
          Todas as tarefas, pelo encontro em que saem. Quem avança uma tarefa muda o estado dela aqui
          (ou na página do livro); fica registrado quem mudou e quando, e todo mundo vê o mesmo.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {ORDEM_MARCOS.map(m => {
            const c = contarTarefas(TODAS_AS_TAREFAS.filter(t => t.marco === m), de);
            return (
              <a key={m} href={`#${m}`} className="rounded-xl border border-white/10 p-4 transition hover:border-white/30">
                <p className="font-neue-montreal-mono text-[11px] text-branco/45">{MARCOS[m].dia}{quanto(MARCOS[m].data)}</p>
                <p className="mt-1 text-[18px]">{MARCOS[m].nome}</p>
                <p className="mt-1 text-[12.5px] leading-snug text-branco/50">{MARCOS[m].sobre}</p>
                <div className="mt-3"><Progresso c={c} /></div>
                <p className="mt-1.5 font-neue-montreal-mono text-[11px] text-branco/50">{c.pronto} de {c.total} prontas{c.bloqueado ? ` · ${c.bloqueado} bloqueada${c.bloqueado > 1 ? "s" : ""}` : ""}</p>
              </a>
            );
          })}
        </div>
      </section>

      <div className="sticky top-[72px] z-20 flex gap-1.5 overflow-x-auto border-b border-white/10 bg-preto/95 px-5 py-3 backdrop-blur no-scrollbar md:px-8">
        <button type="button" onClick={() => setFiltro(null)} aria-pressed={filtro === null}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[12.5px] ${filtro === null ? "bg-branco text-preto" : "border border-white/12 text-branco/70 hover:border-white/35"}`}>
          Todas <span className="opacity-50">{total.total}</span>
        </button>
        {ORDEM_ESTADOS.map(e => total[e] > 0 && (
          <button key={e} type="button" onClick={() => setFiltro(f => (f === e ? null : e))} aria-pressed={filtro === e}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] ${filtro === e ? "bg-branco text-preto" : "border border-white/12 text-branco/70 hover:border-white/35"}`}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: ESTADOS[e].cor }} />{ESTADOS[e].nome} <span className="opacity-50">{total[e]}</span>
          </button>
        ))}
      </div>

      {ORDEM_MARCOS.map(m => {
        const ts = TODAS_AS_TAREFAS.filter(t => t.marco === m && (!filtro || (de(t.id).s ?? "fazer") === filtro));
        if (!ts.length) return null;
        return (
          <section key={m} id={m} className="scroll-mt-[120px] border-b border-white/10">
            <div className="flex items-baseline gap-4 border-b border-white/10 px-5 py-4 md:px-8">
              <h2 className="text-[22px]">{MARCOS[m].nome}</h2>
              <span className="font-neue-montreal-mono text-[12px] text-branco/45">{MARCOS[m].dia}{quanto(MARCOS[m].data)}</span>
            </div>
            {ts.map(t => <TarefaLinha key={t.id} t={t} mostrarPagina />)}
          </section>
        );
      })}
    </main>
  );
}
