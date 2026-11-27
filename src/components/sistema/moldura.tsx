"use client";

/* A moldura do site: o cabeçalho fixo (a logo vertical, que sempre volta ao
   início; onde se está; o próximo encontro; anterior e próximo) e o índice
   lateral com o brand book, o processo e o histórico. */

import Link from "next/link";
import { Fragment } from "react";
import { usePathname } from "next/navigation";
import { MARCOS, ORDEM_MARCOS, SECOES, paginasDe, rotaSecao } from "@/lib/sistema/itens";
import { diasAte, useAndamento, usePorMarco } from "./revisao";
import { IndiceDaSecao, IndiceMovel, PosicaoNaSecao } from "./indice";
import { LABORATORIO } from "@/lib/sistema/laboratorio";

export function Moldura({ children }: { children: React.ReactNode }) {
  const caminho = usePathname();
  const { conexao, nome, trocarNome, montado } = useAndamento();
  const por = usePorMarco();
  const i = SECOES.findIndex(s => caminho === rotaSecao(s));
  const atual = i >= 0 ? SECOES[i] : undefined;
  const ant = i > 0 ? SECOES[i - 1] : undefined;
  const prox = i >= 0 && i < SECOES.length - 1 ? SECOES[i + 1] : undefined;
  const onde = atual ? `${atual.nome} · ${paginasDe(atual)}` : caminho === "/processo" ? "O processo" : caminho === "/escopo" ? "O escopo" : caminho === "/historico" ? "O arquivo" : caminho === "/encontro" ? "A pauta do Encontro 1" : "Início";
  const proximo = montado ? ORDEM_MARCOS.find(m => diasAte(MARCOS[m].data) >= 0) : ORDEM_MARCOS[0];
  const d = montado && proximo ? diasAte(MARCOS[proximo].data) : null;

  const item = (href: string, a: boolean, rotulo: React.ReactNode, lado?: React.ReactNode) => (
    <Link key={href} href={href} aria-current={a ? "page" : undefined}
          className={`flex items-baseline gap-3 rounded-lg px-3 py-2 transition ${a ? "bg-white/10" : "hover:bg-white/5"}`}>
      <span className={`flex-1 text-[13.5px] leading-snug ${a ? "text-branco" : "text-branco/70"}`}>{rotulo}</span>
      {lado && <span className="shrink-0 font-neue-montreal-mono text-[10.5px] text-branco/35">{lado}</span>}
    </Link>
  );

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
          <p className="truncate text-[15px] text-branco">{onde}{atual && <PosicaoNaSecao s={atual} />}</p>
        </div>
        {proximo && (
          <Link href={`/processo#${proximo}`} className="hidden shrink-0 text-right sm:block">
            <span className="block font-neue-montreal-mono text-[10px] uppercase tracking-[0.12em] text-branco/40">{MARCOS[proximo].nome} · {MARCOS[proximo].dia}</span>
            <span className="block font-neue-montreal-mono text-[11.5px] text-branco/75">{d === null ? "" : d === 0 ? "hoje · " : `em ${d} dia${d > 1 ? "s" : ""} · `}{por[proximo].pronto}/{por[proximo].total} prontas</span>
          </Link>
        )}
        <button type="button" onClick={trocarNome} title="Trocar o nome" className="hidden shrink-0 items-center gap-1.5 font-neue-montreal-mono text-[11px] text-branco/50 hover:text-branco lg:flex">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: conexao === "erro" ? "#ef8a7a" : conexao === "salvo" ? "#8fd19e" : "#e2b860" }} />
          {conexao === "erro" ? "sem conexão" : conexao === "salvando" ? "salvando…" : conexao === "carregando" ? "carregando…" : "salvo"}{nome ? ` · ${nome}` : ""}
        </button>
        <div className="flex shrink-0 items-center gap-1.5">
          {ant && <Link href={rotaSecao(ant)} title={ant.nome} className="rounded-full border border-white/15 px-3 py-1.5 text-[12.5px] text-branco/75 hover:border-white/45 hover:text-branco">←</Link>}
          {prox ? <Link href={rotaSecao(prox)} title={prox.nome} className="rounded-full bg-branco px-3 py-1.5 text-[12.5px] text-preto hover:bg-white/85">{prox.nome} →</Link>
                : !atual ? <Link href={rotaSecao(SECOES[0])} className="rounded-full bg-branco px-3 py-1.5 text-[12.5px] text-preto hover:bg-white/85">Brand book →</Link>
                : <Link href="/processo" className="rounded-full bg-branco px-3 py-1.5 text-[12.5px] text-preto hover:bg-white/85">Processo →</Link>}
        </div>
      </header>

      <aside data-rola className="fixed bottom-0 left-0 top-[72px] z-30 hidden w-[264px] overflow-y-auto border-r border-white/10 bg-preto px-3 py-5 lg:block">
        <nav aria-label="Navegação">
          {item("/", caminho === "/", "Início")}
          {item("/encontro", caminho === "/encontro", "A pauta do Encontro 1", MARCOS.e1.dia)}
          <p className="px-3 pb-2 pt-5 font-neue-montreal-mono text-[10px] uppercase tracking-[0.14em] text-branco/35">1 · O brand book</p>
          {SECOES.map(s => <Fragment key={s.id}>{item(rotaSecao(s), atual === s, s.nome, paginasDe(s))}{atual === s && <IndiceDaSecao s={s} />}</Fragment>)}
          <p className="px-3 pb-2 pt-5 font-neue-montreal-mono text-[10px] uppercase tracking-[0.14em] text-branco/35">2 · O laboratório</p>
          {LABORATORIO.map(f => (
            <a key={f.href} href={f.href} target="_blank" rel="noreferrer" title={f.sobre}
               className="flex items-baseline gap-3 rounded-lg px-3 py-2 transition hover:bg-white/5">
              <span className="flex-1 text-[13.5px] leading-snug text-branco/70">{f.nome}</span>
              <span className="shrink-0 text-[11px] text-branco/35">↗</span>
            </a>
          ))}
          <p className="px-3 pb-2 pt-5 font-neue-montreal-mono text-[10px] uppercase tracking-[0.14em] text-branco/35">3 · O arquivo</p>
          {item("/historico", caminho === "/historico", <span className="text-branco/60">Antes da logo oficial</span>, "até 23/11")}
          <div className="my-3 h-px bg-white/10" />
          <p className="px-3 pb-2 pt-5 font-neue-montreal-mono text-[10px] uppercase tracking-[0.14em] text-branco/35">Para a equipe</p>
          {item("/escopo", caminho === "/escopo", "O escopo")}
          {item("/processo", caminho === "/processo", "O processo", proximo ? `${por[proximo].pronto}/${por[proximo].total}` : undefined)}
        </nav>
      </aside>

      <div className="pt-[72px] lg:pl-[264px]">{children}</div>
      {atual && <IndiceMovel s={atual} />}
    </div>
  );
}
