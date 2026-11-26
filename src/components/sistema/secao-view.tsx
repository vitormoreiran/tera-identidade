"use client";

/* Uma seção do brand book, lida em telas: a abertura da seção, e cada
   página como uma ou mais telas cheias com o que está sendo entregue; as
   páginas que ainda não existem são uma linha fina. A rolagem encaixa tela a
   tela. O andamento (o que falta produzir) fica no Processo. */

import Link from "next/link";
import { useEffect } from "react";
import { SECOES, paginasDe, rotaSecao, secaoPorId } from "@/lib/sistema/itens";
import { Pendente, TelaDaPeca, TelaDeSecao } from "./leitura";
import { TELAS } from "./telas-livro";

export function SecaoView({ id }: { id: string }) {
  const s = secaoPorId(id)!;
  const k = SECOES.indexOf(s);
  const prox = SECOES[k + 1];

  // a rolagem encaixa nas telas, só nesta leitura
  useEffect(() => {
    const h = document.documentElement;
    h.style.scrollSnapType = "y proximity";
    h.style.scrollPaddingTop = "72px";
    return () => { h.style.scrollSnapType = ""; h.style.scrollPaddingTop = ""; };
  }, []);

  return (
    <main>
      <TelaDeSecao n={String(k + 1).padStart(2, "0")} nome={s.nome} paginas={paginasDe(s)} />
      {s.paginas.map(p => {
        const propria = TELAS[p.n];
        if (propria) return <div key={p.n} id={`p${p.n}`}>{propria()}</div>;
        // na leitura entra o que é entrega (o apresentado, a logo oficial e o que já é do sistema);
        // a base do laboratório é material de produção e fica fora até virar entrega;
        // o que foi apresentado com uma logo anterior à oficial também fica fora
        const entregues = (p.temos ?? []).filter(i => !i.foraDaLeitura && (i.origem !== "Base · laboratório" || i.naLeitura));
        if (entregues.length > 0) return (
          <div key={p.n} id={`p${p.n}`}>
            {entregues.map(i => <TelaDaPeca key={i.id} i={i} rotulo={`${p.titulo} · ${i.titulo}`} pagina={p.n} />)}
          </div>
        );
        return <div key={p.n} id={`p${p.n}`}><Pendente p={p} /></div>;
      })}
      <div className="flex justify-end bg-preto px-6 py-16 md:px-10">
        {prox
          ? <Link href={rotaSecao(prox)} className="font-univers text-[13px] uppercase tracking-[0.24em] text-branco/60 hover:text-branco">{prox.nome} →</Link>
          : <Link href="/escopo" className="font-univers text-[13px] uppercase tracking-[0.24em] text-branco/60 hover:text-branco">O escopo →</Link>}
      </div>
    </main>
  );
}
