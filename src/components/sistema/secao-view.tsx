"use client";

/* O brand book, lido em telas e em rolagem contínua: começa na seção pedida
   e, perto do fim dela, a próxima entra embaixo, até o Fechamento. Cada seção
   abre com o nome; cada página é uma ou mais telas cheias com o que está
   sendo entregue; as páginas que ainda não existem são uma linha fina.
   O endereço acompanha a seção que está na tela (sem recarregar), para o
   cabeçalho, o índice e o link copiado apontarem para o lugar certo.
   O andamento (o que falta produzir) fica no Processo. */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SECOES, paginasDe, type Secao } from "@/lib/sistema/itens";
import { Pendente, TelaDaPeca, TelaDeSecao, useEncaixe } from "./leitura";
import { TELAS } from "./telas-livro";

function SecaoCorpo({ s, k }: { s: Secao; k: number }) {
  return (
    <div data-secao={s.id}>
      <TelaDeSecao n={String(k + 1).padStart(2, "0")} nome={s.nome} paginas={paginasDe(s)} />
      {s.paginas.map(p => {
        const propria = TELAS[p.n];
        if (propria) return <div key={p.n} id={`p${p.n}`} data-pagina={p.n}>{propria()}</div>;
        // na leitura entra o que é entrega (o apresentado, a logo oficial e o que já é do sistema);
        // a base do laboratório é material de produção e fica fora até virar entrega;
        // o que foi apresentado com uma logo anterior à oficial também fica fora
        const entregues = (p.temos ?? []).filter(i => !i.foraDaLeitura && (i.origem !== "Base · laboratório" || i.naLeitura));
        if (entregues.length > 0) return (
          <div key={p.n} id={`p${p.n}`} data-pagina={p.n}>
            {entregues.map(i => <TelaDaPeca key={i.id} i={i} rotulo={`${p.titulo} · ${i.titulo}`} pagina={p.n} />)}
          </div>
        );
        return <div key={p.n} id={`p${p.n}`} data-pagina={p.n}><Pendente p={p} /></div>;
      })}
    </div>
  );
}

export function SecaoView({ id }: { id: string }) {
  useEncaixe();
  const inicio = Math.max(0, SECOES.findIndex(s => s.id === id));
  const [ate, setAte] = useState(inicio);           // a última seção já posta na página
  const fim = useRef<HTMLDivElement>(null);
  const ultima = ate >= SECOES.length - 1;

  // perto do fim, a próxima seção entra
  useEffect(() => {
    const el = fim.current;
    if (!el || ultima) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setAte(a => Math.min(a + 1, SECOES.length - 1)); },
      { rootMargin: "0px 0px 120% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ate, ultima]);

  // o endereço acompanha a seção no meio da tela
  useEffect(() => {
    const io = new IntersectionObserver(es => {
      for (const e of es) {
        if (!e.isIntersecting) continue;
        const url = `/secao/${(e.target as HTMLElement).dataset.secao}`;
        if (location.pathname !== url) window.history.replaceState(null, "", url);
      }
    }, { rootMargin: "-50% 0px -50% 0px" });
    document.querySelectorAll("[data-secao]").forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [ate]);

  return (
    <main>
      {SECOES.slice(inicio, ate + 1).map((s, j) => <SecaoCorpo key={s.id} s={s} k={inicio + j} />)}
      <div ref={fim} aria-hidden className="h-px" />
      {ultima && (
        <div className="flex justify-end bg-preto px-6 py-16 md:px-10">
          <Link href="/escopo" className="font-univers text-[13px] uppercase tracking-[0.24em] text-branco/60 hover:text-branco">O escopo →</Link>
        </div>
      )}
    </main>
  );
}
