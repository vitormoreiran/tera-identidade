"use client";

/* O início do manual, em telas: a entrada (a assinatura em pontos, ao vivo e
   navegável), o conceito e o manifesto (as páginas 3 a 6 do livro, com as
   âncoras #p3…#p6, para a pauta), e o índice do manual: as áreas e os
   capítulos de cada uma. Nada leva para fora do manual. */

import Link from "next/link";
import { Revela, Tela, useEncaixe } from "./leitura";
import { AssinaturaViva } from "./assinatura-viva";
import { ConteudoDaPagina } from "./secao-view";
import { AREAS, paginaDoLivro } from "@/lib/sistema/manual";

const caminho = "font-univers text-[13px] uppercase tracking-[0.24em] text-branco/60 underline decoration-white/20 underline-offset-[10px] transition-colors hover:text-branco hover:decoration-white";

/* a entrada: a assinatura em pontos acontecendo ao vivo, e depois parada para girar */
function Entrada() {
  return (
    <Tela cheia>
      <div className="flex h-[calc(100vh-56px)] w-full flex-col items-center justify-center bg-black">
        <AssinaturaViva className="h-[min(64vh,700px)] w-full" />
        <p className="mt-1 px-6 text-center font-univers text-[11px] uppercase tracking-[0.24em] text-branco/30">arraste para girar<span className="hidden md:inline"> · dois cliques, de novo</span></p>
        <nav aria-label="Caminhos" className="mt-10 flex flex-wrap items-baseline justify-center gap-x-10 gap-y-5">
          <Link href="/marca/identidade" className={caminho}>O manual da marca →</Link>
          <Link href="/encontro" className={caminho}>Encontro 1 →</Link>
        </nav>
      </div>
    </Tela>
  );
}

export function InicioView() {
  useEncaixe();
  return (
    <main>
      <Entrada />

      {/* o conceito e o manifesto, como no livro */}
      {["3", "4", "5", "6"].map(n => {
        const p = paginaDoLivro(n);
        return p ? <div key={n} id={`p${n}`} className="scroll-mt-14"><ConteudoDaPagina p={p} /></div> : null;
      })}

      <Tela rotulo="O manual da marca">
        <div className="w-full max-w-[1200px]">
          <ol className="border-b border-white/10">
            {AREAS.map((a, k) => (
              <li key={a.id}>
                <Revela atraso={k * 80}>
                  <Link href={`/marca/${a.id}`} className="group grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 border-t border-white/10 py-5 md:grid-cols-[64px_minmax(0,0.9fr)_minmax(0,1.3fr)] md:py-7">
                    <span className="font-univers text-[12px] text-branco/35">{a.num}</span>
                    <span className="font-univers text-[32px] font-light leading-none tracking-[-0.02em] text-branco/85 transition-colors group-hover:text-branco md:text-[52px]">{a.nome} <span className="text-branco/30 transition-colors group-hover:text-branco">→</span></span>
                    <span className="col-start-2 mt-3 font-univers text-[14px] font-light leading-relaxed text-branco/50 md:col-start-auto md:mt-0">{a.capitulos.map(c => c.titulo).join(" · ")}</span>
                  </Link>
                </Revela>
              </li>
            ))}
          </ol>
        </div>
      </Tela>
    </main>
  );
}
