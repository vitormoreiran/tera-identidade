"use client";

/* O início, em telas: a entrada (a logo oficial em movimento, uma vez, que
   assenta na logo em 3D, navegável, com os caminhos), o que é a entrega, o calendário e o
   livro, seção por seção. Uma coisa por tela. */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SECOES, paginasDe, rotaSecao } from "@/lib/sistema/itens";
import { Revela, Tela, useEncaixe } from "./leitura";
import { Calendario } from "./calendario";
import { Logo3D } from "./logo-3d";
import { LABORATORIO } from "@/lib/sistema/laboratorio";

const MO = "/media/movimento-oficial/tera-bradesco_movimento_";
const frase = "font-univers font-light tracking-[-0.022em] [text-wrap:balance]";

const caminho = "font-univers text-[13px] uppercase tracking-[0.24em] text-branco/60 underline decoration-white/20 underline-offset-[10px] transition-colors hover:text-branco hover:decoration-white";

/* a entrada: os pontos convergem na logo uma vez, inteiros na tela; ao fim, a
   logo fica no lugar em 3D, para girar, com os caminhos embaixo. Um clique, a roda ou uma tecla
   pulam a entrada; na mesma visita, voltar ao início já cai na logo. */
function Entrada() {
  const [pronta, setPronta] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    let visto = false;
    try { visto = sessionStorage.getItem("tera-entrada") === "1"; } catch {}
    const fim = () => { setPronta(true); try { sessionStorage.setItem("tera-entrada", "1"); } catch {} };
    if (visto || matchMedia("(prefers-reduced-motion: reduce)").matches) { const q = requestAnimationFrame(fim); return () => cancelAnimationFrame(q); }
    const v = video.current;
    v?.play().catch(fim);
    const eventos = ["wheel", "keydown", "touchstart"] as const;
    eventos.forEach(e => window.addEventListener(e, fim, { once: true, passive: true }));
    const t = setTimeout(fim, 8000);       // se o vídeo não vier, a logo vem assim mesmo
    v?.addEventListener("ended", fim);
    v?.addEventListener("error", fim);
    return () => { clearTimeout(t); eventos.forEach(e => window.removeEventListener(e, fim)); v?.removeEventListener("ended", fim); v?.removeEventListener("error", fim); };
  }, []);
  return (
    <Tela cheia>
      <div className="relative flex h-[calc(100vh-72px)] w-full items-center justify-center" onClick={() => setPronta(true)}>
        <video ref={video} src={`${MO}pontos-convergencia-vertical_16x9.mp4`} muted playsInline preload="auto"
               className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-[900ms] ${pronta ? "pointer-events-none opacity-0" : "opacity-100"}`} />
        <div className={`relative flex w-full flex-col items-center transition-opacity delay-200 duration-[1200ms] ease-out ${pronta ? "opacity-100" : "pointer-events-none opacity-0"}`}>
          <Logo3D className="h-[min(58vh,620px)] w-full max-w-[1200px]" />
          <p className="mt-1 font-univers text-[11px] uppercase tracking-[0.24em] text-branco/30">arraste para girar</p>
          <nav aria-label="Caminhos" className="mt-12 flex flex-wrap items-baseline justify-center gap-x-10 gap-y-5">
            <Link href={rotaSecao(SECOES[0])} className={caminho}>Brand book →</Link>
            <Link href="/encontro" className={caminho}>Encontro 1 →</Link>
            <a href="/inicio/" target="_blank" rel="noreferrer" className={caminho}>Laboratório ↗</a>
          </nav>
        </div>
      </div>
    </Tela>
  );
}

export function InicioView() {
  useEncaixe();
  return (
    <main>
      <Entrada />

      <Tela num="01" rotulo="A entrega final">
        <div className="mx-auto max-w-[1100px] text-center">
          <Revela><p className={`${frase} text-[48px] leading-[1.04] md:text-[104px]`}>Da matéria à luz.</p></Revela>
          <Revela atraso={400}>
            <p className="mx-auto mt-12 max-w-[640px] font-univers text-[17px] font-light leading-relaxed text-branco/60 [text-wrap:balance] md:text-[20px]">
              O brand book de 30 páginas, o pacote de arquivos e o handoff. O que já foi apresentado está aprovado; o que falta tem dia para sair.
            </p>
          </Revela>
          <Revela atraso={700}>
            <Link href={rotaSecao(SECOES[0])} className="mt-12 inline-block font-univers text-[13px] uppercase tracking-[0.24em] text-branco/70 underline decoration-white/25 underline-offset-[10px] transition-colors hover:text-branco hover:decoration-white">
              Abrir o brand book →
            </Link>
            <Link href="/encontro" className="ml-10 mt-12 inline-block font-univers text-[13px] uppercase tracking-[0.24em] text-branco/50 underline decoration-white/15 underline-offset-[10px] transition-colors hover:text-branco hover:decoration-white">
              A pauta do Encontro 1 →
            </Link>
          </Revela>
          <Revela atraso={900}>
            <p className="mt-14 font-univers text-[13px] text-branco/40">
              Para a equipe: <Link href="/escopo" className="underline decoration-white/20 underline-offset-4 hover:text-branco">o escopo</Link> · <Link href="/processo" className="underline decoration-white/20 underline-offset-4 hover:text-branco">o processo</Link>
            </p>
          </Revela>
        </div>
      </Tela>

      <Tela num="02" rotulo="O calendário">
        <Calendario />
      </Tela>

      <Tela num="03" rotulo="O brand book · 30 páginas">
        <ol className="w-full max-w-[1100px] border-b border-white/10">
          {SECOES.map((s, k) => (
            <li key={s.id}>
              <Revela atraso={k * 70}>
                <Link href={rotaSecao(s)} className="group grid grid-cols-[44px_1fr_auto] items-baseline gap-4 border-t border-white/10 py-3 md:grid-cols-[64px_1fr_auto] md:py-4">
                  <span className="font-univers text-[12px] text-branco/35">{String(k + 1).padStart(2, "0")}</span>
                  <span className="font-univers text-[26px] font-light leading-tight tracking-[-0.02em] text-branco/80 transition-colors group-hover:text-branco md:text-[42px]">{s.nome}</span>
                  <span className="font-univers text-[11px] uppercase tracking-[0.2em] text-branco/35">{paginasDe(s)}</span>
                </Link>
              </Revela>
            </li>
          ))}
        </ol>
      </Tela>

      <Tela num="04" rotulo="O laboratório">
        <div className="w-full max-w-[1100px]">
          <Revela>
            <p className="mb-10 max-w-[640px] font-univers text-[17px] font-light leading-relaxed text-branco/60 [text-wrap:balance] md:text-[19px]">
              Onde a identidade é construída: as ferramentas, os movimentos, o grid das peças e os arquivos. Abre em outra aba.
            </p>
          </Revela>
          <ol className="border-b border-white/10">
            {LABORATORIO.map((f, k) => (
              <li key={f.href}>
                <Revela atraso={k * 60}>
                  <a href={f.href} target="_blank" rel="noreferrer" className="group grid grid-cols-[44px_1fr_auto] items-baseline gap-4 border-t border-white/10 py-3 md:grid-cols-[64px_minmax(0,0.9fr)_minmax(0,1.4fr)_auto]">
                    <span className="font-univers text-[12px] text-branco/35">{String(k + 1).padStart(2, "0")}</span>
                    <span className="font-univers text-[22px] font-light leading-tight tracking-[-0.02em] text-branco/80 transition-colors group-hover:text-branco md:text-[30px]">{f.nome}</span>
                    <span className="col-span-2 col-start-2 font-univers text-[14px] font-light leading-snug text-branco/50 md:col-span-1 md:col-start-auto">{f.sobre}</span>
                    <span className="row-start-1 col-start-3 font-univers text-[13px] text-branco/40 group-hover:text-branco md:col-start-4">↗</span>
                  </a>
                </Revela>
              </li>
            ))}
          </ol>
        </div>
      </Tela>
    </main>
  );
}
