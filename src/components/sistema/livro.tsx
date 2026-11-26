"use client";

/* O livro em rascunho: cada página do brand book com o conteúdo inteiro, como
   foi apresentado, e um texto curto sobre o que ela diz e o que falta. Sem
   caixas de status (o andamento fica no Processo). */

import { useState } from "react";
import { MARCOS, TEXTO_DA_PAGINA, type Item, type PaginaBB } from "@/lib/sistema/itens";
import { FOLHAS, FontesDoSistema } from "./folhas";
import { TODAS_AS_SECOES } from "./secao-sozinha";
import { VideoVisivel } from "./linha";

/* uma peça, inteira */
export function Peca({ i }: { i: Item }) {
  const a = i.abrir;
  let corpo: React.ReactNode = null;
  if (a && "secao" in a) corpo = <div>{a.secao.map(id => <div key={id}>{TODAS_AS_SECOES[id]?.()}</div>)}</div>;
  else if (a && "capitulo" in a) corpo = (
    <div className="bg-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={a.capitulo} alt={i.titulo} loading="lazy" className="mx-auto block w-full max-w-[1440px]" />
    </div>
  );
  else if (a && "video" in a) corpo = (
    <div className="flex justify-center bg-preto px-5 py-8 md:px-8">
      <VideoVisivel src={a.video} className="max-h-[80vh] w-full max-w-[1280px] rounded-lg object-contain" />
    </div>
  );
  else if (a && "imagem" in a) corpo = (
    <div className="flex justify-center px-5 py-8 md:px-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={a.imagem} alt={i.titulo} loading="lazy" className="max-h-[85vh] max-w-full rounded-lg object-contain" />
    </div>
  );
  else if (a && "serie" in a) corpo = (
    <div className="grid grid-cols-2 gap-4 px-5 py-8 sm:grid-cols-3 md:px-8 xl:grid-cols-5">
      {a.serie.map(v => (
        <figure key={v.src} className="flex flex-col gap-1.5">
          <div className="aspect-[9/16] overflow-hidden rounded-md bg-[#111110]">
            <VideoVisivel src={v.src} cartaz={v.cartaz} className="h-full w-full object-contain" />
          </div>
          {v.titulo && <figcaption className="font-neue-montreal-mono text-[10px] leading-snug text-branco/45">{v.titulo}</figcaption>}
        </figure>
      ))}
    </div>
  );
  else if (a && ("ferramenta" in a || "pagina" in a)) {
    const url = "ferramenta" in a ? a.ferramenta : a.pagina;
    corpo = (
      <div className="flex flex-col items-center gap-4 px-5 py-8 md:px-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {i.previa && <img src={i.previa} alt={i.titulo} loading="lazy" className="w-full max-w-[1280px] rounded-lg ring-1 ring-white/10" />}
        <a href={url} target="_blank" rel="noreferrer" className="rounded-full border border-white/20 px-4 py-2 text-[13px] text-branco/80 hover:border-white/50">
          {"ferramenta" in a ? "Abrir a ferramenta, em outra aba ↗" : "Abrir, em outra aba ↗"}
        </a>
      </div>
    );
  }

  return (
    <figure className="border-t border-white/8">
      <figcaption className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-5 pb-1 pt-5 md:px-8">
        <span className="font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.12em] text-branco/40">{i.origem}</span>
        <span className="text-[14px] text-branco/80">{i.titulo}</span>
        {i.sobre && <span className="text-[12.5px] text-branco/45">{i.sobre}</span>}
      </figcaption>
      {corpo}
    </figure>
  );
}

/* uma página do livro */
export function PaginaLivro({ p }: { p: PaginaBB }) {
  const texto = TEXTO_DA_PAGINA[p.n];
  return (
    <section id={`p${p.n}`} className="scroll-mt-[72px] border-b border-white/15">
      <header className="grid gap-4 px-5 pb-8 pt-14 md:grid-cols-[120px_minmax(0,1fr)] md:px-8">
        <p className="font-neue-montreal-mono text-[13px] text-branco/45">p. {p.n}</p>
        <div className="max-w-[820px]">
          <h2 className="text-[34px] leading-[1.05] tracking-[-0.015em] md:text-[44px]">{p.titulo}</h2>
          {texto && <p className="mt-4 text-[16.5px] leading-relaxed text-branco/70">{texto}</p>}
          {p.tarefas && p.tarefas.length > 0 && (
            <div className="mt-6 border-l border-white/20 pl-4">
              <p className="font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.14em] text-branco/45">Para produzir</p>
              <ul className="mt-2 space-y-1.5">
                {p.tarefas.map(t => (
                  <li key={t.id} className="text-[14.5px] leading-snug text-branco/85">
                    {t.titulo}
                    <span className="ml-2 font-neue-montreal-mono text-[11px] text-branco/40">até o {MARCOS[t.marco].nome.toLowerCase()} · {MARCOS[t.marco].dia}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </header>
      {p.folhas && p.folhas.length > 0 && (
        <div className="flex flex-col gap-6 px-5 pb-10 md:px-8">
          <FontesDoSistema />
          {p.folhas.map(f => (
            <figure key={f} className="mx-auto w-full max-w-[1280px]">
              {FOLHAS[f]?.render()}
              {FOLHAS[f]?.nota && <figcaption className="mt-2 text-[12.5px] text-branco/50">{FOLHAS[f].nota}</figcaption>}
            </figure>
          ))}
        </div>
      )}
      {p.temos?.map(i => <Peca key={i.id} i={i} />)}
      {p.referencia && p.referencia.length > 0 && <Referencia itens={p.referencia} />}
    </section>
  );
}

/* como foi apresentado: recolhido, para consultar */
function Referencia({ itens }: { itens: Item[] }) {
  const [aberta, setAberta] = useState(false);
  return (
    <div className="border-t border-white/8">
      <button type="button" onClick={() => setAberta(a => !a)} className="flex w-full items-baseline gap-3 px-5 py-4 text-left hover:bg-white/[0.03] md:px-8">
        <span className="font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.12em] text-branco/40">Como foi apresentado</span>
        <span className="text-[13px] text-branco/65">{itens.map(i => i.titulo).join(" · ")}</span>
        <span className="ml-auto text-[12.5px] text-branco/50">{aberta ? "recolher ↑" : "ver ↓"}</span>
      </button>
      {aberta && itens.map(i => <Peca key={i.id} i={i} />)}
    </div>
  );
}
