"use client";

/* A ficha de um item: a prévia, o que é, de onde veio, a decisão e a nota.
   Clicar na prévia abre o item inteiro no visor. */

import { useEffect, useRef, useState } from "react";
import type { Item } from "@/lib/sistema/itens";
import { DECISOES } from "@/lib/sistema/itens";
import { useRevisao } from "./revisao";
import { Escolha } from "./decisao";

export function VideoVisivel({ src, cartaz, className = "" }: { src: string; cartaz?: string; className?: string }) {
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

const TIPO: Record<string, string> = { secao: "ver a peça", lab: "abrir no laboratório", pagina: "abrir a página", video: "ver o vídeo", imagem: "ver a imagem", serie: "ver a série" };
const tipoDe = (i: Item) => (i.abrir ? Object.keys(i.abrir)[0] : undefined);

export function Previa({ i }: { i: Item }) {
  if (!i.previa) return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2"
         style={{ background: "repeating-linear-gradient(135deg, rgba(247,247,245,.03) 0 10px, transparent 10px 20px)" }}>
      <span className="font-neue-montreal-mono text-[11px] uppercase tracking-[0.14em] text-branco/40">a desenvolver</span>
      {i.frente && <span className="font-neue-montreal-mono text-[11px] text-branco/30">{i.frente}</span>}
    </div>
  );
  if (i.previa.endsWith(".mp4")) return <VideoVisivel src={i.previa} className="h-full w-full object-cover" />;
  const svg = i.previa.endsWith(".svg");
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={i.previa} alt="" loading="lazy" className={`h-full w-full ${svg ? "object-contain p-[10%]" : "object-cover object-top"}`} />;
}

export function Ficha({ i, aoAbrir }: { i: Item; aoAbrir: (i: Item) => void }) {
  const { de, decidir, anotar } = useRevisao();
  const r = de(i.id);
  const [notando, setNotando] = useState(false);
  const tipo = tipoDe(i);
  const cor = r.d ? DECISOES[r.d].cor : undefined;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border bg-white/[0.02] transition"
             style={{ borderColor: cor ? cor + "66" : "rgba(255,255,255,.08)" }}>
      <button type="button" disabled={!i.abrir} onClick={() => aoAbrir(i)}
              className="group relative block aspect-[16/10] w-full overflow-hidden bg-[#111110] text-left disabled:cursor-default"
              aria-label={i.abrir ? `Abrir: ${i.titulo}` : i.titulo}>
        <Previa i={i} />
        {tipo && (
          <span className="absolute bottom-2.5 right-2.5 rounded-full bg-preto/85 px-2.5 py-1 font-neue-montreal-mono text-[10.5px] text-branco/85 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
            {TIPO[tipo]} ↗
          </span>
        )}
      </button>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="font-neue-montreal-mono text-[10px] uppercase tracking-[0.1em] text-branco/35">
            {i.origem}{i.frente && i.origem !== "A desenvolver" ? "" : i.frente ? ` · ${i.frente}` : ""}
          </p>
          <h3 className="mt-1 text-[15px] leading-snug text-branco">{i.titulo}</h3>
          {i.sobre && <p className="mt-1.5 text-[12.5px] leading-relaxed text-branco/50">{i.sobre}</p>}
        </div>
        <div className="mt-auto flex flex-col gap-2.5">
          <Escolha d={r.d} aoEscolher={d => decidir(i.id, d)} compacto />
          <div className="flex items-center justify-between gap-2">
            {i.sugestao && !r.d
              ? <span className="text-[11.5px] text-branco/35">sugestão: {DECISOES[i.sugestao].nome.toLowerCase()}</span>
              : <span />}
            {!notando && !r.nota && (
              <button type="button" onClick={() => setNotando(true)} className="text-[11.5px] text-branco/45 underline-offset-2 hover:text-branco hover:underline">+ nota</button>
            )}
          </div>
          {(notando || r.nota) && (
            <textarea defaultValue={r.nota} autoFocus={notando && !r.nota} rows={2} placeholder="O que ajustar, quem faz, para quando…"
                      onBlur={e => { anotar(i.id, e.target.value.trim()); setNotando(false); }}
                      className="w-full resize-y rounded-lg border border-white/12 bg-transparent px-3 py-2 text-[12.5px] text-branco placeholder:text-branco/30 focus:border-white/35 focus:outline-none" />
          )}
        </div>
      </div>
    </article>
  );
}
