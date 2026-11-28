"use client";

/* A leitura do livro: uma coisa por tela, em tela cheia, com o que está sendo
   entregue em destaque e o mínimo de texto em volta. O layout só dá espaço e
   ritmo: sem grade decorativa, sem caixas. Cada tela entra com uma revelação
   suave (respeitando "reduzir movimento"). A rolagem é livre: nada encaixa.
   As páginas que ainda não existem são uma linha fina, não uma tela vazia. */

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { MARCOS, type Item, type PaginaBB } from "@/lib/sistema/itens";
import { TODAS_AS_SECOES } from "./secao-sozinha";
import { VideoVisivel } from "./linha";

/* nas páginas de leitura, o que se abre por âncora para abaixo do cabeçalho
   (a rolagem é livre: sem encaixe, que tirava a autonomia de parar onde se quer) */
export function useEncaixe() {
  useEffect(() => {
    const h = document.documentElement;
    h.style.scrollPaddingTop = "72px";
    return () => { h.style.scrollPaddingTop = ""; };
  }, []);
}

/* o rótulo de tela (número, fio, nome), para cabeçalhos que não são uma tela */
export function RotuloDeTela({ num, children }: { num?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 font-univers text-branco/40">
      {num && <><span className="text-[12px]">{num}</span><span className="h-px w-10 bg-current opacity-60" /></>}
      <span className="text-[11px] uppercase tracking-[0.28em]">{children}</span>
    </div>
  );
}

/* entra quando chega à vista */
export function Revela({ children, atraso = 0, className = "" }: { children: React.ReactNode; atraso?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisto(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`transition-all duration-[1100ms] ease-out motion-reduce:transition-none ${visto ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"} ${className}`}
         style={{ transitionDelay: `${atraso}ms` }}>
      {children}
    </div>
  );
}

/* No manual (/marca), as mesmas telas viram blocos de capítulo: sem a altura
   da janela, com o rótulo em cima e o número da página fora. O conteúdo, as
   medidas e os desenhos são os mesmos. */
export const ModoManual = createContext(false);

/* uma tela: a altura da janela (menos o cabeçalho), o conteúdo no centro e o rótulo discreto */
/* cada tela leva o nome (data-tela), que o índice lateral lista */
export function Tela({ rotulo, nome, num, pagina, claro = false, children, cheia = false }: { rotulo?: string; nome?: string; num?: string; pagina?: string; claro?: boolean; children: React.ReactNode; cheia?: boolean }) {
  const tom = claro ? "text-preto/45" : "text-branco/40";
  const manual = useContext(ModoManual);
  if (manual) return (
    <figure data-tela={nome ?? rotulo ?? ""} className={`relative overflow-hidden ${claro ? "bg-[#f4f3f0] text-preto" : "bg-[#0d0d0c] text-branco"}`}>
      {rotulo && <figcaption className={`px-5 pt-5 font-univers text-[11px] uppercase tracking-[0.22em] md:px-8 md:pt-7 ${tom}`}>{rotulo}</figcaption>}
      <div className={`flex items-center justify-center ${cheia ? "" : "px-5 pb-12 pt-8 md:px-12 md:pb-16 md:pt-10"}`}>{children}</div>
    </figure>
  );
  return (
    <section data-tela={nome ?? rotulo ?? ""} className={`relative flex min-h-[calc(100vh-72px)] snap-start items-center justify-center overflow-hidden ${claro ? "bg-branco text-preto" : "bg-preto text-branco"} ${cheia ? "" : "px-6 py-24 md:px-16"}`}>
      {rotulo && (
        <div className={`absolute left-6 top-7 z-10 flex items-center gap-4 font-univers md:left-12 md:top-10 ${tom}`}>
          {num && <><span className="text-[12px]">{num}</span><span className="h-px w-10 bg-current opacity-60" /></>}
          <span className="text-[11px] uppercase tracking-[0.28em]">{rotulo}</span>
        </div>
      )}
      {pagina && <span className={`absolute bottom-7 right-6 z-10 font-univers text-[11px] tracking-[0.2em] md:bottom-10 md:right-12 ${tom}`}>{pagina}</span>}
      {children}
    </section>
  );
}

