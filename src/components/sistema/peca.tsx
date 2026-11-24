"use client";

/* Uma peça do sistema: a mídia (imagem, vídeo, vetor, página ou vazio), o
   título, a origem, o status e a nota. Vídeos só tocam quando estão à vista. */

import { useEffect, useRef, useState } from "react";
import type { Peca, Status, Video } from "@/lib/sistema/dados";
import { Seletor } from "./status";

export function VideoVisivel({ src, cartaz, className = "" }: { src: string; cartaz?: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { v.play().catch(() => {}); } else { v.pause(); }
    }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);
  return <video ref={ref} src={src} poster={cartaz} muted loop playsInline preload="none" className={className} />;
}

export type Abrir = (p: Peca) => void;

export function CartaoPeca({ p, s, aoDecidir, aoAbrir }: { p: Peca; s: Status; aoDecidir: (s: Status) => void; aoAbrir: Abrir }) {
  const descarte = s === "descarte";
  const fundo = p.fundo === "claro" ? "bg-branco" : p.fundo === "escuro" ? "bg-[#111110]" : "bg-[#141413]";

  const midia = (() => {
    switch (p.tipo) {
      case "vazio":
        return (
          <div className="flex h-full w-full items-center justify-center p-6 text-center"
               style={{ background: "repeating-linear-gradient(135deg, rgba(247,247,245,.035) 0 10px, transparent 10px 20px)" }}>
            <span className="font-neue-montreal-mono text-[11px] uppercase tracking-[0.12em] text-branco/40">a desenvolver</span>
          </div>
        );
      case "vetor":
        // eslint-disable-next-line @next/next/no-img-element
        return <img src={p.src} alt="" loading="lazy" className="h-full w-full object-contain p-[12%]" />;
      case "video":
        return <VideoVisivel src={p.src!} cartaz={p.cartaz} className="h-full w-full object-cover" />;
      case "serie":
        return (
          <div className="relative h-full w-full">
            <VideoVisivel src={p.src!} cartaz={p.cartaz} className="h-full w-full object-contain" />
            <span className="absolute bottom-2 right-2 rounded-full bg-preto/80 px-2 py-0.5 font-neue-montreal-mono text-[10px] text-branco/80">
              {p.videos?.length} vídeos
            </span>
          </div>
        );
      case "pagina": {
        const img = p.cartaz ?? p.src;
        return (
          <div className="relative h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {img && <img src={img} alt="" loading="lazy" className={`h-full w-full ${img.endsWith(".svg") ? "object-contain p-[14%]" : "object-cover object-top"}`} />}
            <span className="absolute bottom-2 right-2 rounded-full bg-preto/80 px-2 py-0.5 font-neue-montreal-mono text-[10px] text-branco/80">abrir ↗</span>
          </div>
        );
      }
      default:
        // eslint-disable-next-line @next/next/no-img-element
        return <img src={p.src} alt="" loading="lazy" className={`h-full w-full ${p.fundo === "claro" ? "object-contain" : "object-cover"}`} />;
    }
  })();

  const clicavel = p.tipo !== "vazio";
  const quadro = (
    <div className={`relative aspect-[4/3] overflow-hidden rounded-lg ${fundo} ${descarte ? "opacity-40 grayscale" : ""} ${clicavel ? "transition group-hover:ring-1 group-hover:ring-white/30" : "ring-1 ring-inset ring-white/10"}`}>
      {midia}
    </div>
  );

  return (
    <article className="flex flex-col gap-3">
      {clicavel ? (
        <button type="button" onClick={() => aoAbrir(p)} className="group block text-left" aria-label={`Abrir: ${p.titulo}`}>
          {quadro}
        </button>
      ) : quadro}
      <div className="flex flex-col gap-2 px-0.5">
        <div className="flex items-start justify-between gap-3">
          <h3 className={`text-[14px] leading-snug ${descarte ? "text-branco/45 line-through decoration-white/25" : "text-branco"}`}>{p.titulo}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <Seletor s={s} base={p.status} aoEscolher={aoDecidir} />
          <span className="font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.08em] text-branco/35">{p.origem}</span>
        </div>
        {p.nota && <p className="text-[12.5px] leading-relaxed text-branco/50">{p.nota}</p>}
      </div>
    </article>
  );
}

/* a peça em tela cheia: imagem, vídeo, vetor, série de vídeos, ou o link */
export function Visor({ p, aoFechar }: { p: Peca | null; aoFechar: () => void }) {
  useEffect(() => {
    if (!p) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") aoFechar(); };
    document.addEventListener("keydown", esc);
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = o; };
  }, [p, aoFechar]);
  if (!p) return null;

  const fundo = p.fundo === "claro" ? "bg-branco" : "bg-transparent";
  let corpo: React.ReactNode;
  if (p.tipo === "serie" && p.videos) {
    corpo = <Serie videos={p.videos} />;
  } else if (p.tipo === "video") {
    corpo = <video src={p.src} poster={p.cartaz} controls autoPlay muted loop playsInline className="max-h-[78vh] max-w-full rounded-lg" />;
  } else if (p.src && p.tipo !== "pagina") {
    // eslint-disable-next-line @next/next/no-img-element
    corpo = <img src={p.src} alt={p.titulo} className={`max-h-[78vh] max-w-full rounded-lg object-contain ${fundo} ${p.tipo === "vetor" ? "p-[6vh] min-w-[50vw]" : ""}`} />;
  } else {
    // eslint-disable-next-line @next/next/no-img-element
    corpo = p.cartaz ? <img src={p.cartaz} alt={p.titulo} className="max-h-[70vh] max-w-full rounded-lg object-contain" /> : null;
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={p.titulo} className="fixed inset-0 z-50 flex flex-col bg-preto/95 backdrop-blur-sm" onClick={aoFechar}>
      <div className="flex items-center justify-between gap-4 px-4 py-4 md:px-8" onClick={e => e.stopPropagation()}>
        <div className="min-w-0">
          <p className="truncate text-[15px] text-branco">{p.titulo}</p>
          <p className="font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.08em] text-branco/40">{p.origem}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {p.link && (
            <a href={p.link} target="_blank" rel="noreferrer" className="rounded-full bg-branco px-4 py-2 text-[13px] text-preto hover:bg-white/85">
              Abrir {p.tipo === "pagina" ? "a página" : "a origem"} ↗
            </a>
          )}
          <button type="button" onClick={aoFechar} className="rounded-full border border-white/20 px-4 py-2 text-[13px] text-branco hover:border-white/50">Fechar</button>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto px-4 pb-8 md:px-8" onClick={e => e.stopPropagation()}>
        {corpo}
      </div>
    </div>
  );
}

function Serie({ videos }: { videos: Video[] }) {
  return (
    <div className="grid w-full max-w-[1400px] grid-cols-2 gap-4 self-start sm:grid-cols-3 lg:grid-cols-5">
      {videos.map(v => (
        <figure key={v.src} className="flex flex-col gap-1.5">
          <div className="flex aspect-[9/16] items-center justify-center overflow-hidden rounded-md bg-[#111110]">
            <VideoVisivel src={v.src} cartaz={v.cartaz} className="h-full w-full object-contain" />
          </div>
          {v.titulo && <figcaption className="font-neue-montreal-mono text-[10px] leading-snug text-branco/45">{v.titulo}</figcaption>}
        </figure>
      ))}
    </div>
  );
}
