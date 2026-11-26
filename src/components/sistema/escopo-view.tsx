"use client";

/* O escopo da entrega final, num documento só: a premissa, o calendário, o
   brand book página por página (o que está aprovado, o que é base e o que
   falta produzir, com o encontro em que sai), o pacote e as pendências. */

import Link from "next/link";
import { MARCOS, ORDEM_MARCOS, PREMISSA, SECOES, TAREFAS_GERAIS, TEXTO_DA_PAGINA, rotaSecao, type Item, type Marco } from "@/lib/sistema/itens";

const aprovado = (i: Item) => i.origem.startsWith("Apresentado") || i.origem === "Logo oficial";

const CONTRATO: { item: string; onde: string }[] = [
  { item: "Brand book em PDF, de 24 a 32 páginas", onde: "as 30 páginas abaixo" },
  { item: "Logo e versões", onde: "p. 7–11" },
  { item: "Tipografia", onde: "p. 15–17" },
  { item: "Paleta", onde: "p. 18–19" },
  { item: "Grids e composição", onde: "p. 20–22" },
  { item: "Grafismos", onde: "p. 23" },
  { item: "Direção de imagem e KVs", onde: "p. 24–25" },
  { item: "Regras de uso: hierarquia, proporções, proteção, reduções, usos corretos e incorretos", onde: "p. 8–14" },
  { item: "Logo em vetor e bitmap; layouts editáveis; paleta com códigos; tipografia e licenças; assets", onde: "o pacote" },
  { item: "Mockups: KV, painel 32K, OOH digital, 9:16 e 4:5, em imagem ou vídeo", onde: "p. 25–29" },
  { item: "Handoff de até 60 minutos", onde: "depois da entrega" },
];

