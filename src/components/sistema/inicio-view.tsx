"use client";

import Link from "next/link";
import { MARCOS, ORDEM_MARCOS, SECOES, paginasDe, rotaSecao } from "@/lib/sistema/itens";
import { diasAte, useAndamento, usePorMarco } from "./revisao";
import { Progresso } from "./tarefa";

export function InicioView() {
  const por = usePorMarco();
  const { montado } = useAndamento();
  return (
    <main className="px-5 pb-32 md:px-8">
      <section className="max-w-[880px] py-12 md:py-16">
        <p className="font-neue-montreal-mono text-[12px] uppercase tracking-[0.12em] text-branco/40">Etapa final · Téra Bradesco</p>
        <h1 className="mt-4 text-[40px] leading-[1.04] tracking-[-0.02em] md:text-[58px]">Da matéria à luz</h1>
        <p className="mt-7 text-[17px] leading-relaxed text-branco/70">
          A entrega final, página por página: o brand book de 30 páginas, com tudo o que já construímos nas
          entregas e no laboratório — logo, tipografia, cor, grid, grafismos, imagem e as regras que seguram
          tudo. Em movimento desde o primeiro quadro.
        </p>
        <p className="mt-4 text-[17px] leading-relaxed text-branco/70">
          O que já foi apresentado está aprovado. O que falta está no processo, com o encontro em que sai.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href={rotaSecao(SECOES[0])} className="rounded-full bg-branco px-5 py-2.5 text-[14px] text-preto hover:bg-white/85">Abrir o brand book →</Link>
          <Link href="/escopo" className="rounded-full border border-white/20 px-5 py-2.5 text-[14px] hover:border-white/50">O escopo inteiro</Link>
          <Link href="/processo" className="rounded-full border border-white/20 px-5 py-2.5 text-[14px] hover:border-white/50">O processo</Link>
        </div>
      </section>

      <section className="border-t border-white/10 py-10">
        <h2 className="mb-5 text-[13px] uppercase tracking-[0.16em] text-branco/60">O calendário</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {ORDEM_MARCOS.map(m => {
            const c = por[m];
            const d = montado ? diasAte(MARCOS[m].data) : -1;
            return (
              <Link key={m} href={`/processo#${m}`} className="rounded-xl border border-white/10 p-5 transition hover:border-white/30">
                <p className="font-neue-montreal-mono text-[11px] text-branco/45">{MARCOS[m].dia}{d >= 0 ? ` · ${d === 0 ? "hoje" : `em ${d} dia${d > 1 ? "s" : ""}`}` : ""}</p>
                <p className="mt-1 text-[20px]">{MARCOS[m].nome}</p>
                <p className="mt-1.5 text-[13px] leading-snug text-branco/55">{MARCOS[m].sobre}</p>
                <div className="mt-4"><Progresso c={c} /></div>
                <p className="mt-1.5 font-neue-montreal-mono text-[11px] text-branco/50">{c.pronto} de {c.total} tarefas prontas</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-t border-white/10 py-10">
        <h2 className="mb-5 text-[13px] uppercase tracking-[0.16em] text-branco/60">O brand book · 30 páginas</h2>
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2 xl:grid-cols-4">
          {SECOES.map(s => (
            <div key={s.id}>
              <Link href={rotaSecao(s)} className="group flex items-baseline justify-between gap-3 border-b border-white/15 pb-2">
                <span className="text-[17px] group-hover:underline group-hover:underline-offset-4">{s.nome}</span>
                <span className="font-neue-montreal-mono text-[11px] text-branco/40">{paginasDe(s)}</span>
              </Link>
              <ol className="mt-2 space-y-1">
                {s.paginas.map(p => (
                  <li key={p.n}>
                    <Link href={`${rotaSecao(s)}#p${p.n}`} className="flex gap-3 text-[13px] text-branco/60 hover:text-branco">
                      <span className="w-9 shrink-0 font-neue-montreal-mono text-[11px] text-branco/35">{p.n}</span>{p.titulo}
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
