"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { AREAS } from "@/lib/sistema/dados";
import { useRevisao } from "./revisao";

export function Nav() {
  const rota = usePathname();
  const { decisoes } = useRevisao();
  const n = Object.keys(decisoes).length;
  const lista = useRef<HTMLDivElement>(null);

  // mantém a área atual à vista na faixa rolável
  useEffect(() => {
    const el = lista.current?.querySelector<HTMLElement>("[data-atual='1']");
    el?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [rota]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-preto/90 backdrop-blur-md">
      <div className="flex h-14 items-center gap-5 px-4 md:px-8">
        <Link href="/" className="shrink-0" aria-label="Índice">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/oficial/tera-bradesco_logo_horizontal_branco.svg" alt="Téra Bradesco" className="h-[18px] w-auto" />
        </Link>
        <div ref={lista} className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {AREAS.map(a => {
            const atual = rota === `/${a.id}`;
            return (
              <Link
                key={a.id}
                href={`/${a.id}`}
                data-atual={atual ? "1" : "0"}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] transition ${atual ? "bg-branco text-preto" : "text-branco/60 hover:bg-white/8 hover:text-branco"}`}
              >
                <span className={`mr-1.5 font-neue-montreal-mono text-[10px] ${atual ? "text-preto/50" : "text-branco/35"}`}>{a.n}</span>
                {a.nome}
              </Link>
            );
          })}
          <Link href="/escopo" className="shrink-0 rounded-full px-3 py-1.5 text-[13px] text-branco/60 md:hidden">Escopo</Link>
          <Link href="/apresentacao" className="shrink-0 rounded-full px-3 py-1.5 text-[13px] text-branco/45 md:hidden">Entregas 1 e 2</Link>
        </div>
        <div className="hidden shrink-0 items-center gap-1 md:flex">
          <Link href="/escopo" className={`rounded-full px-3 py-1.5 text-[13px] transition ${rota === "/escopo" ? "bg-branco text-preto" : "text-branco/60 hover:bg-white/8 hover:text-branco"}`}>
            Escopo{n > 0 && <span className="ml-1.5 rounded-full bg-[#e2b860] px-1.5 font-neue-montreal-mono text-[10px] text-preto">{n}</span>}
          </Link>
          <Link href="/apresentacao" className="rounded-full px-3 py-1.5 text-[13px] text-branco/45 transition hover:bg-white/8 hover:text-branco">
            Entregas 1 e 2
          </Link>
        </div>
      </div>
    </header>
  );
}
