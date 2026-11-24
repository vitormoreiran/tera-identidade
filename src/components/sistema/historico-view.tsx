"use client";

/* O histórico: o que veio antes e já foi superado. Recolhido, sem validação;
   para procurar se fizer falta. */

import { useState } from "react";
import { HISTORICO } from "@/lib/sistema/itens";
import { Linha } from "./linha";

export function HistoricoView() {
  const [abertos, setAbertos] = useState<Record<string, boolean>>({});
  const [grupos, setGrupos] = useState<Record<string, boolean>>({});
  return (
    <main className="pb-32">
      <section className="border-b border-white/10 px-5 py-10 md:px-8 md:py-14">
        <p className="font-neue-montreal-mono text-[12px] tracking-[0.12em] text-branco/40">Fora da lista</p>
        <h1 className="mt-3 text-[40px] leading-[1.02] tracking-[-0.02em] md:text-[60px]">Histórico</h1>
        <p className="mt-4 max-w-[720px] text-[16px] leading-relaxed text-branco/60">
          As apresentações das Entregas 1 e 2, os testes de logo e as assinaturas estudadas. Não entram na validação;
          ficam aqui, recolhidos, para procurar se fizer falta.
        </p>
      </section>
      {HISTORICO.map(g => (
        <section key={g.nome} className="border-b border-white/10">
          <button type="button" onClick={() => setGrupos(s => ({ ...s, [g.nome]: !s[g.nome] }))}
                  className="flex w-full items-baseline gap-4 px-5 py-4 text-left hover:bg-white/[0.03] md:px-8">
            <span className="text-[17px]">{g.nome}</span>
            <span className="font-neue-montreal-mono text-[11px] text-branco/40">{g.itens.length}</span>
            <span className="ml-auto text-[12.5px] text-branco/50">{grupos[g.nome] ? "recolher ↑" : "ver ↓"}</span>
          </button>
          {grupos[g.nome] && g.itens.map(i => (
            <Linha key={i.id} i={i} n="—" validavel={false} focada={false} aberta={!!abertos[i.id]}
                   aoFocar={() => {}} aoAlternar={() => setAbertos(a => ({ ...a, [i.id]: !a[i.id] }))} />
          ))}
        </section>
      ))}
    </main>
  );
}
