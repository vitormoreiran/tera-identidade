"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { AREAS, STATUS, chave, type Peca, type Status } from "@/lib/sistema/dados";
import { useContagens, useRevisao } from "./revisao";
import { CartaoPeca, Visor } from "./peca";
import { BlocoFerramenta, BlocoSecao } from "./blocos";
import { Barra, ORDEM, Ponto } from "./status";

export function AreaView({ id }: { id: string }) {
  const i = AREAS.findIndex(a => a.id === id);
  const a = AREAS[i];
  const { statusDe, decidir } = useRevisao();
  const { porArea } = useContagens();
  const [filtro, setFiltro] = useState<Status | null>(null);
  const [aberta, setAberta] = useState<Peca | null>(null);
  const fechar = useCallback(() => setAberta(null), []);
  const c = porArea[a.id];
  const total = ORDEM.reduce((t, s) => t + c[s], 0);
  const ant = AREAS[i - 1], prox = AREAS[i + 1];

  return (
    <main className="px-4 pb-24 md:px-8">
      <section className="grid gap-8 border-b border-white/8 py-12 lg:grid-cols-[1fr_minmax(0,420px)] md:py-16">
        <div>
          <p className="font-neue-montreal-mono text-[12px] tracking-[0.1em] text-branco/40">{a.n}</p>
          <h1 className="mt-2 text-[44px] leading-[1.02] tracking-[-0.02em] md:text-[72px]">{a.nome}</h1>
          <p className="mt-5 max-w-[640px] text-[16px] leading-relaxed text-branco/65">{a.sobre}</p>
        </div>
        <div className="flex flex-col justify-end gap-5">
          <div>
            <p className="mb-2 font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.1em] text-branco/40">O contrato pede</p>
            <ul className="space-y-1 text-[13.5px] text-branco/80">
              {a.contrato.map(x => <li key={x}>— {x}</li>)}
            </ul>
          </div>
          <div>
            <p className="mb-2 font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.1em] text-branco/40">{total} peças</p>
            <Barra c={c} />
          </div>
        </div>
      </section>

      <div className="sticky top-14 z-20 -mx-4 flex gap-1.5 overflow-x-auto border-b border-white/8 bg-preto/90 px-4 py-3 backdrop-blur-md no-scrollbar md:-mx-8 md:px-8">
        <Chip ativo={filtro === null} onClick={() => setFiltro(null)}>Todas <span className="text-current/50">{total}</span></Chip>
        {ORDEM.map(s => c[s] > 0 && (
          <Chip key={s} ativo={filtro === s} onClick={() => setFiltro(f => (f === s ? null : s))}>
            <Ponto s={s} /> {STATUS[s].nome} <span className="opacity-50">{c[s]}</span>
          </Chip>
        ))}
      </div>

      {a.grupos.map(g => {
        const pecas = g.pecas
          .map(p => ({ p, k: chave(a.id, g.nome, p.titulo) }))
          .map(x => ({ ...x, s: statusDe(x.k, x.p.status) }))
          .filter(x => !filtro || x.s === filtro);
        if (!pecas.length) return null;
        // as seções e ferramentas ocupam a largura toda; os cartões seguidos
        // se juntam numa grade
        type X = (typeof pecas)[number];
        const trechos: { cartoes: boolean; itens: X[] }[] = [];
        for (const x of pecas) {
          const cartao = x.p.tipo !== "secao" && x.p.tipo !== "ferramenta";
          const ultimo = trechos[trechos.length - 1];
          if (cartao && ultimo?.cartoes) ultimo.itens.push(x);
          else trechos.push({ cartoes: cartao, itens: [x] });
        }
        return (
          <section key={g.nome} className="border-b border-white/8 pt-12">
            <div className="mb-8 flex flex-col gap-1 md:flex-row md:items-baseline md:gap-6">
              <h2 className="text-[26px] tracking-[-0.01em]">{g.nome}</h2>
              {g.sobre && <p className="max-w-[720px] text-[13.5px] text-branco/50">{g.sobre}</p>}
            </div>
            {trechos.map((t, i) => t.cartoes ? (
              <div key={i} className="grid grid-cols-1 gap-x-6 gap-y-10 pb-12 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                {t.itens.map(({ p, k, s }) => (
                  <CartaoPeca key={k} p={p} s={s} aoDecidir={n => decidir(k, n, p.status)} aoAbrir={setAberta} />
                ))}
              </div>
            ) : t.itens.map(({ p, k, s }) => p.tipo === "secao"
              ? <BlocoSecao key={k} p={p} s={s} aoDecidir={n => decidir(k, n, p.status)} />
              : <BlocoFerramenta key={k} p={p} s={s} aoDecidir={n => decidir(k, n, p.status)} />
            ))}
          </section>
        );
      })}

      <nav className="grid grid-cols-2 gap-4 pt-10">
        {ant ? (
          <Link href={`/${ant.id}`} className="rounded-xl border border-white/10 p-5 transition hover:border-white/30">
            <span className="block font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.1em] text-branco/40">← {ant.n}</span>
            <span className="text-[18px]">{ant.nome}</span>
          </Link>
        ) : <Link href="/" className="rounded-xl border border-white/10 p-5 transition hover:border-white/30"><span className="text-[18px]">← Índice</span></Link>}
        {prox ? (
          <Link href={`/${prox.id}`} className="rounded-xl border border-white/10 p-5 text-right transition hover:border-white/30">
            <span className="block font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.1em] text-branco/40">{prox.n} →</span>
            <span className="text-[18px]">{prox.nome}</span>
          </Link>
        ) : <Link href="/escopo" className="rounded-xl border border-white/10 p-5 text-right transition hover:border-white/30"><span className="text-[18px]">Escopo →</span></Link>}
      </nav>

      <Visor p={aberta} aoFechar={fechar} />
    </main>
  );
}

function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] transition ${ativo ? "bg-branco text-preto" : "border border-white/12 text-branco/70 hover:border-white/35"}`}
    >
      {children}
    </button>
  );
}
