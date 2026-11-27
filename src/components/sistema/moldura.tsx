"use client";

/* A moldura do site: o cabeçalho fixo (a logo vertical, que sempre volta ao
   início; onde se está; o próximo encontro; anterior e próximo) e o índice
   lateral, só com nomes: o início e a pauta, as seções do livro (a aberta
   mostra as páginas dela), o laboratório e o arquivo. O escopo e o processo,
   da equipe, ficam fora do índice (pelo Início e pelo encontro no topo). */

import Link from "next/link";
import { Fragment } from "react";
import { usePathname } from "next/navigation";
import { MARCOS, ORDEM_MARCOS, SECOES, rotaSecao } from "@/lib/sistema/itens";
import { diasAte, useAndamento, usePorMarco } from "./revisao";
import { IndiceDaSecao, IndiceMovel } from "./indice";

/* os nomes curtos das seções, no índice */
const CURTO: Record<string, string> = { grid: "Grid", imagem: "Imagem" };

export function Moldura({ children }: { children: React.ReactNode }) {
  const caminho = usePathname();
  const { conexao, nome, trocarNome, montado } = useAndamento();
  const por = usePorMarco();
  const i = SECOES.findIndex(s => caminho === rotaSecao(s));
  const atual = i >= 0 ? SECOES[i] : undefined;
  const ant = i > 0 ? SECOES[i - 1] : undefined;
  const prox = i >= 0 && i < SECOES.length - 1 ? SECOES[i + 1] : undefined;
  const onde = atual ? atual.nome : caminho === "/processo" ? "O processo" : caminho === "/escopo" ? "O escopo" : caminho === "/historico" ? "O arquivo" : caminho === "/encontro" ? "A pauta do Encontro 1" : "Início";
  const proximo = montado ? ORDEM_MARCOS.find(m => diasAte(MARCOS[m].data) >= 0) : ORDEM_MARCOS[0];
  const d = montado && proximo ? diasAte(MARCOS[proximo].data) : null;

  const item = (href: string, a: boolean, rotulo: string) => (
    <Link key={href} href={href} aria-current={a ? "page" : undefined}
          className={`block px-3 py-[5px] font-univers text-[15px] leading-snug transition-colors ${a ? "text-branco" : "text-branco/55 hover:text-branco"}`}>
      {rotulo}
    </Link>
  );
  const vao = <div className="h-6" />;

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

      <aside data-rola className="fixed bottom-0 left-0 top-[72px] z-30 hidden w-[264px] overflow-y-auto border-r border-white/10 bg-preto px-4 py-8 lg:block">
        <nav aria-label="Navegação">
          {item("/", caminho === "/", "Início")}
          {item("/encontro", caminho === "/encontro", "Encontro 1")}
          {vao}
          {SECOES.map(s => <Fragment key={s.id}>{item(rotaSecao(s), atual === s, CURTO[s.id] ?? s.nome)}{atual === s && <IndiceDaSecao s={s} />}</Fragment>)}
          {vao}
          <a href="/inicio/" target="_blank" rel="noreferrer" className="block px-3 py-[5px] font-univers text-[15px] leading-snug text-branco/55 transition-colors hover:text-branco">Laboratório ↗</a>
          {item("/historico", caminho === "/historico", "Arquivo")}
        </nav>
      </aside>

      <div className="pt-[72px] lg:pl-[264px]">{children}</div>
      {atual && <IndiceMovel s={atual} />}
    </div>
  );
}
