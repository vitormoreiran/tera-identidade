"use client";

/* Uma seção do brand book, lida como o livro: as páginas, uma depois da
   outra, com o conteúdo inteiro. */

import Link from "next/link";
import { SECOES, paginasDe, rotaSecao, secaoPorId } from "@/lib/sistema/itens";
import { PaginaLivro } from "./livro";

export function SecaoView({ id }: { id: string }) {
  const s = secaoPorId(id)!;
  const k = SECOES.indexOf(s);
  const prox = SECOES[k + 1];

  return (
    <main className="pb-32">
      <section className="border-b border-white/15 px-5 py-12 md:px-8 md:py-16">
        <p className="font-neue-montreal-mono text-[12px] tracking-[0.12em] text-branco/40">Brand book · {paginasDe(s)}</p>
        <h1 className="mt-3 text-[48px] leading-[1] tracking-[-0.02em] md:text-[72px]">{s.nome}</h1>
        <p className="mt-5 max-w-[720px] text-[17px] leading-relaxed text-branco/65">{s.sobre}</p>
        <ol className="mt-8 grid max-w-[720px] gap-1">
          {s.paginas.map(p => (
            <li key={p.n}>
              <a href={`#p${p.n}`} className="flex gap-4 text-[14px] text-branco/65 hover:text-branco">
                <span className="w-12 shrink-0 font-neue-montreal-mono text-[12px] text-branco/40">p. {p.n}</span>{p.titulo}
              </a>
            </li>
          ))}
        </ol>
      </section>

      {s.paginas.map(p => <PaginaLivro key={p.n} p={p} />)}

      <div className="flex justify-end px-5 pt-10 md:px-8">
        {prox
          ? <Link href={rotaSecao(prox)} className="rounded-full bg-branco px-5 py-2.5 text-[14px] text-preto hover:bg-white/85">Próxima seção: {prox.nome} →</Link>
          : <Link href="/escopo" className="rounded-full bg-branco px-5 py-2.5 text-[14px] text-preto hover:bg-white/85">O escopo inteiro →</Link>}
      </div>
    </main>
  );
}