/* a abertura de uma seção: só o nome */
export function TelaDeSecao({ n, nome, paginas }: { n: string; nome: string; paginas: string }) {
  return (
    <Tela nome="">
      <Revela className="text-center">
        <p className="font-univers text-[13px] tracking-[0.2em] text-branco/40">{n}</p>
        <h1 className="mt-5 font-univers text-[56px] font-light leading-none tracking-[-0.03em] md:text-[120px]">{nome}</h1>
        <p className="mt-8 font-univers text-[11px] uppercase tracking-[0.28em] text-branco/35">{paginas}</p>
      </Revela>
    </Tela>
  );
}

/* uma página que ainda não existe: uma linha */
export function Pendente({ p }: { p: PaginaBB }) {
  const m = p.tarefas?.[0]?.marco;
  return (
    <div data-tela={p.titulo} data-pendente="" className="flex items-baseline gap-4 border-t border-white/8 bg-preto px-6 py-4 font-univers text-[13px] md:px-10">
      <span className="w-14 shrink-0 text-branco/35">p. {p.n}</span>
      <span className="text-branco/70">{p.titulo}</span>
      <span className="ml-auto text-[11px] uppercase tracking-[0.2em] text-branco/35">em produção{m ? ` · ${MARCOS[m].nome} · ${MARCOS[m].dia}` : ""}</span>
    </div>
  );
}

/* uma peça já entregue, em tela cheia */
export function TelaDaPeca({ i, rotulo, pagina }: { i: Item; rotulo: string; pagina?: string }) {
  const a = i.abrir;
  if (a && "secao" in a) return (
    <div data-tela={rotulo} className="relative snap-start">
      <p className="absolute left-6 top-7 z-10 font-univers text-[11px] uppercase tracking-[0.28em] text-branco/40 mix-blend-difference md:left-12 md:top-10">{rotulo}</p>
      {a.secao.map(id => <div key={id}>{TODAS_AS_SECOES[id]?.()}</div>)}
    </div>
  );
  if (a && "video" in a) return (
    <Tela rotulo={rotulo} pagina={pagina}>
      <Revela className="w-full"><VideoVisivel src={a.video} className="mx-auto max-h-[78vh] w-full max-w-[1500px] object-contain" /></Revela>
    </Tela>
  );
  if (a && "serie" in a) return (
    <Tela rotulo={rotulo} pagina={pagina}>
      <Revela className="w-full">
        <div className="mx-auto grid max-w-[1500px] grid-cols-3 gap-3 md:grid-cols-6">
          {a.serie.slice(0, 12).map(v => (
            <div key={v.src} className="aspect-[9/16] overflow-hidden bg-[#111110]"><VideoVisivel src={v.src} cartaz={v.cartaz} className="h-full w-full object-contain" /></div>
          ))}
        </div>
      </Revela>
    </Tela>
  );
  if (a && "capitulo" in a) return (
    <Tela rotulo={rotulo} pagina={pagina} claro cheia>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <Revela className="w-full"><img loading="lazy" src={a.capitulo} alt={i.titulo} className="mx-auto block w-full max-w-[1440px]" /></Revela>
    </Tela>
  );
  const img = a && "imagem" in a ? a.imagem : i.previa;
  const fora = a && ("ferramenta" in a ? a.ferramenta : "pagina" in a ? a.pagina : undefined);
  return (
    <Tela rotulo={rotulo} pagina={pagina}>
      <Revela className="flex w-full flex-col items-center gap-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {img && <img loading="lazy" src={img} alt={i.titulo} className="max-h-[72vh] w-auto max-w-full object-contain" />}
        {fora && <a href={fora} target="_blank" rel="noreferrer" className="font-univers text-[12px] uppercase tracking-[0.22em] text-branco/55 hover:text-branco">abrir ↗</a>}
      </Revela>
    </Tela>
  );
}
