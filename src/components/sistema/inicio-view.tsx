"use client";

/* O início (07/12, a entrega): a entrada (a logo oficial, com os caminhos), o conceito e o livro,
   seção por seção. O trabalho (a pauta, o calendário, o laboratório) foi para o Arquivo. */

import Link from "next/link";
import { SECOES, paginasDe, rotaSecao } from "@/lib/sistema/itens";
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
          <Link href={rotaSecao(SECOES[0])} className={caminho}>Brand book →</Link>
          <a href="/tera-bradesco_brand-book.pdf" download className={caminho}>PDF ↓</a>
          <a href={FERRAMENTAS_SITE} target="_blank" rel="noreferrer" className={caminho}>Gerador ↗</a>
          <Link href="/historico" className={caminho}>Arquivo →</Link>
        </nav>
      </div>
    </Tela>
  );
}

/* O percurso (09/12, pedido do cliente): as duas apresentações anteriores dentro do conceito, com o raciocínio de cada
   uma, e o brand book como o que vale hoje. As frases são as das apresentações (src/components/deck/secoes.tsx e
   src/lib/defesa-conteudo.ts); os links abrem as telas originais, sem reescrever o registro. A marca de cada época
   fica como era: não é a oficial. */
const ENTREGAS: { quando: string; titulo: string; linhas: string[]; fica: string; links: [string, string][]; registro?: boolean }[] = [
  { quando: "Entrega 1", titulo: "Da matéria à luz.", registro: true,
    linhas: ["Onde havia terra, hoje há luz.", "Matéria vem da arquitetura: a geometria que já estava lá. Luz vem do que acontece dentro dela: a obra que muda a cada espetáculo."],
    fica: "O conceito e as duas expressões. A imagem desta entrega, com os arrastos e a arquitetura deformada, volta no brand book como a Primeira entrega.",
    links: [["/previa/conceito", "O conceito"], ["/previa/manifesto", "O manifesto"], ["/previa/materia-racional", "Matéria"], ["/previa/luz-racional", "Luz"]] },
  { quando: "Entrega 2", titulo: "Matriz 1:1 e ponto de perspectiva.", registro: true,
    linhas: ["Toda superfície da sala é uma grade de quadrados.", "O formato muda. A matriz não."],
    fica: "A grade da sala, que posiciona a logo e as peças. A logo desta entrega era um estudo; a oficial está no brand book.",
    links: [["/previa/defesa", "A defesa"], ["/historico", "As versões da marca"]] },
  { quando: "O brand book", titulo: "As duas expressões juntas.",
    linhas: ["Espetáculos multidimensionais.", "Um lugar para espetáculos que ainda não existem."],
    fica: "A imagem da Primeira entrega e a generativa, com os fios, o blur e a profundidade, convivem no key visual, nos posts, nas aplicações e no gerador.",
    links: [] },
];
function Percurso() {
  return (
    <Tela num="02" rotulo="O percurso">
      <div className="w-full max-w-[1100px]">
        <Revela>
          <p className="max-w-[760px] font-univers text-[17px] font-light leading-relaxed text-branco/60 md:text-[20px]">
            A identidade chegou aqui em três passos. As duas primeiras entregas ficam como foram apresentadas, com a marca de cada época; o brand book é o que vale hoje.
          </p>
        </Revela>
        <ol className="mt-12 border-b border-white/10">
          {ENTREGAS.map((e, k) => (
            <li key={e.quando}>
              <Revela atraso={k * 120}>
                <div className="grid gap-x-10 gap-y-4 border-t border-white/10 py-8 md:grid-cols-[200px_1fr] md:py-10">
                  <div>
                    <p className="font-univers text-[12px] uppercase tracking-[0.14em] text-branco/70">{e.quando}</p>
                    {e.registro && <p className="mt-2 font-univers text-[11px] uppercase tracking-[0.14em] text-branco/35">registro · a marca da época</p>}
                  </div>
                  <div>
                    <p className={`${frase} text-[30px] leading-[1.08] md:text-[44px]`}>{e.titulo}</p>
                    <div className="mt-5 space-y-1">
                      {e.linhas.map(l => <p key={l} className="font-univers text-[17px] font-light leading-snug text-branco/80 md:text-[19px]">{l}</p>)}
                    </div>
                    <p className="mt-5 max-w-[680px] font-univers text-[14px] font-light leading-relaxed text-branco/50 md:text-[15px]">{e.fica}</p>
                    <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
                      {e.links.map(([href, nome]) => <Link key={href} href={href} className={caminho}>{nome} →</Link>)}
                      {!e.registro && <Link href={rotaSecao(SECOES[0])} className={caminho}>Abrir o brand book →</Link>}
                      {!e.registro && <a href={FERRAMENTAS_SITE} target="_blank" rel="noreferrer" className={caminho}>Abrir o gerador ↗</a>}
                    </div>
                  </div>
                </div>
              </Revela>
            </li>
          ))}
        </ol>
        <Revela>
          <Link href="/apresentacao" className={`${caminho} mt-10 inline-block`}>As Entregas 1 e 2, inteiras →</Link>
        </Revela>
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
            <Link href={rotaSecao(SECOES[0])} className="mt-12 inline-block font-univers text-[13px] uppercase tracking-[0.14em] text-branco/70 underline decoration-white/25 underline-offset-[10px] transition-colors hover:text-branco hover:decoration-white">
              Abrir o brand book →
            </Link>
          </Revela>
        </div>
      </Tela>

      <Percurso />

      <Tela num="03" rotulo="O brand book">
        <ol className="w-full max-w-[1100px] border-b border-white/10">
          {SECOES.map((s, k) => (
            <li key={s.id}>
              <Revela atraso={k * 70}>
                <Link href={rotaSecao(s)} className="group grid grid-cols-[44px_1fr_auto] items-baseline gap-4 border-t border-white/10 py-3 md:grid-cols-[64px_1fr_auto] md:py-4">
                  <span className="font-univers text-[12px] text-branco/35">{String(k + 1).padStart(2, "0")}</span>
                  <span className="font-univers text-[26px] font-light leading-tight tracking-[-0.02em] text-branco/80 transition-colors group-hover:text-branco md:text-[42px]">{s.nome}</span>
                  <span className="font-univers text-[12px] uppercase tracking-[0.14em] text-branco/65">{paginasDe(s)}</span>
                </Link>
              </Revela>
            </li>
          ))}
        </ol>
      </Tela>

    </main>
  );
}
