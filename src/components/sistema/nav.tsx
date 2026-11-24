"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CAPITULOS } from "@/lib/sistema/itens";

const PRINCIPAL = [
  { href: "/", nome: "Visão geral" },
  { href: "/brand-book/a-tera", nome: "Brand book", prefixo: "/brand-book" },
  { href: "/aplicacoes", nome: "Aplicações" },
  { href: "/ferramentas", nome: "Laboratório" },
  { href: "/entregaveis", nome: "Entregáveis" },
  { href: "/acervo", nome: "Acervo" },
];

export function Nav() {
  const rota = usePathname();
  const noBrandBook = rota.startsWith("/brand-book");
  const ativo = (h: string, prefixo?: string) => (prefixo ? rota.startsWith(prefixo) : rota === h);

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-preto/92 backdrop-blur-md">
      <div className="flex h-14 items-center gap-6 px-4 md:px-8">
        <Link href="/" className="shrink-0" aria-label="Visão geral">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/oficial/tera-bradesco_logo_horizontal_branco.svg" alt="Téra Bradesco" className="h-[17px] w-auto" />
        </Link>
        <nav className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto" aria-label="Seções">
          {PRINCIPAL.map(s => (
            <Link key={s.href} href={s.href}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13.5px] transition ${ativo(s.href, s.prefixo) ? "bg-branco text-preto" : "text-branco/60 hover:bg-white/8 hover:text-branco"}`}>
              {s.nome}
            </Link>
          ))}
        </nav>
        <span className="hidden shrink-0 font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.12em] text-branco/35 lg:block">Etapa final · validação</span>
      </div>
      {noBrandBook && (
        <div className="no-scrollbar flex h-11 items-center gap-1 overflow-x-auto border-t border-white/6 px-4 md:px-8">
          {CAPITULOS.map(c => {
            const a = rota === `/brand-book/${c.id}`;
            return (
              <Link key={c.id} href={`/brand-book/${c.id}`}
                    className={`shrink-0 rounded-full px-3 py-1 text-[12.5px] transition ${a ? "bg-white/12 text-branco" : "text-branco/50 hover:text-branco"}`}>
                <span className="mr-1.5 font-neue-montreal-mono text-[10px] text-branco/35">{c.n}</span>{c.nome}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
