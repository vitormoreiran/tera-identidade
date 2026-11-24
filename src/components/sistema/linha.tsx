"use client";

/* Uma linha da lista: a prévia, o que é, a decisão e a nota. Clicar na prévia
   (ou Enter) abre a peça inteira logo abaixo, no lugar; de novo, recolhe.
   Ferramentas e páginas abrem em outra aba, avisado. */

import { forwardRef, useEffect, useRef } from "react";
import { DECISOES, ORDEM_DECISOES, type Decisao, type Item, type Video } from "@/lib/sistema/itens";
import { quandoCurto, useRevisao } from "./revisao";
import { TODAS_AS_SECOES } from "./secao-sozinha";

export function VideoVisivel({ src, cartaz, className = "", controles = false }: { src: string; cartaz?: string; className?: string; controles?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);
  return <video ref={ref} src={src} poster={cartaz} muted loop playsInline controls={controles} preload="none" className={className} />;
}

const tipo = (i: Item) => (i.abrir ? (Object.keys(i.abrir)[0] as keyof typeof ACAO) : undefined);
const ACAO = {
  secao: "ver inteiro, aqui",
  capitulo: "ver o capítulo inteiro, aqui",
  video: "ver o vídeo, aqui",
  imagem: "ver a imagem, aqui",
  serie: "ver a série, aqui",
  ferramenta: "abrir a ferramenta em outra aba ↗",
  pagina: "abrir a página em outra aba ↗",
};
const foraDaqui = (i: Item) => { const t = tipo(i); return t === "ferramenta" || t === "pagina"; };
const enderecoFora = (i: Item) => (i.abrir && "ferramenta" in i.abrir ? i.abrir.ferramenta : i.abrir && "pagina" in i.abrir ? i.abrir.pagina : undefined);

function Previa({ i }: { i: Item }) {
  if (!i.previa) return (
    <div className="flex h-full w-full items-center justify-center"
         style={{ background: "repeating-linear-gradient(135deg, rgba(247,247,245,.035) 0 10px, transparent 10px 20px)" }}>
      <span className="font-neue-montreal-mono text-[11px] uppercase tracking-[0.14em] text-branco/40">a desenvolver</span>
    </div>
  );
  if (i.previa.endsWith(".mp4")) return <VideoVisivel src={i.previa} className="h-full w-full object-cover" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={i.previa} alt="" loading="lazy" className="h-full w-full object-cover object-top" />;
}

export function Escolha({ d, aoEscolher }: { d?: Decisao; aoEscolher: (d: Decisao | undefined) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Decisão">
      {ORDEM_DECISOES.map(o => {
        const sel = d === o;
        return (
          <button key={o} type="button" role="radio" aria-checked={sel} title={`${DECISOES[o].sobre} (tecla ${DECISOES[o].tecla})`}
                  onClick={e => { e.stopPropagation(); aoEscolher(sel ? undefined : o); }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] transition ${sel ? "border-transparent text-preto" : "border-white/12 text-branco/70 hover:border-white/35 hover:text-branco"}`}
                  style={sel ? { background: DECISOES[o].cor } : undefined}>
            {!sel && <span className="h-1.5 w-1.5 rounded-full" style={{ background: DECISOES[o].cor }} />}
            {DECISOES[o].nome}
            <span className={`font-neue-montreal-mono text-[10px] ${sel ? "text-preto/50" : "text-branco/30"}`}>{DECISOES[o].tecla}</span>
          </button>
        );
      })}
    </div>
  );
}

type Props = { i: Item; n: string; focada: boolean; aberta: boolean; validavel: boolean; aoFocar: () => void; aoAlternar: () => void; aoDecidir?: () => void };

export const Linha = forwardRef<HTMLElement, Props>(function Linha({ i, n, focada, aberta, validavel, aoFocar, aoAlternar, aoDecidir }, ref) {
  const { de, decidir, anotar } = useRevisao();
  const r = de(i.id);
  const t = tipo(i);
  const fora = foraDaqui(i);

  const clicarPrevia = () => {
    aoFocar();
    if (fora) { const u = enderecoFora(i); if (u) window.open(u, "_blank", "noopener"); }
    else if (t) aoAlternar();
  };

  return (
    <article ref={ref} tabIndex={-1} onFocus={aoFocar} onClick={aoFocar} data-item={i.id}
             className={`scroll-mt-[150px] border-b border-white/8 outline-none transition ${focada ? "bg-white/[0.035]" : ""}`}>
      <div className="grid gap-5 px-5 py-6 md:grid-cols-[minmax(0,44%)_minmax(0,1fr)] md:px-8">
        <button type="button" onClick={clicarPrevia} disabled={!t}
                className={`group relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#111110] text-left ring-1 transition disabled:cursor-default ${focada ? "ring-white/40" : "ring-white/8"} ${t ? "hover:ring-white/50" : ""}`}
                aria-label={t ? `${ACAO[t]}: ${i.titulo}` : i.titulo} aria-expanded={!fora && t ? aberta : undefined}>
          <Previa i={i} />
          {t && (
            <span className="absolute bottom-2.5 left-2.5 rounded-full bg-preto/85 px-2.5 py-1 font-neue-montreal-mono text-[10.5px] text-branco/90">
              {aberta && !fora ? "recolher ↑" : ACAO[t]}
            </span>
          )}
        </button>

        <div className="flex min-w-0 flex-col gap-4">
          <div>
            <p className="font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.12em] text-branco/40">{n} · {i.origem}</p>
            <h3 className="mt-1.5 text-[19px] leading-snug text-branco">{i.titulo}</h3>
            {i.sobre && <p className="mt-2 max-w-[560px] text-[13.5px] leading-relaxed text-branco/55">{i.sobre}</p>}
          </div>
          {validavel && (
            <div className="mt-auto flex flex-col gap-3">
              <Escolha d={r.d} aoEscolher={d => { decidir(i.id, d); if (d) aoDecidir?.(); }} />
              {r.quem && <p className="font-neue-montreal-mono text-[10.5px] text-branco/40">{r.d ? "decidido" : "anotado"} por {r.quem} · {quandoCurto(r.quando)}</p>}
              <textarea key={`${i.id}-${r.nota ?? ""}`} defaultValue={r.nota} rows={1} data-nota={i.id}
                        placeholder="Nota (tecla N): o que ajustar, quem faz, para quando…"
                        onBlur={e => anotar(i.id, e.target.value.trim())}
                        onKeyDown={e => { if (e.key === "Escape") (e.target as HTMLTextAreaElement).blur(); }}
                        className="w-full resize-y rounded-lg border border-white/10 bg-transparent px-3 py-2 text-[13px] text-branco placeholder:text-branco/30 focus:border-white/35 focus:outline-none" />
            </div>
          )}
        </div>
      </div>

      {aberta && !fora && i.abrir && (
        <div className="border-t border-white/8 bg-preto">
          <Inteiro i={i} />
          <div className="flex justify-center py-4">
            <button type="button" onClick={aoAlternar} className="rounded-full border border-white/15 px-4 py-1.5 text-[12.5px] text-branco/70 hover:border-white/45">recolher ↑</button>
          </div>
        </div>
      )}
    </article>
  );
});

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
