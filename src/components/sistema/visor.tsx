"use client";

/* O visor: o item inteiro em tela cheia, com a decisão à mão no alto. As
   seções da apresentação aparecem como foram apresentadas; as páginas do
   laboratório e as deste site abrem aqui mesmo (mesmo endereço). */

import { useEffect } from "react";
import type { Item, Video } from "@/lib/sistema/itens";
import { useRevisao } from "./revisao";
import { Escolha } from "./decisao";
import { TODAS_AS_SECOES } from "./secao-sozinha";
import { VideoVisivel } from "./ficha";

export function Visor({ i, aoFechar, anterior, proximo }: { i: Item | null; aoFechar: () => void; anterior?: () => void; proximo?: () => void }) {
  const { de, decidir } = useRevisao();

  useEffect(() => {
    if (!i) return;
    const tecla = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "TEXTAREA") return;
      if (e.key === "Escape") aoFechar();
      if (e.key === "ArrowRight" && proximo) proximo();
      if (e.key === "ArrowLeft" && anterior) anterior();
    };
    document.addEventListener("keydown", tecla);
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", tecla); document.body.style.overflow = o; };
  }, [i, aoFechar, anterior, proximo]);
  if (!i || !i.abrir) return null;

  const a = i.abrir;
  const endereco = "lab" in a ? a.lab : "pagina" in a ? a.pagina : "secao" in a ? `/previa/${a.secao[0]}` : undefined;
  let corpo: React.ReactNode = null;
  if ("secao" in a) corpo = <div className="h-full overflow-y-auto">{a.secao.map(id => <div key={id}>{TODAS_AS_SECOES[id]?.()}</div>)}</div>;
  else if ("lab" in a || "pagina" in a) corpo = <iframe key={endereco} src={endereco} title={i.titulo} className="h-full w-full border-0 bg-white" allow="fullscreen; clipboard-write; autoplay" />;
  else if ("video" in a) corpo = <div className="flex h-full items-center justify-center p-6"><video src={a.video} controls autoPlay muted loop playsInline className="max-h-full max-w-full rounded-lg" /></div>;
  else if ("imagem" in a) corpo = (
    <div className="flex h-full items-center justify-center p-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={a.imagem} alt={i.titulo} className={`max-h-full max-w-full rounded-lg object-contain ${a.claro ? "bg-branco" : ""}`} />
    </div>
  );
  else if ("serie" in a) corpo = <Serie videos={a.serie} />;

  return (
    <div role="dialog" aria-modal="true" aria-label={i.titulo} className="fixed inset-0 z-50 flex flex-col bg-preto">
      <div className="flex shrink-0 flex-col gap-3 border-b border-white/10 px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6">
        <div className="min-w-0">
          <p className="font-neue-montreal-mono text-[10px] uppercase tracking-[0.1em] text-branco/40">{i.origem}</p>
          <p className="truncate text-[15px] text-branco">{i.titulo}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Escolha d={de(i.id).d} aoEscolher={d => decidir(i.id, d)} compacto />
          <span className="mx-1 hidden h-5 w-px bg-white/15 md:block" />
          {anterior && <button type="button" onClick={anterior} className="rounded-full border border-white/15 px-3 py-1 text-[12px] text-branco/70 hover:border-white/40" title="Anterior (←)">←</button>}
          {proximo && <button type="button" onClick={proximo} className="rounded-full border border-white/15 px-3 py-1 text-[12px] text-branco/70 hover:border-white/40" title="Próximo (→)">→</button>}
          {endereco && <a href={endereco} target="_blank" rel="noreferrer" className="rounded-full border border-white/15 px-3 py-1 text-[12px] text-branco/70 hover:border-white/40">abrir sozinho ↗</a>}
          <button type="button" onClick={aoFechar} className="rounded-full bg-branco px-3.5 py-1 text-[12px] text-preto hover:bg-white/85">Fechar</button>
        </div>
      </div>
      <div className="min-h-0 flex-1">{corpo}</div>
    </div>
  );
}

function Serie({ videos }: { videos: Video[] }) {
  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="mx-auto grid max-w-[1500px] grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {videos.map(v => (
          <figure key={v.src} className="flex flex-col gap-1.5">
            <div className="aspect-[9/16] overflow-hidden rounded-md bg-[#111110]">
              <VideoVisivel src={v.src} cartaz={v.cartaz} className="h-full w-full object-contain" />
            </div>
            {v.titulo && <figcaption className="font-neue-montreal-mono text-[10px] leading-snug text-branco/45">{v.titulo}</figcaption>}
          </figure>
        ))}
      </div>
    </div>
  );
}
