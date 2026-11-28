"use client";

/* Os movimentos: tudo o que foi feito em movimento, da Entrega 1 à logo
   oficial, numa página só, rodada por rodada, para apresentar junto. Cada
   série é uma fileira de peças na mesma altura (a largura sai da proporção
   de cada uma); os vídeos tocam só quando estão à vista. Um índice no topo
   leva a cada rodada. Fora do brand book: a maior parte é anterior à logo
   oficial. */

import { useEffect, useRef, useState } from "react";
import { RODADAS, TOTAL_DE_MOVIMENTOS, type Peca } from "@/lib/sistema/movimentos-todos";

function Tile({ p }: { p: Peca }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [prop, setProp] = useState(p.w && p.h ? p.w / p.h : 16 / 9);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.15 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <figure className="shrink-0" style={{ width: `calc(var(--alt) * ${prop})` }}>
      <div className="overflow-hidden bg-[#111110]" style={{ height: "var(--alt)" }}>
        {p.gif
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={p.src} alt={p.titulo} loading="lazy" className="h-full w-full object-contain"
                 onLoad={e => { const i = e.currentTarget; if (i.naturalWidth) setProp(i.naturalWidth / i.naturalHeight); }} />
          : <video ref={ref} src={p.src} poster={p.cartaz} muted loop playsInline preload="none" aria-label={p.titulo}
                   className="h-full w-full object-contain"
                   onLoadedMetadata={e => { const v = e.currentTarget; if (v.videoWidth) setProp(v.videoWidth / v.videoHeight); }} />}
      </div>
      <figcaption className="mt-2 font-univers text-[12px] leading-snug text-branco/45">{p.titulo}</figcaption>
    </figure>
  );
}

export function MovimentosView() {
  return (
    <main className="pb-32">
      <section className="border-b border-white/10 px-5 py-10 md:px-10 md:py-16">
        <p className="font-univers text-[11px] uppercase tracking-[0.28em] text-branco/40">Fora do brand book · da Entrega 1 à logo oficial</p>
        <h1 className="mt-6 font-univers text-[44px] font-light leading-[1.02] tracking-[-0.025em] md:text-[80px]">Os movimentos</h1>
        <p className="mt-6 max-w-[760px] font-univers text-[17px] font-light leading-relaxed text-branco/60 md:text-[19px]">
          Tudo o que fizemos em movimento, junto: {TOTAL_DE_MOVIMENTOS} peças em {RODADAS.length} rodadas, na ordem em que foram feitas.
          Até outubro, com as assinaturas de cada rodada; em novembro, com a logo oficial.
        </p>
        <ol className="mt-10 grid max-w-[900px] gap-x-10 border-t border-white/10 md:grid-cols-2">
          {RODADAS.map((r, k) => (
            <li key={r.id} className="border-b border-white/10">
              <a href={`#${r.id}`} className="group flex items-baseline gap-4 py-3">
                <span className="w-6 font-univers text-[12px] text-branco/35">{String(k + 1).padStart(2, "0")}</span>
                <span className="font-univers text-[17px] text-branco/80 group-hover:text-branco">{r.nome}</span>
                <span className="ml-auto font-univers text-[12px] text-branco/40">{r.quando} · {r.series.reduce((a, s) => a + s.pecas.length, 0)}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      {RODADAS.map((r, k) => (
        <section key={r.id} id={r.id} className="scroll-mt-[72px] border-b border-white/10 px-5 py-14 md:px-10 md:py-20" style={{ ["--alt" as string]: "clamp(150px, 26vh, 260px)" }}>
          <header className="mb-12 max-w-[820px]">
            <p className="font-univers text-[12px] text-branco/40">{String(k + 1).padStart(2, "0")} · {r.quando}</p>
            <h2 className="mt-3 font-univers text-[34px] font-light leading-tight tracking-[-0.02em] md:text-[52px]">{r.nome}</h2>
            <p className="mt-4 font-univers text-[16px] font-light leading-relaxed text-branco/55 md:text-[18px]">{r.sobre}</p>
          </header>
          <div className="space-y-12">
            {r.series.map(s => (
              <div key={s.nome}>
                <div className="mb-4 flex flex-wrap items-baseline gap-x-4">
                  <h3 className="font-univers text-[13px] uppercase tracking-[0.2em] text-branco/70">{s.nome}</h3>
                  <span className="font-univers text-[12px] text-branco/35">{s.pecas.length}</span>
                  {s.sobre && <p className="basis-full pt-1 font-univers text-[14px] font-light text-branco/45">{s.sobre}</p>}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-5">
                  {s.pecas.map(p => <Tile key={p.src} p={p} />)}
                </div>
              </div>
            ))}
          </div>
          {r.ao_vivo && (
            <a href={r.ao_vivo.href} target="_blank" rel="noreferrer" className="mt-12 inline-block font-univers text-[13px] uppercase tracking-[0.22em] text-branco/60 underline decoration-white/20 underline-offset-[10px] hover:text-branco">
              {r.ao_vivo.titulo} ↗
            </a>
          )}
        </section>
      ))}
    </main>
  );
}
