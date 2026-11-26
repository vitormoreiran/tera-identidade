"use client";

/* O processo: todas as tarefas da entrega, por marco (Encontro 1, Encontro 2,
   entrega final), com o estado de cada uma, quantos dias faltam e o
   andamento. É aqui que o time atualiza o que está feito. */

import { useState } from "react";
import { ESTADOS, MARCOS, ORDEM_ESTADOS, ORDEM_MARCOS, TODAS_AS_TAREFAS, type Estado } from "@/lib/sistema/itens";
import { contarTarefas, diasAte, useAndamento } from "./revisao";
import { TarefaLinha } from "./tarefa";
import { Calendario } from "./calendario";
import { Revela, RotuloDeTela } from "./leitura";

const faltam = (n: number) => (n > 1 ? `faltam ${n} dias` : n === 1 ? "é amanhã" : n === 0 ? "é hoje" : `foi há ${-n} dia${n === -1 ? "" : "s"}`);

export function ProcessoView() {
  const { de, montado } = useAndamento();
  const quanto = (data: string) => (montado ? ` · ${faltam(diasAte(data))}` : "");
  const [filtro, setFiltro] = useState<Estado | null>(null);
  const total = contarTarefas(TODAS_AS_TAREFAS, de);

  return (
    <main className="pb-32">
      <section className="border-b border-white/10 px-6 pb-20 pt-10 md:px-12">
        <RotuloDeTela>O processo</RotuloDeTela>
        <Revela>
          <h1 className="mt-14 font-univers text-[48px] font-light leading-[1.02] tracking-[-0.025em] md:text-[96px]">Até a entrega final.</h1>
          <p className="mt-6 max-w-[640px] font-univers text-[17px] font-light leading-relaxed text-branco/55 [text-wrap:balance] md:text-[19px]">
            Todas as tarefas, pela data em que saem. Quem avança uma tarefa muda o estado dela aqui; fica registrado quem mudou e quando, e todo mundo vê o mesmo.
          </p>
        </Revela>
        <div className="mt-16"><Calendario ancoras /></div>
      </section>

      <div className="sticky top-[72px] z-20 flex gap-1.5 overflow-x-auto border-b border-white/10 bg-preto/95 px-6 py-3 backdrop-blur no-scrollbar md:px-12">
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
            <div className="flex items-baseline gap-4 border-b border-white/10 px-6 py-6 md:px-12">
              <h2 className="font-univers text-[26px] font-light tracking-[-0.02em] md:text-[34px]">{MARCOS[m].nome}</h2>
              <span className="font-univers text-[11px] uppercase tracking-[0.22em] text-branco/40">{MARCOS[m].dia}{quanto(MARCOS[m].data)}</span>
            </div>
            {ts.map(t => <TarefaLinha key={t.id} t={t} mostrarPagina />)}
          </section>
        );
      })}
    </main>
  );
}
