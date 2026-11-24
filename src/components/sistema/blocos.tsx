"use client";

/* Os blocos grandes de uma área: uma seção inteira da apresentação, ou uma
   ferramenta do laboratório aberta aqui dentro. Cada um tem, em cima, a barra
   da revisão (título, status, origem e nota). */

import { useEffect, useRef, useState } from "react";
import type { Peca, Status } from "@/lib/sistema/dados";
import { SECOES } from "@/components/deck/secoes";
import { SECOES_OFICIAL } from "./oficial";
import { Seletor } from "./status";

const TODAS: Record<string, () => React.ReactNode> = { ...SECOES, ...SECOES_OFICIAL };

function Barra({ p, s, aoDecidir, extra }: { p: Peca; s: Status; aoDecidir: (s: Status) => void; extra?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 px-4 py-5 md:flex-row md:items-center md:justify-between md:px-8">
      <div className="min-w-0">
        <h3 className={`text-[18px] leading-snug ${s === "descarte" ? "text-branco/50 line-through decoration-white/25" : "text-branco"}`}>{p.titulo}</h3>
        {p.nota && <p className="mt-1 text-[13px] text-branco/50">{p.nota}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <span className="font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.08em] text-branco/35">{p.origem}</span>
        <Seletor s={s} base={p.status} aoEscolher={aoDecidir} />
        {extra}
      </div>
    </div>
  );
}

/* monta o conteúdo só quando ele chega perto da tela, e não desmonta mais */
function usePerto<T extends HTMLElement>(margem = "120% 0px") {
  const ref = useRef<T>(null);
  const [perto, setPerto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || perto) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setPerto(true); }, { rootMargin: margem });
    io.observe(el);
    return () => io.disconnect();
  }, [perto, margem]);
  return { ref, perto };
}

export function BlocoSecao({ p, s, aoDecidir }: { p: Peca; s: Status; aoDecidir: (s: Status) => void }) {
  const fechadoPorPadrao = p.status === "descarte";
  const [aberto, setAberto] = useState(!fechadoPorPadrao);
  const ids = p.secao ?? [];

  return (
    <div className="-mx-4 border-t border-white/10 md:-mx-8">
      <Barra
        p={p} s={s} aoDecidir={aoDecidir}
        extra={fechadoPorPadrao && (
          <button type="button" onClick={() => setAberto(a => !a)}
                  className="rounded-full border border-white/15 px-3 py-1 text-[12px] text-branco/70 hover:border-white/40">
            {aberto ? "Fechar" : "Ver"}
          </button>
        )}
      />
      {aberto && <Secoes ids={ids} apagada={s === "descarte"} />}
    </div>
  );
}

function Secoes({ ids, apagada }: { ids: string[]; apagada: boolean }) {
  const { ref, perto } = usePerto<HTMLDivElement>();
  return (
    <div ref={ref} className={apagada ? "opacity-60" : ""} style={perto ? undefined : { minHeight: `${ids.length * 100}vh` }}>
      {perto && ids.map(id => {
        const r = TODAS[id];
        return <div key={id}>{r ? r() : <p className="p-8 text-branco/50">Seção não encontrada: {id}</p>}</div>;
      })}
    </div>
  );
}

export function BlocoFerramenta({ p, s, aoDecidir }: { p: Peca; s: Status; aoDecidir: (s: Status) => void }) {
  const [ligada, setLigada] = useState(false);
  return (
    <div className="-mx-4 border-t border-white/10 md:-mx-8">
      <Barra
        p={p} s={s} aoDecidir={aoDecidir}
        extra={p.link && (
          <a href={p.link} target="_blank" rel="noreferrer"
             className="rounded-full border border-white/15 px-3 py-1 text-[12px] text-branco/70 hover:border-white/40">
            Abrir em outra aba ↗
          </a>
        )}
      />
      <div className="relative h-[86vh] w-full bg-[#0d0d0c]">
        {ligada ? (
          <iframe src={p.link} title={p.titulo} className="absolute inset-0 h-full w-full border-0" allow="fullscreen; clipboard-write" style={{ colorScheme: "dark" }} />
        ) : (
          <button type="button" onClick={() => setLigada(true)}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center transition hover:bg-white/[0.02]"
                  style={{ background: "repeating-linear-gradient(135deg, rgba(247,247,245,.03) 0 10px, transparent 10px 20px)" }}>
            <span className="rounded-full bg-branco px-5 py-2.5 text-[14px] text-preto">Carregar a ferramenta aqui</span>
            <span className="font-neue-montreal-mono text-[11px] text-branco/40">{p.link?.replace(/^https?:\/\//, "")}</span>
          </button>
        )}
      </div>
    </div>
  );
}
