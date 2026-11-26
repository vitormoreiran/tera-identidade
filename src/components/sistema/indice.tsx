"use client";

/* O índice da seção aberta: todas as páginas e, dentro de cada uma, as
   telas, lidas da própria leitura (cada tela tem data-tela, cada página
   data-pagina). Marca a tela que está no meio da janela e leva a qualquer
   uma com um clique. No índice lateral (telas largas) e num painel que abre
   pelo botão "Índice" (telas estreitas). */

import { useEffect, useRef, useState } from "react";
import type { Secao } from "@/lib/sistema/itens";

type TelaLida = { el: HTMLElement; nome: string; pagina: string; pendente: boolean };

export function useTelas(s?: Secao) {
  const [telas, setTelas] = useState<TelaLida[]>([]);
  const [ativa, setAtiva] = useState(-1);
  const atuais = useRef<TelaLida[]>([]);

  // as telas da seção: de novo quando a leitura muda (outra seção entra embaixo)
  useEffect(() => {
    let quadro = 0;
    const coletar = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const raiz = s ? document.querySelector(`[data-secao="${s.id}"]`) : null;
        const els = raiz ? [...raiz.querySelectorAll<HTMLElement>("[data-tela]")].filter(e => e.dataset.tela) : [];
        const novas = els.map(el => ({ el, nome: el.dataset.tela!, pagina: el.closest<HTMLElement>("[data-pagina]")?.dataset.pagina ?? "", pendente: el.hasAttribute("data-pendente") }));
        if (novas.length !== atuais.current.length || novas.some((t, i) => t.el !== atuais.current[i]?.el)) { atuais.current = novas; setTelas(novas); }
      });
    };
    coletar();
    const mo = new MutationObserver(coletar);
    mo.observe(document.querySelector("main") ?? document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); cancelAnimationFrame(quadro); };
  }, [s]);

  // a tela ativa: a última que já passou da metade da janela
  useEffect(() => {
    let quadro = 0;
    const medir = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const meio = 72 + (window.innerHeight - 72) * 0.4;
        let k = -1;
        atuais.current.forEach((t, i) => { if (t.el.getBoundingClientRect().top <= meio) k = i; });
        setAtiva(k);
      });
    };
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => { window.removeEventListener("scroll", medir); window.removeEventListener("resize", medir); cancelAnimationFrame(quadro); };
  }, [telas]);

  return { telas, ativa };
}

const ir = (el: Element) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: "smooth" });

export function IndiceDaSecao({ s, aoIr }: { s: Secao; aoIr?: () => void }) {
  const { telas, ativa } = useTelas(s);
  const lista = useRef<HTMLOListElement>(null);

  // a tela ativa fica à vista dentro do índice (sem mexer na rolagem da página)
  useEffect(() => {
    const ol = lista.current, li = ol?.querySelector<HTMLElement>('[aria-current="true"]');
    const caixa = ol?.closest<HTMLElement>("[data-rola]");
    if (!li || !caixa) return;
    const a = li.getBoundingClientRect(), c = caixa.getBoundingClientRect();
    if (a.top < c.top + 40 || a.bottom > c.bottom - 40) caixa.scrollTop += a.top - c.top - c.height / 3;
  }, [ativa]);

  if (!telas.length) return null;
  const vai = (el: Element) => { ir(el); aoIr?.(); };
  return (
    <ol ref={lista} className="mb-2 mt-1 border-l border-white/10 pl-3 font-univers">
      {s.paginas.map(p => {
        const desta = telas.map((t, i) => ({ ...t, i })).filter(t => t.pagina === p.n);
        if (!desta.length) return null;
        const pendente = desta.every(t => t.pendente);
        const ativaAqui = desta.some(t => t.i === ativa);
        return (
          <li key={p.n} className="py-1">
            <button type="button" aria-current={ativaAqui && desta.length === 1} onClick={() => vai(desta[0].el)}
                    className={`flex w-full items-baseline gap-2 rounded px-1.5 py-0.5 text-left ${ativaAqui ? "text-branco" : pendente ? "text-branco/35" : "text-branco/65 hover:text-branco"} ${ativaAqui && desta.length === 1 ? "bg-white/10" : ""}`}>
              <span className="w-5 shrink-0 text-[10.5px] text-branco/35">{p.n}</span>
              <span className="text-[12.5px] leading-snug">{p.titulo}{pendente && <span className="ml-1.5 text-[10px] uppercase tracking-[0.14em] text-branco/30">em produção</span>}</span>
            </button>
            {!pendente && desta.length > 1 && (
              <ol className="ml-[26px] mt-0.5">
                {desta.map(t => (
                  <li key={t.i}>
                    <button type="button" aria-current={t.i === ativa} onClick={() => vai(t.el)}
                            className={`relative w-full rounded px-1.5 py-[3px] text-left text-[11.5px] leading-snug transition-colors ${t.i === ativa ? "bg-white/10 text-branco" : "text-branco/45 hover:text-branco"}`}>
                      {limpar(t.nome, p.titulo)}
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </li>
        );
      })}
    </ol>
  );
}
// o nome da tela sem repetir o título da página
const limpar = (nome: string, pagina: string) => {
  const sem = nome.startsWith(pagina + " · ") ? nome.slice(pagina.length + 3) : nome;
  return sem.charAt(0).toUpperCase() + sem.slice(1);
};

/* telas estreitas: o botão "Índice", com a posição, e o painel */
export function IndiceMovel({ s }: { s: Secao }) {
  const [aberto, setAberto] = useState(false);
  const { telas, ativa } = useTelas(s);
  if (!telas.length) return null;
  return (
    <>
      <button type="button" onClick={() => setAberto(true)} className="fixed bottom-5 left-5 z-40 rounded-full border border-white/20 bg-preto/90 px-4 py-2 font-univers text-[12px] uppercase tracking-[0.18em] text-branco/80 backdrop-blur lg:hidden">
        Índice · {Math.max(ativa + 1, 1)}/{telas.length}
      </button>
      {aberto && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label={`Índice de ${s.nome}`}>
          <div data-rola className="h-full w-[86%] max-w-[360px] overflow-y-auto border-r border-white/10 bg-preto px-4 py-6">
            <div className="mb-4 flex items-baseline justify-between">
              <p className="font-univers text-[18px] font-light">{s.nome}</p>
              <button type="button" onClick={() => setAberto(false)} className="font-univers text-[12px] uppercase tracking-[0.18em] text-branco/55">Fechar</button>
            </div>
            <IndiceDaSecao s={s} aoIr={() => setAberto(false)} />
          </div>
          <button type="button" aria-label="Fechar o índice" className="flex-1 bg-preto/60" onClick={() => setAberto(false)} />
        </div>
      )}
    </>
  );
}

/* a posição na seção, para o cabeçalho */
export function PosicaoNaSecao({ s }: { s: Secao }) {
  const { telas, ativa } = useTelas(s);
  if (!telas.length || ativa < 0) return null;
  return <span className="ml-2 font-univers text-[11px] tracking-[0.14em] text-branco/40">{ativa + 1} / {telas.length}</span>;
}
