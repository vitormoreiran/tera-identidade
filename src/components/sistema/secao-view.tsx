"use client";

/* O brand book, lido como um documento só: as oito seções, da Abertura ao
   Fechamento, estão sempre na página, e se rola livremente nos dois sentidos.
   O endereço /secao/<id> diz onde abrir: a página abre já nessa seção (ou na
   página #pN) e, dali em diante, o índice, as setas e os links da pauta só
   rolam até o lugar, sem recarregar nada. O endereço acompanha a seção que
   está na tela, para o cabeçalho, o índice e o link copiado apontarem para o
   lugar certo. O livro se lê como o brand book: sem datas, estados de aprovação
   nem páginas por fazer (essas ficam na pauta do encontro e no processo). */

import { useEffect } from "react";
import { LIVRO, type Secao } from "@/lib/sistema/itens";
import { TelaDaPeca, TelaDeSecao, useEncaixe } from "./leitura";
import { TELAS } from "./telas-livro";
import { AberturaAplicacoes, FechoAplicacoes } from "./telas-aplicacao";
import { lugarDoLivro, rolarAte } from "./lugar";
import { secaoClara } from "./tom";
import "./tom-claro.css";
import { TomClaro } from "./tom-video";

function SecaoCorpo({ s }: { s: Secao }) {
  return (
    <TomClaro.Provider value={secaoClara(s.id)}>
    <div data-secao={s.id} className={secaoClara(s.id) ? "tom-claro" : undefined}>
      <TelaDeSecao nome={s.nome} claro={secaoClara(s.id)} />
      {s.id === "aplicacoes" && <AberturaAplicacoes />}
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
        // a página que ainda não existe não aparece: o livro é lido como o brand book pronto
        return null;
      })}
      {s.id === "aplicacoes" && <FechoAplicacoes />}
    </div>
    </TomClaro.Provider>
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
      {LIVRO.map(s => <SecaoCorpo key={s.id} s={s} />)}
    </main>
  );
}
