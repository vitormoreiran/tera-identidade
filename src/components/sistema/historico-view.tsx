"use client";

/* O histórico: o que veio antes e já foi superado. Recolhido, para procurar
   se fizer falta. */

import { useState } from "react";
import { HISTORICO } from "@/lib/sistema/itens";
import { Linha } from "./linha";

export function HistoricoView() {
  const [grupos, setGrupos] = useState<Record<string, boolean>>({});
  return (
    <main className="pb-32">
      <section className="border-b border-white/10 px-5 py-10 md:px-8 md:py-14">
        <p className="font-univers text-[11px] uppercase tracking-[0.28em] text-branco/40">3 · O arquivo · fora do brand book</p>
        <h1 className="mt-6 font-univers text-[44px] font-light leading-[1.02] tracking-[-0.025em] md:text-[72px]">Antes da logo oficial</h1>
        <p className="mt-6 max-w-[720px] font-univers text-[17px] font-light leading-relaxed text-branco/60">
          Tudo o que veio antes de 23/11/2026, quando chegou a logo oficial: as apresentações das Entregas 1 e 2,
          os testes de logo e as assinaturas estudadas. Está superado e guardado sem alteração, para consulta;
          não entra no brand book nem no pacote. No disco, o mesmo material está em ENTREGA/_arquivo.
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
          {grupos[g.nome] && g.itens.map(i => <Linha key={i.id} i={i} />)}
        </section>
      ))}
    </main>
  );
}
