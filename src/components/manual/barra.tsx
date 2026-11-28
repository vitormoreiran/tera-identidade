"use client";

/* A barra do manual: uma só, sempre no alto. A logo leva ao início; no meio,
   as cinco áreas, numeradas; à direita, o capítulo que está na tela. Ela
   toma o tom da página (clara na Identidade e na Biblioteca, escura nas
   outras). No celular, as áreas rolam de lado. */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AREAS } from "@/lib/sistema/manual";

/* o capítulo que passou do terço de cima da janela */
function useCapituloAtual(caminho: string) {
  const [atual, setAtual] = useState("");
  useEffect(() => {
    let q = 0;
    const medir = () => {
      cancelAnimationFrame(q);
      q = requestAnimationFrame(() => {
        let t = "";
        document.querySelectorAll<HTMLElement>("[data-capitulo]").forEach(el => { if (el.getBoundingClientRect().top < window.innerHeight * 0.33) t = el.dataset.capitulo ?? ""; });
        setAtual(t);
      });
    };
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    return () => { window.removeEventListener("scroll", medir); cancelAnimationFrame(q); };
  }, [caminho]);
  return atual;
}

export function BarraDoManual() {
  const caminho = usePathname();
  const area = AREAS.find(a => caminho === `/marca/${a.id}`);
  const claro = area?.claro ?? false;
  const capitulo = useCapituloAtual(caminho);
  const tinta = claro ? "text-preto" : "text-branco";
  return (
    <header className={`fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-4 border-b px-4 md:px-8 ${claro ? "border-black/10 bg-[#f4f3f0]" : "border-white/10 bg-[#0a0a0a]"} ${tinta}`}>
      <Link href="/" aria-label="Início" className="flex h-full shrink-0 items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/brand/oficial/tera-bradesco_logo_horizontal_${claro ? "preto" : "branco"}.svg`} alt="Téra Bradesco" className="h-[18px] w-auto" />
      </Link>
      <nav aria-label="As áreas" className="mx-auto flex min-w-0 gap-5 overflow-x-auto whitespace-nowrap font-univers text-[11px] uppercase tracking-[0.2em] [scrollbar-width:none] md:gap-8">
        {AREAS.map(a => {
          const ativa = area?.id === a.id;
          return (
            <Link key={a.id} href={`/marca/${a.id}`} aria-current={ativa ? "page" : undefined}
                  className={`py-1 transition-opacity ${ativa ? "opacity-100" : "opacity-45 hover:opacity-90"}`}>
              <span className="mr-1.5 opacity-60">{a.num}</span>{a.nome}
            </Link>
          );
        })}
      </nav>
      <p className="hidden w-[220px] shrink-0 truncate text-right font-univers text-[11px] uppercase tracking-[0.2em] opacity-55 lg:block">{capitulo}</p>
    </header>
  );
}
