"use client";

/* A moldura do site: o cabeçalho fixo (a logo vertical, que sempre volta ao
   início; onde se está; o próximo encontro; anterior e próximo) e o índice
   lateral, só com nomes: o início, a pauta e os movimentos, as seções do livro (a aberta
   mostra as páginas dela), o laboratório e o arquivo. O escopo e o processo,
   da equipe, ficam fora do índice (pelo Início e pelo encontro no topo).
   No livro, o cabeçalho diz sempre onde se está (a seção, a página e quanto
   do livro já passou), e os links para o livro só rolam até o lugar.
   A réplica refinada (11/12): a logo horizontal na largura do índice; no livro,
   sem botões de ir e voltar, só uma linha com a porcentagem lida; o fundo do
   cabeçalho e do índice segue o tom da seção (tom.ts). */

import Link from "next/link";
import { Fragment } from "react";
import { usePathname } from "next/navigation";
import { LIVRO, SECOES, numSite, rotaSecao, TOTAL_SITE } from "@/lib/sistema/itens";
import { IndiceDaSecao, IndiceMovel, nomeDaPagina, useLugar } from "./indice";
import { lugarDoLivro, rolarAte } from "./lugar";
import { MATERIA, secaoClara, tomDaMoldura } from "./tom";

/* os nomes curtos das seções, no índice */
const CURTO: Record<string, string> = { grid: "Grid", imagem: "Imagem" };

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
  const i = LIVRO.findIndex(s => caminho === rotaSecao(s));
  const atual = i >= 0 ? LIVRO[i] : undefined;
  const onde = atual ? atual.nome : caminho === "/processo" ? "O processo" : caminho === "/escopo" ? "O escopo" : caminho === "/historico" ? "O arquivo" : caminho === "/encontro" ? "A pauta do Encontro 1" : caminho === "/movimentos" ? "Os movimentos" : "Início";
  const lugar = useLugar(caminho);
  const noLivro = atual ? (LIVRO.find(s => s.id === lugar.secao) ?? atual) : undefined;
  const pag = noLivro && lugar.pagina ? noLivro.paginas.find(p => p.n === lugar.pagina) : undefined;
  const claro = secaoClara(noLivro?.id);
  // quanto do livro já foi visto: a página onde se está (ou a primeira da seção) sobre o total
  /* 11/12: o número mostrado é o da ordem do manual digital (numSite); o de origem fica no código */
  const n0 = noLivro?.paginas[0]?.n, n1 = noLivro?.paginas.at(-1)?.n;
  const primeira = n0 && numSite(n0), ultima = n1 && numSite(n1);
  const lido = noLivro ? Number(pag ? numSite(pag.n) : primeira ?? 0) / TOTAL_SITE : 0;
  const folha = pag ? `Página ${numSite(pag.n)} de ${TOTAL_SITE}` : primeira === ultima ? `Página ${primeira}` : `Páginas ${primeira} a ${ultima}`;

  const item = (href: string, a: boolean, rotulo: string) => (
    <Link key={href} href={href} aria-current={a ? "page" : undefined}
          className={`flex items-baseline justify-between px-3 py-[5px] font-univers text-[15px] leading-snug transition-colors ${a ? "text-[rgb(var(--tinta))]" : "text-[rgb(var(--tinta)/0.5)] hover:text-[rgb(var(--tinta))]"}`}>
      <span>{rotulo}</span>
      {a && noLivro && atual && <span className="text-[11px] tabular-nums text-[rgb(var(--tinta)/0.5)]">{primeira === ultima ? primeira : `${primeira}–${ultima}`}</span>}
    </Link>
  );
  const vao = <div className="h-6" />;

  return (
    <div className="min-h-screen bg-preto text-branco" onClickCapture={aoClicar}>
      <header style={tomDaMoldura(claro)} className="fixed inset-x-0 top-0 z-40 flex h-[72px] items-center border-b border-[rgb(var(--tinta)/0.08)] bg-[var(--chao)] text-[rgb(var(--tinta))] transition-colors duration-500">
        <Link href="/" aria-label="Voltar ao início" title="Voltar ao início" className="flex h-full shrink-0 items-center px-4 md:px-6 lg:w-[264px] lg:px-7">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/brand/oficial/tera-bradesco_logo_horizontal_${claro ? "preto" : "branco"}.svg`} alt="Téra Bradesco" className="w-[150px]" />
        </Link>
        <p className="flex min-w-0 flex-1 items-baseline gap-2.5 truncate px-4 text-[14px] md:px-7">
          <span>{noLivro ? noLivro.nome : onde}</span>
          {pag && <><span aria-hidden className="text-[var(--apagado)] opacity-60">›</span><span className="truncate text-[var(--apagado)]">{nomeDaPagina(pag.titulo)}</span></>}
        </p>
        {noLivro ? (
          <div role="progressbar" aria-label="Quanto do livro já foi visto" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(lido * 100)}
               className="hidden shrink-0 items-center gap-3.5 pr-7 md:flex">
            <span className="mr-1.5 whitespace-nowrap text-[12px] tabular-nums text-[var(--apagado)]">{folha}</span>
            <span className="relative h-[2px] w-[160px] bg-[rgb(var(--tinta)/0.14)]">
              <i className="absolute inset-0 origin-left transition-transform duration-500" style={{ background: MATERIA, backgroundSize: "160px 100%", transform: `scaleX(${lido})` }} />
            </span>
            <span className="min-w-[34px] text-right text-[12px] tabular-nums text-[var(--apagado)]">{Math.round(lido * 100)}%</span>
          </div>
        ) : (
          <div className="flex shrink-0 items-center gap-1.5 pr-4 md:pr-6">
            <Link href={rotaSecao(SECOES[0])} className="rounded-full bg-branco px-3 py-1.5 text-[12.5px] text-preto hover:bg-white/85">Brand book →</Link>
          </div>
        )}
      </header>

      <aside data-rola style={tomDaMoldura(claro)} className="fixed bottom-0 left-0 top-[72px] z-30 hidden w-[264px] overflow-y-auto border-r border-[rgb(var(--tinta)/0.08)] bg-[var(--chao)] px-4 py-8 text-[rgb(var(--tinta))] transition-colors duration-500 lg:block">
        <nav aria-label="Navegação">
          {item("/", caminho === "/", "Início")}
          {/* a entrega (07/12): o menu é só o brand book; a pauta do Encontro 1 e os movimentos saem do menu (as rotas ficam) */}
          {vao}
          {LIVRO.map(s => <Fragment key={s.id}>{item(rotaSecao(s), atual === s, CURTO[s.id] ?? s.nome)}{atual === s && <IndiceDaSecao s={s} />}</Fragment>)}
          {!atual && vao}
          {!atual && item("/historico", caminho === "/historico", "Arquivo")}
        </nav>
      </aside>

      <div className="pt-[72px] lg:pl-[264px]">{children}</div>
      {atual && <IndiceMovel s={atual} />}
    </div>
  );
}
