"use client";

/* A moldura do site: o cabeçalho fixo (a logo vertical, que sempre volta ao
   início; onde se está; o andamento; anterior e próximo) e o índice lateral
   com a ordem de leitura, que é a do contrato. */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ETAPAS, rota } from "@/lib/sistema/itens";
import { useContagens, useRevisao } from "./revisao";

export function Moldura({ children }: { children: React.ReactNode }) {
  const caminho = usePathname();
  const { por, total } = useContagens();
  const { estado, nome, trocarNome } = useRevisao();
  const i = ETAPAS.findIndex(e => caminho === rota(e));
  const atual = i >= 0 ? ETAPAS[i] : undefined;
  const ant = i > 0 ? ETAPAS[i - 1] : undefined;
  const prox = i >= 0 && i < ETAPAS.length - 1 ? ETAPAS[i + 1] : undefined;
  const onde = atual ? `${atual.n} · ${atual.nome}` : caminho === "/historico" ? "Histórico" : "Início";
  const feitos = total.total - total.validar;

  return (
    <div className="min-h-screen bg-preto text-branco">
      <header className="fixed inset-x-0 top-0 z-40 flex h-[72px] items-center gap-5 border-b border-white/10 bg-preto px-4 md:px-6">
        <Link href="/" aria-label="Voltar ao início" title="Voltar ao início" className="flex h-full shrink-0 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/oficial/tera-bradesco_logo_vertical_branco.svg" alt="Téra Bradesco" className="h-[46px] w-auto" />
        </Link>
        <div className="hidden h-8 w-px bg-white/15 md:block" />
        <div className="min-w-0 flex-1">
          <p className="font-neue-montreal-mono text-[10px] uppercase tracking-[0.14em] text-branco/40">Etapa final · Téra Bradesco</p>
          <p className="truncate text-[15px] text-branco">{onde}</p>
        </div>
        <span className="hidden shrink-0 font-neue-montreal-mono text-[11px] text-branco/50 sm:block">{feitos} de {total.total} decididos</span>
        <button type="button" onClick={trocarNome} title="Trocar o nome" className="hidden shrink-0 items-center gap-1.5 font-neue-montreal-mono text-[11px] text-branco/50 hover:text-branco md:flex">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: estado === "erro" ? "#ef8a7a" : estado === "salvando" || estado === "carregando" ? "#e2b860" : "#8fd19e" }} />
          {estado === "erro" ? "sem conexão" : estado === "salvando" ? "salvando…" : estado === "carregando" ? "carregando…" : "salvo"}{nome ? ` · ${nome}` : ""}
        </button>
        <div className="flex shrink-0 items-center gap-1.5">
          {ant ? <Link href={rota(ant)} title={`${ant.n} ${ant.nome}`} className="rounded-full border border-white/15 px-3 py-1.5 text-[12.5px] text-branco/75 hover:border-white/45 hover:text-branco">← {ant.n}</Link>
               : <span className="rounded-full border border-white/5 px-3 py-1.5 text-[12.5px] text-branco/20">←</span>}
          {prox ? <Link href={rota(prox)} title={`${prox.n} ${prox.nome}`} className="rounded-full bg-branco px-3 py-1.5 text-[12.5px] text-preto hover:bg-white/85">{prox.n} →</Link>
                : !atual ? <Link href={rota(ETAPAS[0])} className="rounded-full bg-branco px-3 py-1.5 text-[12.5px] text-preto hover:bg-white/85">Começar →</Link>
                : <Link href="/" className="rounded-full bg-branco px-3 py-1.5 text-[12.5px] text-preto hover:bg-white/85">Fim · ata →</Link>}
        </div>
      </header>

      <aside className="fixed bottom-0 left-0 top-[72px] z-30 hidden w-[264px] overflow-y-auto border-r border-white/10 bg-preto px-3 py-5 lg:block">
        <p className="px-3 pb-3 font-neue-montreal-mono text-[10px] uppercase tracking-[0.14em] text-branco/35">A ordem do contrato</p>
        <nav aria-label="Etapas">
          {ETAPAS.map(e => {
            const c = por[e.id];
            const a = caminho === rota(e);
            const pronto = c.total > 0 && c.validar === 0;
            return (
              <Link key={e.id} href={rota(e)} aria-current={a ? "page" : undefined}
                    className={`flex items-baseline gap-3 rounded-lg px-3 py-2 transition ${a ? "bg-white/10" : "hover:bg-white/5"}`}>
                <span className="w-7 shrink-0 font-neue-montreal-mono text-[11px] text-branco/40">{e.n}</span>
                <span className={`flex-1 text-[13.5px] leading-snug ${a ? "text-branco" : "text-branco/70"}`}>{e.nome}</span>
                <span className={`shrink-0 font-neue-montreal-mono text-[10.5px] ${pronto ? "text-[#8fd19e]" : "text-branco/35"}`}>
                  {pronto ? "✓" : `${c.total - c.validar}/${c.total}`}
                </span>
              </Link>
            );
          })}
          <div className="my-3 h-px bg-white/10" />
          <Link href="/historico" className={`flex items-baseline gap-3 rounded-lg px-3 py-2 transition ${caminho === "/historico" ? "bg-white/10" : "hover:bg-white/5"}`}>
            <span className="w-7 shrink-0 font-neue-montreal-mono text-[11px] text-branco/40">—</span>
            <span className="flex-1 text-[13.5px] text-branco/50">Histórico (recolhido)</span>
          </Link>
        </nav>
      </aside>

      <div className="pt-[72px] lg:pl-[264px]">{children}</div>
    </div>
  );
}
