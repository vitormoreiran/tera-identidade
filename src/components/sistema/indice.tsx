"use client";

/* O índice da seção aberta: as páginas dela, pelo nome, lidas da própria
   leitura (cada tela tem data-tela, cada página data-pagina). A página que
   está no meio da janela fica acesa; um clique leva a ela. No índice
   lateral (telas largas) e num painel que abre pelo botão "Índice" (telas
   estreitas). */

import { useEffect, useRef, useState } from "react";
import type { Secao } from "@/lib/sistema/itens";
import { MATERIA } from "./tom";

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

/* onde se está no livro: a seção e a página que já passaram de 40% da janela */
export function useLugar(caminho: string) {
  const [lugar, setLugar] = useState<{ secao?: string; pagina?: string }>({});
  useEffect(() => {
    let quadro = 0;
    const medir = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const meio = 72 + (window.innerHeight - 72) * 0.4;
        let secao: string | undefined, pagina: string | undefined;
        document.querySelectorAll<HTMLElement>("[data-secao]").forEach(el => { if (el.getBoundingClientRect().top <= meio) secao = el.dataset.secao; });
        if (secao) document.querySelectorAll<HTMLElement>(`[data-secao="${secao}"] [data-pagina]`).forEach(el => { if (el.getBoundingClientRect().top <= meio) pagina = el.dataset.pagina; });
        setLugar(l => (l.secao === secao && l.pagina === pagina ? l : { secao, pagina }));
      });
    };
    medir();
    const t = setTimeout(medir, 600);
    window.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => { clearTimeout(t); window.removeEventListener("scroll", medir); window.removeEventListener("resize", medir); cancelAnimationFrame(quadro); };
  }, [caminho]);
  return lugar;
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
  // só as páginas, pelo nome; a que está na janela fica acesa, as que faltam ficam apagadas
  return (
    <ol ref={lista} className="mb-3 mt-1 pl-3 font-univers">
      {s.paginas.map(p => {
        const desta = telas.map((t, i) => ({ ...t, i })).filter(t => t.pagina === p.n);
        if (!desta.length) return null;
        const pendente = desta.every(t => t.pendente);
        const ativaAqui = desta.some(t => t.i === ativa);
        return (
          <li key={p.n}>
            {/* o tom vem da moldura (--tinta); fora dela, Cal */}
            <button type="button" aria-current={ativaAqui} onClick={() => vai(desta[0].el)}
                    className={`flex w-full items-center gap-2.5 px-3 py-[3px] text-left text-[13px] leading-snug transition-colors ${ativaAqui ? "text-[rgb(var(--tinta,247_247_245))]" : pendente ? "text-[rgb(var(--tinta,247_247_245)/0.25)] hover:text-[rgb(var(--tinta,247_247_245)/0.6)]" : "text-[rgb(var(--tinta,247_247_245)/0.45)] hover:text-[rgb(var(--tinta,247_247_245))]"}`}>
              <i aria-hidden className={`shrink-0 transition-all duration-300 ${ativaAqui ? "h-[2px] w-[18px]" : "h-px w-[14px] bg-[rgb(var(--tinta,247_247_245)/0.18)]"}`} style={ativaAqui ? { background: MATERIA } : undefined} />
              {nomeDaPagina(p.titulo)}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
// o nome da página sem o assunto repetido ("O conceito · a fusão" → "A fusão")
export const nomeDaPagina = (t: string) => {
  const n = t.includes(" · ") ? t.split(" · ").pop()! : t;
  return n.charAt(0).toUpperCase() + n.slice(1);
};

/* telas estreitas: o botão "Índice" e o painel */
export function IndiceMovel({ s }: { s: Secao }) {
  const [aberto, setAberto] = useState(false);
  const { telas } = useTelas(s);
  if (!telas.length) return null;
  return (
    <>
      <button type="button" onClick={() => setAberto(true)} className="fixed bottom-5 left-5 z-40 rounded-full border border-white/20 bg-preto/90 px-4 py-2 font-univers text-[13px] text-branco/80 backdrop-blur lg:hidden">
        Índice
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
