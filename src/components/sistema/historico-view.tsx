"use client";

/* O arquivo (07/12, a entrega): fora do brand book. O trabalho (a pauta do Encontro 1, os movimentos,
   o escopo, o processo e o laboratório) e o que veio antes e já foi superado, recolhido. */

import Link from "next/link";
import { useState } from "react";
import { LABORATORIO } from "@/lib/sistema/laboratorio";
import { HISTORICO } from "@/lib/sistema/itens";
import { Linha } from "./linha";

const linhaT = "grid gap-1 border-t border-white/10 py-3.5 font-univers transition-colors hover:text-branco md:grid-cols-[260px_1fr] md:gap-6";
const TRABALHO: [string, string, string, boolean?][] = [
  ["/encontro", "A pauta do Encontro 1", "o que estava decidido e o que faltava decidir, em 30/11"],
  ["/movimentos", "Os movimentos", "todos os movimentos estudados, por rodada"],
  ["/escopo", "O escopo", "o que o contrato pede, item por item"],
  ["/processo", "O processo", "as tarefas da entrega, por encontro"],
  ...LABORATORIO.map(f => [f.href, `Laboratório · ${f.nome}`, f.sobre, true] as [string, string, string, boolean]),
];

export function HistoricoView() {
  const [grupos, setGrupos] = useState<Record<string, boolean>>({});
  return (
    <main className="pb-32">
      <section className="border-b border-white/10 px-5 py-10 md:px-8 md:py-14">
        <p className="font-univers text-[11px] uppercase tracking-[0.28em] text-branco/40">O arquivo · fora do brand book</p>
        <h1 className="mt-6 font-univers text-[44px] font-light leading-[1.02] tracking-[-0.025em] md:text-[72px]">O trabalho</h1>
        <p className="mt-6 max-w-[720px] font-univers text-[17px] font-light leading-relaxed text-branco/60">
          O que serviu para fazer o brand book: a pauta dos encontros, os movimentos, o escopo, o processo e o laboratório. Fica para consulta.
        </p>
        <ul className="mt-10 max-w-[900px] border-b border-white/10">
          {TRABALHO.map(([href, nome, sobre, fora]) => (
            <li key={href}>
              {fora
                ? <a href={href} target="_blank" rel="noreferrer" className={linhaT}><span className="text-[17px]">{nome} ↗</span><span className="text-[14px] font-light text-branco/50">{sobre}</span></a>
                : <Link href={href} className={linhaT}><span className="text-[17px]">{nome} →</span><span className="text-[14px] font-light text-branco/50">{sobre}</span></Link>}
            </li>
          ))}
        </ul>
      </section>
      <section className="border-b border-white/10 px-5 py-10 md:px-8 md:py-14">
        <h2 className="font-univers text-[36px] font-light leading-[1.02] tracking-[-0.025em] md:text-[56px]">Antes da logo oficial</h2>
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