export function EscopoView() {
  const porMarco = (m: Marco) => [
    ...SECOES.flatMap(s => s.paginas.flatMap(p => (p.tarefas ?? []).filter(t => t.marco === m).map(t => ({ t, onde: `p. ${p.n}` })))),
    ...TAREFAS_GERAIS.filter(t => t.marco === m).map(t => ({ t, onde: "" })),
  ];

  return (
    <main className="px-5 pb-32 md:px-8">
      <section className="max-w-[880px] py-12 md:py-16">
        <p className="font-neue-montreal-mono text-[12px] uppercase tracking-[0.12em] text-branco/40">O escopo</p>
        <h1 className="mt-4 text-[44px] leading-[1.02] tracking-[-0.02em] md:text-[64px]">A entrega final, inteira</h1>
        <p className="mt-6 text-[17px] leading-relaxed text-branco/70">
          Tudo o que a entrega de 11/12 tem: o brand book de 30 páginas, o pacote de arquivos e o handoff. Para
          cada página, o que já está aprovado, o que é base e o que falta produzir, com o encontro em que sai.
        </p>
      </section>

      <Bloco titulo="A premissa">
        <ul className="max-w-[820px] space-y-2">
          {PREMISSA.map(x => <li key={x} className="flex gap-3 text-[16px] leading-relaxed text-branco/85"><span className="text-branco/35">—</span>{x}</li>)}
        </ul>
      </Bloco>

      <Bloco titulo="O calendário">
        <div className="grid gap-6 md:grid-cols-3">
          {ORDEM_MARCOS.map(m => (
            <div key={m}>
              <p className="font-neue-montreal-mono text-[12px] text-branco/45">{MARCOS[m].dia}</p>
              <p className="mt-1 text-[21px]">{MARCOS[m].nome}</p>
              <p className="mt-1 text-[13.5px] text-branco/55">{MARCOS[m].sobre}</p>
              <ul className="mt-3 space-y-1">
                {porMarco(m).map(({ t, onde }) => (
                  <li key={t.id} className="text-[13.5px] leading-snug text-branco/80">
                    {onde && <span className="mr-2 font-neue-montreal-mono text-[11px] text-branco/40">{onde}</span>}{t.titulo}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Bloco>

      <Bloco titulo="O brand book, página por página">
        <div className="divide-y divide-white/10 border-y border-white/10">
          {SECOES.map(s => (
            <div key={s.id} className="py-6">
              <Link href={rotaSecao(s)} className="text-[22px] hover:underline hover:underline-offset-4">{s.nome} →</Link>
              <div className="mt-3 divide-y divide-white/6">
                {s.paginas.map(p => {
                  const ap = [...(p.temos ?? []), ...(p.referencia ?? [])].filter(aprovado);
                  const base = (p.temos ?? []).filter(i => !aprovado(i));
                  return (
                    <div key={p.n} className="grid gap-x-6 gap-y-2 py-4 md:grid-cols-[64px_minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)]">
                      <span className="font-neue-montreal-mono text-[12.5px] text-branco/45">p. {p.n}</span>
                      <div>
                        <Link href={`${rotaSecao(s)}#p${p.n}`} className="text-[16px] text-branco hover:underline hover:underline-offset-4">{p.titulo}</Link>
                        {TEXTO_DA_PAGINA[p.n] && <p className="mt-1 text-[13px] leading-relaxed text-branco/55">{TEXTO_DA_PAGINA[p.n]}</p>}
                      </div>
                      <Coluna titulo="Aprovado" vazio="—" itens={ap.map(i => i.titulo)} extra={base.length ? base.map(i => `${i.titulo} (base do laboratório)`) : []} />
                      <Coluna titulo="Para produzir" vazio="nada; entra como está" itens={(p.tarefas ?? []).map(t => `${t.titulo} · ${MARCOS[t.marco].dia}`)} />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Bloco>

      <Bloco titulo="O pacote e o fechamento">
        <ul className="max-w-[820px] space-y-1.5">
          {TAREFAS_GERAIS.map(t => (
            <li key={t.id} className="text-[15px] leading-snug text-branco/85">
              {t.titulo}<span className="ml-2 font-neue-montreal-mono text-[11px] text-branco/40">{MARCOS[t.marco].dia}</span>
            </li>
          ))}
        </ul>
      </Bloco>

      <Bloco titulo="O contrato e onde ele se cumpre">
        <div className="max-w-[880px] divide-y divide-white/8 border-y border-white/8">
          {CONTRATO.map(c => (
            <div key={c.item} className="grid gap-2 py-2.5 md:grid-cols-[minmax(0,1fr)_200px]">
              <span className="text-[14.5px] text-branco/85">{c.item}</span>
              <span className="font-neue-montreal-mono text-[12px] text-branco/50">{c.onde}</span>
            </div>
          ))}
        </div>
      </Bloco>

      <Bloco titulo="O que depende de outras pessoas">
        <ul className="max-w-[820px] space-y-1.5 text-[15px] text-branco/85">
          <li>— A especificação do painel 32K, que vem do cliente.</li>
          <li>— O termo de uso da Tera-VF para o cliente.</li>
          <li>— A licença da Mundial e da Indivisible: vêm do Adobe Fonts, e o cliente precisa de licença própria.</li>
        </ul>
      </Bloco>
    </main>
  );
}

function Bloco({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-white/15 py-10">
      <h2 className="mb-6 text-[13px] uppercase tracking-[0.16em] text-branco/60">{titulo}</h2>
      {children}
    </section>
  );
}

function Coluna({ titulo, itens, extra = [], vazio }: { titulo: string; itens: string[]; extra?: string[]; vazio: string }) {
  const todos = [...itens, ...extra];
  return (
    <div>
      <p className="font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.12em] text-branco/40">{titulo}</p>
      {todos.length ? (
        <ul className="mt-1 space-y-1">{todos.map(x => <li key={x} className="text-[13.5px] leading-snug text-branco/80">{x}</li>)}</ul>
      ) : <p className="mt-1 text-[13.5px] text-branco/35">{vazio}</p>}
    </div>
  );
}
