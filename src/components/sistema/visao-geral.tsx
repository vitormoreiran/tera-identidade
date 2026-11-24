"use client";

import Link from "next/link";
import { useState } from "react";
import { ACERVO, APLICACOES, CAPITULOS, CONTRATO, DECISOES, ENTREGAVEIS, FERRAMENTAS, ORDEM_DECISOES, PAGINAS, rotaDe, type Pagina } from "@/lib/sistema/itens";
import { textoDaAta, useContagens, useRevisao } from "./revisao";
import { Andamento, Numeros } from "./decisao";

const CALENDARIO = [
  { data: "25/11", o: "Reunião interna: validar a estrutura, item por item" },
  { data: "1/12", o: "Entrega 3 ao cliente" },
  { data: "7/12", o: "Entrega 4 ao cliente" },
  { data: "11/12", o: "Entrega final: brand book, arquivos e handoff" },
];

export function VisaoGeral() {
  const { por, total } = useContagens();
  const { de, registros, limpar } = useRevisao();
  const [copiado, setCopiado] = useState(false);
  const algum = Object.keys(registros).length > 0;

  const copiar = async () => {
    const t = textoDaAta(de);
    try { await navigator.clipboard.writeText(t); setCopiado(true); setTimeout(() => setCopiado(false), 2000); }
    catch {
      const u = URL.createObjectURL(new Blob([t], { type: "text/markdown" }));
      const l = document.createElement("a"); l.href = u; l.download = "tera-validacao.md"; l.click(); URL.revokeObjectURL(u);
    }
  };

  return (
    <main className="px-4 pb-28 md:px-8">
      <section className="grid gap-12 border-b border-white/8 py-14 lg:grid-cols-[minmax(0,1fr)_440px] lg:py-20">
        <div>
          <p className="font-neue-montreal-mono text-[12px] uppercase tracking-[0.12em] text-branco/40">Etapa final · brand book, arquivos e handoff</p>
          <h1 className="mt-4 max-w-[820px] text-[40px] leading-[1.04] tracking-[-0.02em] md:text-[62px]">Tudo o que temos, para validar junto.</h1>
          <p className="mt-6 max-w-[640px] text-[16px] leading-relaxed text-branco/60">
            O que foi feito nas Entregas 1 e 2 e no laboratório, e o que ainda falta, organizado nos capítulos do
            brand book. Cada item começa a validar: abra, veja inteiro e decida — aprovado, ajustar, descartar ou
            desenvolver — com uma nota, se precisar. Nada sai daqui; o que não entra fica no Acervo.
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/oficial/tera-bradesco_logo_horizontal_branco.svg" alt="Téra Bradesco, a logo oficial de 23/11/2026" className="mt-12 w-full max-w-[520px]" />
        </div>
        <div className="flex flex-col justify-end gap-6">
          <div className="rounded-xl border border-white/10 p-5">
            <div className="flex items-baseline justify-between">
              <p className="text-[15px]">A validação</p>
              <Numeros c={total} />
            </div>
            <div className="mt-3"><Andamento c={total} alto={8} /></div>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12.5px]">
              <li className="flex items-center justify-between text-branco/60"><span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full border border-white/50" />A validar</span><span>{total.validar}</span></li>
              {ORDEM_DECISOES.map(o => (
                <li key={o} className="flex items-center justify-between text-branco/60">
                  <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full" style={{ background: DECISOES[o].cor }} />{DECISOES[o].nome}</span><span>{total[o]}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={copiar} className="rounded-full bg-branco px-4 py-2 text-[13px] text-preto hover:bg-white/85">{copiado ? "Copiada" : "Copiar a ata"}</button>
              {algum && <button type="button" onClick={() => { if (confirm("Apagar todas as decisões e notas deste navegador?")) limpar(); }} className="rounded-full border border-white/20 px-4 py-2 text-[13px] hover:border-white/50">Recomeçar</button>}
            </div>
            <p className="mt-3 text-[11.5px] leading-relaxed text-branco/40">As decisões ficam guardadas neste navegador. A ata traz todos os itens, com a decisão e a nota de cada um.</p>
          </div>
          <div>
            <p className="mb-2 font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.1em] text-branco/40">O calendário (a confirmar)</p>
            <ul className="divide-y divide-white/8 border-y border-white/8">
              {CALENDARIO.map(x => <li key={x.data} className="flex gap-4 py-2 text-[13px]"><span className="w-12 font-neue-montreal-mono text-branco/50">{x.data}</span><span className="text-branco/80">{x.o}</span></li>)}
            </ul>
          </div>
        </div>
      </section>

      <Bloco titulo="Brand book" sobre="Os capítulos, na ordem do livro.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {CAPITULOS.map(p => <CartaoPagina key={p.id} p={p} c={por[p.id]} />)}
        </div>
      </Bloco>

      <Bloco titulo="O resto da etapa" sobre="As peças, as ferramentas, o pacote e o que veio antes.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[APLICACOES, FERRAMENTAS, ENTREGAVEIS, ACERVO].map(p => <CartaoPagina key={p.id} p={p} c={por[p.id]} />)}
        </div>
      </Bloco>

      <Bloco titulo="O contrato, linha a linha" sobre="Onde cada item do contrato se resolve.">
        <div className="divide-y divide-white/8 border-y border-white/8">
          {CONTRATO.map(l => (
            <div key={l.n} className="grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 gap-y-2 py-3.5 md:grid-cols-[56px_minmax(0,1fr)_minmax(0,1fr)]">
              <span className="font-neue-montreal-mono text-[12.5px] text-branco/45">{l.n}</span>
              <p className="text-[14px]">{l.item}</p>
              <div className="col-start-2 flex flex-wrap gap-2 md:col-start-auto">
                {l.paginas.map(id => {
                  const p = PAGINAS.find(x => x.id === id)!;
                  return <Link key={id} href={rotaDe(p)} className="rounded-full border border-white/12 px-3 py-1 text-[12.5px] text-branco/75 hover:border-white/40 hover:text-branco">{p.n ? `${p.n} ` : ""}{p.nome} →</Link>;
                })}
              </div>
            </div>
          ))}
        </div>
      </Bloco>
    </main>
  );
}

function Bloco({ titulo, sobre, children }: { titulo: string; sobre: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-white/8 py-12">
      <div className="mb-7 flex flex-col gap-1 md:flex-row md:items-baseline md:gap-6">
        <h2 className="text-[26px] tracking-[-0.01em]">{titulo}</h2>
        <p className="text-[13.5px] text-branco/50">{sobre}</p>
      </div>
      {children}
    </section>
  );
}

function CartaoPagina({ p, c }: { p: Pagina; c: ReturnType<typeof useContagens>["por"][string] }) {
  const capa = p.grupos.flatMap(g => g.itens).find(i => i.previa && !i.previa.endsWith(".mp4"))?.previa;
  return (
    <Link href={rotaDe(p)} className="group flex overflow-hidden rounded-xl border border-white/8 bg-white/[0.02] transition hover:border-white/25">
      <div className="relative w-[38%] shrink-0 overflow-hidden bg-[#111110]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {capa && <img src={capa} alt="" loading="lazy" className={`absolute inset-0 h-full w-full ${capa.endsWith(".svg") ? "object-contain p-[12%]" : "object-cover object-top"} transition group-hover:scale-[1.03]`} />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
        <p className="font-neue-montreal-mono text-[10.5px] text-branco/35">{p.n ?? "·"}</p>
        <h3 className="text-[18px] leading-tight">{p.nome}</h3>
        <p className="line-clamp-2 text-[12px] leading-relaxed text-branco/45">{p.sobre}</p>
        <div className="mt-auto flex flex-col gap-1.5 pt-2">
          <Andamento c={c} />
          <Numeros c={c} />
        </div>
      </div>
    </Link>
  );
}
