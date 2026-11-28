"use client";

/* A moldura do site: o cabeçalho fixo (a logo vertical, que sempre volta ao
   início; onde se está; o próximo encontro; anterior e próximo) e o índice
   lateral, só com nomes: o início, a pauta e os movimentos, as seções do livro (a aberta
   mostra as páginas dela), o laboratório e o arquivo. O escopo e o processo,
   da equipe, ficam fora do índice (pelo Início e pelo encontro no topo).
   No livro, o cabeçalho diz sempre onde se está (a seção, a página e quanto
   do livro já passou), e os links para o livro só rolam até o lugar. */

import Link from "next/link";
import { Fragment } from "react";
import { usePathname } from "next/navigation";
import { MARCOS, ORDEM_MARCOS, SECOES, rotaSecao } from "@/lib/sistema/itens";
import { diasAte, useAndamento, usePorMarco } from "./revisao";
import { IndiceDaSecao, IndiceMovel, nomeDaPagina, useLugar } from "./indice";
import { lugarDoLivro, rolarAte } from "./lugar";

/* os nomes curtos das seções, no índice */
const CURTO: Record<string, string> = { grid: "Grid", imagem: "Imagem" };
const PAGINAS = SECOES.flatMap(s => s.paginas);

/* dentro do livro, um link para o livro rola até o lugar em vez de recarregar */
function aoClicar(e: React.MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as HTMLElement).closest("a");
  const href = a?.getAttribute("href");
  if (!a || !href || a.target === "_blank") return;
  const el = lugarDoLivro(href);
  if (!el) return;
  e.preventDefault();
  rolarAte(el);
}

export function Moldura({ children }: { children: React.ReactNode }) {
  const caminho = usePathname();
  const { conexao, nome, trocarNome, montado } = useAndamento();
  const por = usePorMarco();
  const i = SECOES.findIndex(s => caminho === rotaSecao(s));
  const atual = i >= 0 ? SECOES[i] : undefined;
  const ant = i > 0 ? SECOES[i - 1] : undefined;
  const prox = i >= 0 && i < SECOES.length - 1 ? SECOES[i + 1] : undefined;
  const onde = atual ? atual.nome : caminho === "/processo" ? "O processo" : caminho === "/escopo" ? "O escopo" : caminho === "/historico" ? "O arquivo" : caminho === "/encontro" ? "A pauta do Encontro 1" : caminho === "/movimentos" ? "Os movimentos" : "Início";
  const proximo = montado ? ORDEM_MARCOS.find(m => diasAte(MARCOS[m].data) >= 0) : ORDEM_MARCOS[0];
  const d = montado && proximo ? diasAte(MARCOS[proximo].data) : null;
  const lugar = useLugar(caminho);
  const noLivro = atual ? (SECOES.find(s => s.id === lugar.secao) ?? atual) : undefined;
  const pag = noLivro && lugar.pagina ? noLivro.paginas.find(p => p.n === lugar.pagina) : undefined;

  const item = (href: string, a: boolean, rotulo: string) => (
    <Link key={href} href={href} aria-current={a ? "page" : undefined}
          className={`block px-3 py-[5px] font-univers text-[15px] leading-snug transition-colors ${a ? "text-branco" : "text-branco/55 hover:text-branco"}`}>
      {rotulo}
    </Link>
  );
  const vao = <div className="h-6" />;

  return (
    <div className="min-h-screen bg-preto text-branco" onClickCapture={aoClicar}>
      <header className="fixed inset-x-0 top-0 z-40 flex h-[72px] items-center gap-5 border-b border-white/10 bg-preto px-4 md:px-6">
        <Link href="/" aria-label="Voltar ao início" title="Voltar ao início" className="flex h-full shrink-0 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/oficial/tera-bradesco_logo_vertical_branco.svg" alt="Téra Bradesco" className="h-[46px] w-auto" />
        </Link>
        <div className="hidden h-8 w-px bg-white/15 md:block" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-neue-montreal-mono text-[10px] uppercase tracking-[0.14em] text-branco/40">
            {noLivro ? `Brand book · ${String(SECOES.indexOf(noLivro) + 1).padStart(2, "0")} ${noLivro.nome}${pag ? ` · p. ${pag.n} de ${PAGINAS.length}` : ""}` : "Etapa final · Téra Bradesco"}
          </p>
          <p className="truncate text-[15px] text-branco">{pag ? nomeDaPagina(pag.titulo) : onde}</p>
        </div>
        {noLivro && <span aria-hidden className="absolute bottom-[-1px] left-0 h-px bg-branco/70 transition-[width] duration-300" style={{ width: `${(pag ? Number(pag.n) : Number(noLivro.paginas[0]?.n ?? 1) - 1) / PAGINAS.length * 100}%` }} />}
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
          {item("/movimentos", caminho === "/movimentos", "Movimentos")}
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
