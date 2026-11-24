"use client";

import Link from "next/link";
import { useState } from "react";
import { CAPITULOS, DECISOES, ORDEM_DECISOES, PAGINAS, rotaDe, todosOsItens, type Decisao, type Item } from "@/lib/sistema/itens";
import { contar, useRevisao } from "./revisao";
import { Andamento, Numeros } from "./decisao";
import { Ficha } from "./ficha";
import { Visor } from "./visor";

type Filtro = Decisao | "validar" | null;

export function PaginaView({ id }: { id: string }) {
  const p = PAGINAS.find(x => x.id === id)!;
  const { de } = useRevisao();
  const c = contar(p, de);
  const [filtro, setFiltro] = useState<Filtro>(null);
  const [aberto, setAberto] = useState<Item | null>(null);

  // a sequência do visor: os itens que abrem, na ordem da página, com o filtro
  const passa = (i: Item) => !filtro || (de(i.id).d ?? "validar") === filtro;
  const sequencia = todosOsItens(p).filter(i => i.abrir && passa(i));
  const pos = aberto ? sequencia.findIndex(x => x.id === aberto.id) : -1;
  const fechar = () => setAberto(null);

  // vizinhos no brand book
  const ci = CAPITULOS.findIndex(x => x.id === p.id);
  const ant = ci > 0 ? CAPITULOS[ci - 1] : undefined;
  const prox = ci >= 0 && ci < CAPITULOS.length - 1 ? CAPITULOS[ci + 1] : undefined;

  const chips: { k: Filtro; nome: string; n: number; cor?: string }[] = [
    { k: null, nome: "Todos", n: c.total },
    { k: "validar", nome: "A validar", n: c.validar },
    ...ORDEM_DECISOES.map(o => ({ k: o as Filtro, nome: DECISOES[o].nome, n: c[o], cor: DECISOES[o].cor })),
  ];

  return (
    <main className="px-4 pb-28 md:px-8">
      <section className="grid gap-8 border-b border-white/8 py-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:py-16">
        <div>
          {p.n && <p className="font-neue-montreal-mono text-[12px] tracking-[0.1em] text-branco/40">Brand book · {p.n}</p>}
          <h1 className="mt-2 text-[44px] leading-[1.02] tracking-[-0.02em] md:text-[68px]">{p.nome}</h1>
          <p className="mt-5 max-w-[680px] text-[16px] leading-relaxed text-branco/60">{p.sobre}</p>
        </div>
        <div className="flex flex-col justify-end gap-5">
          {p.contrato && (
            <div>
              <p className="mb-2 font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.1em] text-branco/40">O contrato pede</p>
              <ul className="space-y-1 text-[13.5px] text-branco/80">{p.contrato.map(x => <li key={x}>— {x}</li>)}</ul>
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Numeros c={c} />
            <Andamento c={c} />
          </div>
        </div>
      </section>

      <div className="sticky z-20 -mx-4 flex gap-1.5 overflow-x-auto border-b border-white/8 bg-preto/92 px-4 py-3 backdrop-blur-md no-scrollbar md:-mx-8 md:px-8"
           style={{ top: p.n ? 100 : 56 }}>
        {chips.map(ch => (ch.k === null || ch.n > 0) && (
          <button key={String(ch.k)} type="button" aria-pressed={filtro === ch.k} onClick={() => setFiltro(f => (f === ch.k ? null : ch.k))}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] transition ${filtro === ch.k ? "bg-branco text-preto" : "border border-white/12 text-branco/70 hover:border-white/35"}`}>
            {ch.cor && <span className="h-1.5 w-1.5 rounded-full" style={{ background: ch.cor }} />}
            {ch.k === "validar" && <span className="h-1.5 w-1.5 rounded-full border border-current opacity-60" />}
            {ch.nome} <span className="opacity-50">{ch.n}</span>
          </button>
        ))}
      </div>

      {p.grupos.map(g => {
        const itens = g.itens.filter(passa);
        if (!itens.length) return null;
        return (
          <section key={g.nome} className="border-b border-white/8 py-12">
            <div className="mb-7 flex flex-col gap-1 md:flex-row md:items-baseline md:gap-6">
              <h2 className="text-[24px] tracking-[-0.01em]">{g.nome}</h2>
              {g.sobre && <p className="max-w-[720px] text-[13.5px] text-branco/50">{g.sobre}</p>}
              <span className="font-neue-montreal-mono text-[11px] text-branco/30 md:ml-auto">{itens.length}</span>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {itens.map(i => <Ficha key={i.id} i={i} aoAbrir={setAberto} />)}
            </div>
          </section>
        );
      })}

      {p.n && (
        <nav className="grid grid-cols-2 gap-4 pt-10">
          {ant ? <Vizinho href={rotaDe(ant)} rotulo={`← ${ant.n}`} nome={ant.nome} /> : <Vizinho href="/" rotulo="←" nome="Visão geral" />}
          {prox ? <Vizinho href={rotaDe(prox)} rotulo={`${prox.n} →`} nome={prox.nome} direita /> : <Vizinho href="/aplicacoes" rotulo="→" nome="Aplicações" direita />}
        </nav>
      )}

      <Visor i={aberto} aoFechar={fechar}
             anterior={pos > 0 ? () => setAberto(sequencia[pos - 1]) : undefined}
             proximo={pos >= 0 && pos < sequencia.length - 1 ? () => setAberto(sequencia[pos + 1]) : undefined} />
    </main>
  );
}

function Vizinho({ href, rotulo, nome, direita }: { href: string; rotulo: string; nome: string; direita?: boolean }) {
  return (
    <Link href={href} className={`rounded-xl border border-white/10 p-5 transition hover:border-white/30 ${direita ? "text-right" : ""}`}>
      <span className="block font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.1em] text-branco/40">{rotulo}</span>
      <span className="text-[18px]">{nome}</span>
    </Link>
  );
}
