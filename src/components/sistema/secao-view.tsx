"use client";

/* Uma seção do brand book, página por página: o que já temos (apresentado =
   aprovado; laboratório = base) e o que falta, com o marco e o estado. */

import Link from "next/link";
import { SECOES, paginasDe, rotaSecao, secaoPorId } from "@/lib/sistema/itens";
import { Linha } from "./linha";
import { TarefaLinha } from "./tarefa";

export function SecaoView({ id }: { id: string }) {
  const s = secaoPorId(id)!;
  const k = SECOES.indexOf(s);
  const prox = SECOES[k + 1];

  return (
    <main className="pb-32">
      <section className="border-b border-white/10 px-5 py-10 md:px-8 md:py-14">
        <p className="font-neue-montreal-mono text-[12px] tracking-[0.12em] text-branco/40">Brand book · {paginasDe(s)}</p>
        <h1 className="mt-3 text-[40px] leading-[1.02] tracking-[-0.02em] md:text-[60px]">{s.nome}</h1>
        <p className="mt-4 max-w-[720px] text-[16px] leading-relaxed text-branco/60">{s.sobre}</p>
        <nav className="mt-6 flex flex-wrap gap-1.5" aria-label="Páginas desta seção">
          {s.paginas.map(p => (
            <a key={p.n} href={`#p${p.n}`} className="rounded-full border border-white/12 px-3 py-1 text-[12px] text-branco/65 hover:border-white/40 hover:text-branco">
              <span className="font-neue-montreal-mono text-branco/40">p. {p.n}</span> {p.titulo}
            </a>
          ))}
        </nav>
      </section>

      {s.paginas.map(p => (
        <section key={p.n} id={`p${p.n}`} className="scroll-mt-[72px] border-b border-white/10">
          <div className="sticky top-[72px] z-20 flex items-baseline gap-4 border-b border-white/10 bg-preto/95 px-5 py-3.5 backdrop-blur md:px-8">
            <span className="font-neue-montreal-mono text-[12px] text-branco/45">p. {p.n}</span>
            <h2 className="text-[18px] text-branco">{p.titulo}</h2>
            {p.sobre && <p className="hidden text-[12.5px] text-branco/45 md:block">{p.sobre}</p>}
          </div>
          {p.temos && p.temos.length > 0 && (
            <div>
              <p className="px-5 pt-4 font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.14em] text-branco/35 md:px-8">O que temos</p>
              {p.temos.map(i => <Linha key={i.id} i={i} />)}
            </div>
          )}
          {p.tarefas && p.tarefas.length > 0 && (
            <div className="bg-white/[0.015]">
              <p className="px-5 pt-4 font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.14em] text-branco/35 md:px-8">O que falta</p>
              {p.tarefas.map(t => <TarefaLinha key={t.id} t={t} />)}
            </div>
          )}
        </section>
      ))}

      <div className="flex justify-end px-5 pt-10 md:px-8">
        {prox
          ? <Link href={rotaSecao(prox)} className="rounded-full bg-branco px-5 py-2.5 text-[14px] text-preto hover:bg-white/85">Próxima seção: {prox.nome} →</Link>
          : <Link href="/processo" className="rounded-full bg-branco px-5 py-2.5 text-[14px] text-preto hover:bg-white/85">Ver o processo →</Link>}
      </div>
    </main>
  );
}
