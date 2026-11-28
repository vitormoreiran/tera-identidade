"use client";

/* O brand book, lido como um documento só: as oito seções, da Abertura ao
   Fechamento, estão sempre na página, e se rola livremente nos dois sentidos.
   O endereço /secao/<id> diz onde abrir: a página abre já nessa seção (ou na
   página #pN) e, dali em diante, o índice, as setas e os links da pauta só
   rolam até o lugar, sem recarregar nada. O endereço acompanha a seção que
   está na tela, para o cabeçalho, o índice e o link copiado apontarem para o
   lugar certo. As páginas que ainda não existem são uma linha fina. */

import Link from "next/link";
import { useEffect } from "react";
import { SECOES, paginasDe, type PaginaBB, type Secao } from "@/lib/sistema/itens";
import { Pendente, TelaDaPeca, TelaDeSecao, useEncaixe } from "./leitura";
import { TELAS } from "./telas-livro";
import { lugarDoLivro, rolarAte } from "./lugar";

/* o conteúdo de uma página do livro: as telas próprias dela, ou as peças
   entregues, ou a linha de "em produção" (usado também pelo manual, /marca) */
export function ConteudoDaPagina({ p }: { p: PaginaBB }) {
  const propria = TELAS[p.n];
  if (propria) return <>{propria()}</>;
  // na leitura entra o que é entrega (o apresentado, a logo oficial e o que já é do sistema);
  // a base do laboratório é material de produção e fica fora até virar entrega;
  // o que foi apresentado com uma logo anterior à oficial também fica fora
  const entregues = (p.temos ?? []).filter(i => !i.foraDaLeitura && (i.origem !== "Base · laboratório" || i.naLeitura));
  if (entregues.length > 0) return <>{entregues.map(i => <TelaDaPeca key={i.id} i={i} rotulo={`${p.titulo} · ${i.titulo}`} pagina={p.n} />)}</>;
  return <Pendente p={p} />;
}

function SecaoCorpo({ s, k }: { s: Secao; k: number }) {
  return (
    <div data-secao={s.id}>
      <TelaDeSecao n={String(k + 1).padStart(2, "0")} nome={s.nome} paginas={paginasDe(s)} />
      {s.paginas.map(p => <div key={p.n} id={`p${p.n}`} data-pagina={p.n}><ConteudoDaPagina p={p} /></div>)}
    </div>
  );
}

export function SecaoView({ id }: { id: string }) {
  useEncaixe();

  // ao abrir: direto na seção (ou na página do #pN); enquanto as imagens de cima
  // ainda carregam, o lugar é acertado de novo, até a pessoa mexer na rolagem
  useEffect(() => {
    const alvo = () => lugarDoLivro(location.pathname + location.hash) ?? lugarDoLivro(`/secao/${id}`);
    const ir = () => { const el = alvo(); if (el) rolarAte(el, "instant"); };
    ir();
    let mexeu = false;
    const parar = () => { mexeu = true; };
    const eventos = ["wheel", "touchstart", "keydown", "mousedown"] as const;
    eventos.forEach(e => window.addEventListener(e, parar, { passive: true }));
    const t = [120, 450, 1100, 2200].map(ms => setTimeout(() => { if (!mexeu) ir(); }, ms));
    return () => { t.forEach(clearTimeout); eventos.forEach(e => window.removeEventListener(e, parar)); };
  }, [id]);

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
  }, []);

  return (
    <main>
      {SECOES.map((s, k) => <SecaoCorpo key={s.id} s={s} k={k} />)}
      <div className="flex justify-end bg-preto px-6 py-16 md:px-10">
        <Link href="/escopo" className="font-univers text-[13px] uppercase tracking-[0.24em] text-branco/60 hover:text-branco">O escopo →</Link>
      </div>
    </main>
  );
}
