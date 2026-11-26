"use client";

/* Uma tarefa da entrega: o que é, a página do livro, o marco em que sai, o
   estado (a fazer, em andamento, pronto, bloqueado) e uma nota. Quem muda
   fica registrado. */

import { ESTADOS, MARCOS, ORDEM_ESTADOS, type Tarefa } from "@/lib/sistema/itens";
import { quandoCurto, useAndamento } from "./revisao";

export function TarefaLinha({ t, mostrarPagina = false }: { t: Tarefa; mostrarPagina?: boolean }) {
  const { de, mudarEstado, anotar } = useAndamento();
  const r = de(t.id);
  const s = r.s ?? "fazer";
  return (
    <div className="grid gap-3 border-b border-white/8 px-6 py-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-start md:px-12">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-univers text-[10.5px] uppercase tracking-[0.18em]" style={{ color: ESTADOS[s].cor }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: ESTADOS[s].cor }} />{ESTADOS[s].nome}
          </span>
          <span className="font-univers text-[10.5px] uppercase tracking-[0.14em] text-branco/40">{MARCOS[t.marco].nome} · {MARCOS[t.marco].dia}</span>
          {mostrarPagina && t.pagina && <span className="font-univers text-[10.5px] uppercase tracking-[0.14em] text-branco/40">{t.pagina}</span>}
        </div>
        <p className={`mt-1.5 font-univers text-[16px] font-light leading-snug ${s === "pronto" ? "text-branco/55 line-through decoration-white/25" : "text-branco"}`}>{t.titulo}</p>
        {t.sobre && <p className="mt-1 text-[12.5px] text-branco/50">{t.sobre}</p>}
        <textarea key={`${t.id}-${r.nota ?? ""}`} defaultValue={r.nota} rows={1} placeholder="Nota: o que falta, quem faz…"
                  onBlur={e => anotar(t.id, e.target.value.trim())}
                  className="mt-2 w-full max-w-[640px] resize-y rounded-lg border border-white/8 bg-transparent px-3 py-1.5 text-[12.5px] text-branco placeholder:text-branco/25 focus:border-white/35 focus:outline-none" />
        {r.quem && <p className="mt-1 font-univers text-[10px] tracking-[0.08em] text-branco/35">atualizado por {r.quem} · {quandoCurto(r.quando)}</p>}
      </div>
      <div className="flex flex-wrap gap-1.5 md:justify-end" role="radiogroup" aria-label="Estado">
        {ORDEM_ESTADOS.map(o => {
          const sel = s === o;
          return (
            <button key={o} type="button" role="radio" aria-checked={sel} onClick={() => mudarEstado(t.id, o)}
                    className={`rounded-full border px-3 py-1.5 text-[12px] transition ${sel ? "border-transparent text-preto" : "border-white/12 text-branco/60 hover:border-white/35 hover:text-branco"}`}
                    style={sel ? { background: ESTADOS[o].cor } : undefined}>
              {ESTADOS[o].nome}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Progresso({ c, alto = 6 }: { c: { fazer: number; andamento: number; pronto: number; bloqueado: number; total: number }; alto?: number }) {
  const t = c.total || 1;
  return (
    <div className="flex w-full overflow-hidden rounded-full bg-white/8" style={{ height: alto }}>
      {(["pronto", "andamento", "bloqueado"] as const).map(k => c[k] > 0 && (
        <div key={k} style={{ width: `${(c[k] / t) * 100}%`, background: ESTADOS[k].cor }} title={`${ESTADOS[k].nome}: ${c[k]}`} />
      ))}
    </div>
  );
}
