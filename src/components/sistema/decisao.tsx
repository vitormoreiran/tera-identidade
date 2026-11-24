"use client";

import { DECISOES, ORDEM_DECISOES, type Decisao } from "@/lib/sistema/itens";
import type { Contagem } from "./revisao";

/* os quatro botões da decisão; clicar de novo na escolhida volta a "a validar" */
export function Escolha({ d, aoEscolher, compacto = false }: { d?: Decisao; aoEscolher: (d: Decisao | undefined) => void; compacto?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Decisão">
      {ORDEM_DECISOES.map(o => {
        const sel = d === o;
        return (
          <button key={o} type="button" role="radio" aria-checked={sel} title={DECISOES[o].sobre}
                  onClick={e => { e.stopPropagation(); aoEscolher(sel ? undefined : o); }}
                  className={`inline-flex items-center gap-1.5 rounded-full border transition ${compacto ? "px-2.5 py-1 text-[11.5px]" : "px-3 py-1.5 text-[12.5px]"} ${sel ? "border-transparent text-preto" : "border-white/12 text-branco/65 hover:border-white/35 hover:text-branco"}`}
                  style={sel ? { background: DECISOES[o].cor } : undefined}>
            {!sel && <span className="h-1.5 w-1.5 rounded-full" style={{ background: DECISOES[o].cor }} />}
            {DECISOES[o].nome}
          </button>
        );
      })}
    </div>
  );
}

export function Selo({ d }: { d?: Decisao }) {
  return d ? (
    <span className="inline-flex items-center gap-1.5 font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.08em]" style={{ color: DECISOES[d].cor }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: DECISOES[d].cor }} />{DECISOES[d].nome}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.08em] text-branco/45">
      <span className="h-1.5 w-1.5 rounded-full border border-white/45" />a validar
    </span>
  );
}

/* a barra do andamento: o que já foi decidido, por decisão, e o que falta validar */
export function Andamento({ c, alto = 6 }: { c: Contagem; alto?: number }) {
  const t = c.total || 1;
  return (
    <div className="flex w-full overflow-hidden rounded-full bg-white/8" style={{ height: alto }}>
      {ORDEM_DECISOES.map(o => c[o] > 0 && (
        <div key={o} title={`${DECISOES[o].nome}: ${c[o]}`} style={{ width: `${(c[o] / t) * 100}%`, background: DECISOES[o].cor }} />
      ))}
    </div>
  );
}

export function Numeros({ c }: { c: Contagem }) {
  const feitos = c.total - c.validar;
  return (
    <span className="font-neue-montreal-mono text-[11px] text-branco/50">
      {feitos} de {c.total} validados
    </span>
  );
}
