"use client";

/* O início (07/12, a entrega): a entrada (a logo oficial, com os caminhos), o conceito e o livro,
   seção por seção. O trabalho (a pauta, o calendário, o laboratório) foi para o Arquivo. */

import Link from "next/link";
import { LIVRO, paginasNoLivro, rotaSecao } from "@/lib/sistema/itens";
import { Revela, Tela, useEncaixe } from "./leitura";
import { FERRAMENTAS_SITE } from "./telas-aplicacao";

const frase = "font-univers font-light tracking-[-0.022em] [text-wrap:balance]";

const caminho = "font-univers text-[13px] uppercase tracking-[0.14em] text-branco/60 underline decoration-white/20 underline-offset-[10px] transition-colors hover:text-branco hover:decoration-white";

/* a entrada: a logo oficial no centro; os caminhos embaixo, desde o começo */
function Entrada() {
  return (
    <Tela cheia>
      <div className="flex h-[calc(100vh-72px)] w-full flex-col items-center justify-center">
        {/* a logo oficial, inteira e parada (04/12/2026: sai a assinatura em pontos, granulada) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/oficial/tera-bradesco_logo_vertical_branco.svg" alt="Téra Bradesco" className="w-[min(72vw,560px)]" />
        <nav aria-label="Caminhos" className="mt-16 flex flex-wrap items-baseline justify-center gap-x-10 gap-y-5">
          <Link href={rotaSecao(LIVRO[0])} className={caminho}>Brand book →</Link>
          <a href="/tera-bradesco_brand-book.pdf" download className={caminho}>PDF ↓</a>
          <a href={FERRAMENTAS_SITE} target="_blank" rel="noreferrer" className={caminho}>Gerador ↗</a>
          <Link href="/historico" className={caminho}>Arquivo →</Link>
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

      <Tela num="01" rotulo="O conceito">
        <div className="mx-auto max-w-[1100px] text-center">
          <Revela><p className={`${frase} text-[48px] leading-[1.04] md:text-[104px]`}>Da matéria à luz.</p></Revela>
          <Revela atraso={400}>
            <p className="mx-auto mt-12 max-w-[640px] font-univers text-[17px] font-light leading-relaxed text-branco/60 [text-wrap:balance] md:text-[20px]">
              O brand book da Téra Bradesco: a logo, a tipografia, a paleta, o grid, a imagem e as aplicações.
            </p>
          </Revela>
          <Revela atraso={700}>
            <Link href={rotaSecao(LIVRO[0])} className="mt-12 inline-block font-univers text-[13px] uppercase tracking-[0.14em] text-branco/70 underline decoration-white/25 underline-offset-[10px] transition-colors hover:text-branco hover:decoration-white">
              Abrir o brand book →
            </Link>
          </Revela>
        </div>
      </Tela>

      <Tela num="02" rotulo="O brand book">
        <div className="w-full max-w-[1100px]">
        <ol className="w-full border-b border-white/10">
          {LIVRO.map((s, k) => (   /* 11/12: o livro do site, com os nomes e as páginas de hoje */
            <li key={s.id}>
              <Revela atraso={k * 70}>
                <Link href={rotaSecao(s)} className="group grid grid-cols-[44px_1fr_auto] items-baseline gap-4 border-t border-white/10 py-3 md:grid-cols-[64px_1fr_auto] md:py-4">
                  <span className="font-univers text-[12px] text-branco/35">{String(k + 1).padStart(2, "0")}</span>
                  <span className="font-univers text-[26px] font-light leading-tight tracking-[-0.02em] text-branco/80 transition-colors group-hover:text-branco md:text-[42px]">{s.nome}</span>
                  <span className="font-univers text-[12px] uppercase tracking-[0.14em] text-branco/65">{paginasNoLivro(s)}</span>
                </Link>
              </Revela>
            </li>
          ))}
        </ol>
        {/* 09/12: as entregas anteriores ficam como registro, sem explicar cada etapa (é a versão final) */}
        <Revela>
          <Link href="/apresentacao" className={`${caminho} mt-12 inline-block`}>As entregas anteriores, como foram apresentadas →</Link>
        </Revela>
        </div>
      </Tela>

    </main>
  );
}
