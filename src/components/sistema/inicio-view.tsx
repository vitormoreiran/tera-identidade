"use client";

/* O início, em telas: a entrada (a assinatura em pontos, ao vivo e
   navegável, com os caminhos), o que é a entrega, o calendário e o livro,
   seção por seção. Uma coisa por tela. */

import Link from "next/link";
import { SECOES, paginasDe, rotaSecao } from "@/lib/sistema/itens";
import { Revela, Tela, useEncaixe } from "./leitura";
import { Calendario } from "./calendario";
import { AssinaturaViva } from "./assinatura-viva";
import { LABORATORIO } from "@/lib/sistema/laboratorio";

const frase = "font-univers font-light tracking-[-0.022em] [text-wrap:balance]";

const caminho = "font-univers text-[13px] uppercase tracking-[0.24em] text-branco/60 underline decoration-white/20 underline-offset-[10px] transition-colors hover:text-branco hover:decoration-white";

/* a entrada: a assinatura em pontos acontecendo ao vivo, como no laboratório,
   e depois parada para girar; os caminhos embaixo, desde o começo */
function Entrada() {
  return (
    <Tela cheia>
      <div className="flex h-[calc(100vh-72px)] w-full flex-col items-center justify-center bg-black">
        <AssinaturaViva className="h-[min(64vh,700px)] w-full" />
        <p className="mt-1 px-6 text-center font-univers text-[11px] uppercase tracking-[0.24em] text-branco/30">arraste para girar<span className="hidden md:inline"> · dois cliques, de novo</span></p>
        <nav aria-label="Caminhos" className="mt-10 flex flex-wrap items-baseline justify-center gap-x-10 gap-y-5">
          <Link href={rotaSecao(SECOES[0])} className={caminho}>Brand book →</Link>
          <Link href="/encontro" className={caminho}>Encontro 1 →</Link>
          <a href="/inicio/" target="_blank" rel="noreferrer" className={caminho}>Laboratório ↗</a>
        </nav>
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
