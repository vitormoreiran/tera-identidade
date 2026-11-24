"use client";

import { useEffect, useRef, useState } from "react";
import { STATUS, type Status } from "@/lib/sistema/dados";

export const ORDEM: Status[] = ["fica", "adaptar", "avaliar", "descarte", "desenvolver"];

/* a cor de cada status: discreta, só para separar à primeira vista */
export const COR: Record<Status, string> = {
  fica: "#8fd19e",
  adaptar: "#e2b860",
  avaliar: "#8fb3ff",
  descarte: "#7a7a76",
  desenvolver: "#f7f7f5",
};

export function Ponto({ s, className = "" }: { s: Status; className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-block h-2 w-2 shrink-0 rounded-full ${className}`}
      style={s === "desenvolver" ? { boxShadow: `inset 0 0 0 1.5px ${COR[s]}` } : { background: COR[s] }}
    />
  );
}

export function Selo({ s, mudou }: { s: Status; mudou?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-neue-montreal-mono text-[11px] uppercase tracking-[0.08em]" style={{ color: COR[s] }}>
      <Ponto s={s} />
      {STATUS[s].nome}
      {mudou && <span className="text-branco/45 normal-case tracking-normal">· decidido</span>}
    </span>
  );
}

/* o seletor: clica no selo e escolhe o status */
export function Seletor({ s, base, aoEscolher }: { s: Status; base: Status; aoEscolher: (s: Status) => void }) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setAberto(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setAberto(false); };
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", fora); document.removeEventListener("keydown", esc); };
  }, [aberto]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setAberto(a => !a)}
        className="rounded-full border border-white/10 px-2.5 py-1 transition hover:border-white/35"
        aria-haspopup="menu"
        aria-expanded={aberto}
        title="Mudar o status"
      >
        <Selo s={s} mudou={s !== base} />
      </button>
      {aberto && (
        <div role="menu" className="absolute left-0 top-full z-30 mt-1.5 w-56 rounded-xl border border-white/12 bg-[#151514] p-1.5 shadow-2xl">
          {ORDEM.map(o => (
            <button
              key={o}
              role="menuitemradio"
              aria-checked={o === s}
              type="button"
              onClick={() => { aoEscolher(o); setAberto(false); }}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-white/6 ${o === s ? "bg-white/8" : ""}`}
            >
              <Ponto s={o} />
              <span className="flex-1">
                <span className="block text-[13px] text-branco">{STATUS[o].nome}{o === base && <span className="text-branco/40"> · proposto</span>}</span>
                <span className="block text-[11px] text-branco/45">{STATUS[o].sobre}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* a barra empilhada das contagens */
export function Barra({ c, alto = 6 }: { c: Record<Status, number>; alto?: number }) {
  const total = ORDEM.reduce((t, s) => t + c[s], 0) || 1;
  return (
    <div className="flex w-full overflow-hidden rounded-full bg-white/6" style={{ height: alto }}>
      {ORDEM.map(s => c[s] > 0 && (
        <div
          key={s}
          title={`${STATUS[s].nome}: ${c[s]}`}
          style={{
            width: `${(c[s] / total) * 100}%`,
            background: s === "desenvolver" ? "repeating-linear-gradient(135deg, rgba(247,247,245,.55) 0 2px, transparent 2px 5px)" : COR[s],
          }}
        />
      ))}
    </div>
  );
}
