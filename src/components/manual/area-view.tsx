"use client";

/* Uma área do manual, numa página só: o cabeçalho (o número, o verbo, o
   nome e o que a área diz), o índice dos capítulos, e os capítulos, cada um
   com o número e o título à esquerda, o texto à direita e as figuras
   embaixo. As figuras são as telas do livro em modo manual (blocos, não
   telas cheias) ou os palcos vivos do movimento. No fim, a próxima área. */

import Link from "next/link";
import { AREAS, paginaDoLivro, type Area, type Bloco } from "@/lib/sistema/manual";
import { ModoManual } from "@/components/sistema/leitura";
import { ConteudoDaPagina } from "@/components/sistema/secao-view";
import { FerramentaMotion } from "./motion";
import { BlocoPacote } from "./pacote";

function BlocoDoManual({ b }: { b: Bloco }) {
  if (b === "motion") return <FerramentaMotion />;
  if (b === "pacote") return <BlocoPacote />;
  return null;
}

export function AreaView({ area }: { area: Area }) {
  const k = AREAS.indexOf(area), prox = AREAS[k + 1];
  const claro = area.claro;
  const fio = claro ? "border-black/10" : "border-white/10";
  const fraco = claro ? "text-preto/55" : "text-branco/55";
  return (
    <ModoManual.Provider value={true}>
      {/* no manual nada leva para fora: os links das telas que abriam outra aba (o laboratório, o Poster Lab) saem */}
      <main className={`min-h-screen pb-10 [&_a[target=_blank]]:hidden ${claro ? "bg-[#f4f3f0] text-preto" : "bg-[#0a0a0a] text-branco"}`}>
        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          <header className="pb-10 pt-16 md:pb-14 md:pt-24">
            <p className={`font-univers text-[12px] uppercase tracking-[0.22em] ${fraco}`}><b className="font-normal opacity-100">{area.num}</b> · {area.verbo}</p>
            <h1 className="mt-5 font-univers text-[56px] font-light leading-[0.95] tracking-[-0.035em] md:text-[112px]">{area.nome}</h1>
            <p className="mt-7 max-w-[760px] font-univers text-[18px] font-light leading-relaxed md:text-[21px]">{area.lead}</p>
          </header>

          {/* o índice dos capítulos */}
          <ol className={`grid grid-cols-2 gap-x-6 border-t md:grid-cols-6 ${fio}`}>
            {area.capitulos.map((c, i) => (
              <li key={c.id}>
                <a href={`#${c.id}`} className="group block py-4">
                  <span className={`block font-univers text-[11px] ${fraco}`}>{area.num.replace(/^0/, "")}.{i + 1}</span>
                  <span className="mt-1 block font-univers text-[16px] leading-snug opacity-80 group-hover:opacity-100 md:text-[17px]">{c.titulo}</span>
                </a>
              </li>
            ))}
          </ol>

          {area.capitulos.map((c, i) => {
            const num = `${area.num.replace(/^0/, "")}.${i + 1}`;
            return (
              <section key={c.id} id={c.id} data-capitulo={`${num} ${c.titulo}`} className={`scroll-mt-14 border-t pt-10 md:pt-14 ${fio} ${i === 0 ? "mt-6" : "mt-20 md:mt-28"}`}>
                <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-12">
                  <div>
                    <p className={`font-univers text-[12px] ${fraco}`}>{num}</p>
                    <h2 className="mt-3 font-univers text-[34px] font-light leading-[1.05] tracking-[-0.02em] md:text-[48px]">{c.titulo}</h2>
                  </div>
                  <p className="font-univers text-[16px] font-light leading-relaxed md:pt-8 md:text-[17px]">{c.texto}</p>
                </div>
                <div className="mt-10 space-y-4 md:mt-12">
                  {c.bloco && <BlocoDoManual b={c.bloco} />}
                  {c.paginas?.map(n => {
                    const p = paginaDoLivro(n);
                    return p ? <div key={n} id={`p${n}`} className="scroll-mt-14 space-y-4"><ConteudoDaPagina p={p} /></div> : null;
                  })}
                </div>
              </section>
            );
          })}

          {prox && (
            <Link href={`/marca/${prox.id}`} className={`group mt-28 flex items-baseline justify-between gap-6 border-t py-10 ${fio}`}>
              <span className={`font-univers text-[12px] uppercase tracking-[0.22em] ${fraco}`}>Próxima · {prox.num} · {prox.verbo}</span>
              <span className="font-univers text-[40px] font-light tracking-[-0.02em] transition-transform group-hover:translate-x-1 md:text-[64px]">{prox.nome} →</span>
            </Link>
          )}
        </div>
      </main>
    </ModoManual.Provider>
  );
}
