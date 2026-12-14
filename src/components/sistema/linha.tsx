"use client";

/* Uma linha de material: a prévia, o que é e de onde veio. Clicar na prévia
   abre a peça inteira logo abaixo, no lugar; de novo, recolhe. O que é
   essencial (o conceito, o manifesto, a logo, a tipografia) já chega aberto.
   Ferramentas e páginas abrem em outra aba, avisado. */

import { useVideoDoTom } from "./tom-video";
import { useEffect, useRef, useState } from "react";
import type { Item, Video } from "@/lib/sistema/itens";
import { TODAS_AS_SECOES } from "./secao-sozinha";

export function VideoVisivel({ src: pedido, cartaz, className = "" }: { src: string; cartaz?: string; className?: string }) {
  const src = useVideoDoTom(pedido); // nas seções claras, a versão sobre o Cal, quando há
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);
  return <video ref={ref} src={src} poster={cartaz} muted loop playsInline preload="none" className={className} />;
}

const ACAO = {
  secao: "ver inteiro, aqui",
  capitulo: "ver o capítulo inteiro, aqui",
  video: "ver o vídeo, aqui",
  imagem: "ver a imagem, aqui",
  serie: "ver a série, aqui",
  ferramenta: "abrir a ferramenta em outra aba ↗",
  pagina: "abrir em outra aba ↗",
};
const tipo = (i: Item) => (i.abrir ? (Object.keys(i.abrir)[0] as keyof typeof ACAO) : undefined);
const enderecoFora = (i: Item) => (i.abrir && "ferramenta" in i.abrir ? i.abrir.ferramenta : i.abrir && "pagina" in i.abrir ? i.abrir.pagina : undefined);

function Previa({ i }: { i: Item }) {
  if (!i.previa) return <div className="h-full w-full bg-[#111110]" />;
  if (i.previa.endsWith(".mp4")) return <VideoVisivel src={i.previa} className="h-full w-full object-cover" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={i.previa} alt="" loading="lazy" className="h-full w-full object-cover object-top" />;
}

export function Linha({ i }: { i: Item }) {
  const [aberta, setAberta] = useState(!!i.aberto);
  const t = tipo(i);
  const fora = !!enderecoFora(i);

  // o essencial chega aberto: só o título em cima e a peça inteira
  if (i.aberto && aberta && !fora) return (
    <article className="border-b border-white/8">
      <div className="flex items-baseline gap-4 px-5 py-4 md:px-8">
        <p className="font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.12em] text-branco/40">{i.origem}</p>
        <h4 className="text-[15px] text-branco/85">{i.titulo}</h4>
        {i.sobre && <p className="hidden text-[12.5px] text-branco/45 lg:block">{i.sobre}</p>}
        <button type="button" onClick={() => setAberta(false)} className="ml-auto shrink-0 text-[12px] text-branco/45 hover:text-branco">recolher ↑</button>
      </div>
      <Inteiro i={i} />
    </article>
  );

  const clicar = () => {
    if (fora) { const u = enderecoFora(i); if (u) window.open(u, "_blank", "noopener"); }
    else if (t) setAberta(a => !a);
  };

  return (
    <article className="border-b border-white/8">
      <div className="grid items-center gap-5 px-5 py-5 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)] md:px-8">
        <button type="button" onClick={clicar} disabled={!t}
                className="group relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#111110] text-left ring-1 ring-white/8 transition hover:ring-white/45 disabled:cursor-default"
                aria-label={t ? `${ACAO[t]}: ${i.titulo}` : i.titulo} aria-expanded={!fora && t ? aberta : undefined}>
          <Previa i={i} />
          {t && <span className="absolute bottom-2 left-2 rounded-full bg-preto/85 px-2.5 py-1 font-neue-montreal-mono text-[10px] text-branco/90">{aberta && !fora ? "recolher ↑" : ACAO[t]}</span>}
        </button>
        <div className="min-w-0">
          <p className="font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.12em] text-branco/40">{i.origem}</p>
          <h4 className="mt-1 text-[16px] leading-snug text-branco">{i.titulo}</h4>
          {i.sobre && <p className="mt-1.5 max-w-[560px] text-[13px] leading-relaxed text-branco/55">{i.sobre}</p>}
        </div>
      </div>
      {aberta && !fora && i.abrir && (
        <div className="border-t border-white/8">
          <Inteiro i={i} />
          <div className="flex justify-center py-4">
            <button type="button" onClick={() => setAberta(false)} className="rounded-full border border-white/15 px-4 py-1.5 text-[12.5px] text-branco/70 hover:border-white/45">recolher ↑</button>
          </div>
        </div>
      )}
    </article>
  );
}

function Inteiro({ i }: { i: Item }) {
  const a = i.abrir!;
  if ("secao" in a) return <div>{a.secao.map(id => <div key={id}>{TODAS_AS_SECOES[id]?.()}</div>)}</div>;
  if ("capitulo" in a) return (
    <div className="bg-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={a.capitulo} alt={i.titulo} className="mx-auto block w-full max-w-[1440px]" />
      <div className="flex justify-center bg-preto pt-4">
        <a href={a.lab} target="_blank" rel="noreferrer" className="rounded-full border border-white/15 px-4 py-1.5 text-[12.5px] text-branco/70 hover:border-white/45">abrir no laboratório, em outra aba ↗</a>
      </div>
    </div>
  );
  if ("video" in a) return <div className="flex justify-center p-6"><video src={a.video} controls autoPlay muted loop playsInline className="max-h-[80vh] max-w-full rounded-lg" /></div>;
  // eslint-disable-next-line @next/next/no-img-element
  if ("imagem" in a) return <div className="flex justify-center p-6"><img src={a.imagem} alt={i.titulo} className="max-h-[85vh] max-w-full rounded-lg object-contain" /></div>;
  if ("serie" in a) return <Serie videos={a.serie} />;
  return null;
}

function Serie({ videos }: { videos: Video[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 p-6 sm:grid-cols-3 xl:grid-cols-5">
      {videos.map(v => (
        <figure key={v.src} className="flex flex-col gap-1.5">
          <div className="aspect-[9/16] overflow-hidden rounded-md bg-[#111110]">
            <VideoVisivel src={v.src} cartaz={v.cartaz} className="h-full w-full object-contain" />
          </div>
          {v.titulo && <figcaption className="font-neue-montreal-mono text-[10px] leading-snug text-branco/45">{v.titulo}</figcaption>}
        </figure>
      ))}
    </div>
  );
}
