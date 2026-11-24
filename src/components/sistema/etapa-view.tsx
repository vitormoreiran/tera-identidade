"use client";

/* Uma etapa do contrato, lida de cima para baixo: o pedido, e depois as partes
   na mesma ordem de sempre (o que temos, em movimento, o que falta, a
   referência recolhida). Teclado: ↑ ↓ passam de item; 1 a 4 decidem (e a lista
   desce); Enter abre ou recolhe a peça; N vai para a nota. */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DECISOES, ETAPAS, ORDEM_DECISOES, PARTES, etapaPorId, rota, type Item } from "@/lib/sistema/itens";
import { contar, useRevisao } from "./revisao";
import { Linha } from "./linha";

export function EtapaView({ id }: { id: string }) {
  const e = etapaPorId(id)!;
  const { de, decidir } = useRevisao();
  const c = contar(e, de);
  const [foco, setFoco] = useState(0);
  const [abertos, setAbertos] = useState<Record<string, boolean>>({});
  const [refAberta, setRefAberta] = useState(false);
  const refs = useRef<(HTMLElement | null)[]>([]);

  // a sequência do teclado: os itens validáveis, na ordem da página
  const lista: { i: Item; n: string }[] = [];
  e.grupos.forEach(g => { if (g.parte !== "referencia") g.itens.forEach(i => lista.push({ i, n: `${e.n}.${lista.length + 1}` })); });
  const numero = new Map(lista.map(x => [x.i.id, x.n]));
  const ir = (k: number) => {
    const j = Math.max(0, Math.min(lista.length - 1, k));
    setFoco(j);
    refs.current[j]?.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  const alternar = (iid: string) => setAbertos(a => ({ ...a, [iid]: !a[iid] }));

  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      const alvo = ev.target as HTMLElement;
      if (alvo?.tagName === "TEXTAREA" || alvo?.tagName === "INPUT" || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const atual = lista[foco]?.i;
      if (ev.key === "ArrowDown" || ev.key === "j") { ev.preventDefault(); ir(foco + 1); }
      else if (ev.key === "ArrowUp" || ev.key === "k") { ev.preventDefault(); ir(foco - 1); }
      else if (ev.key === "Enter" && atual) { ev.preventDefault(); alternar(atual.id); }
      else if ((ev.key === "n" || ev.key === "N") && atual) {
        ev.preventDefault();
        document.querySelector<HTMLTextAreaElement>(`textarea[data-nota="${atual.id}"]`)?.focus();
      } else if (atual) {
        const d = ORDEM_DECISOES.find(o => DECISOES[o].tecla === ev.key);
        if (d) { ev.preventDefault(); decidir(atual.id, de(atual.id).d === d ? undefined : d); if (de(atual.id).d !== d) ir(foco + 1); }
      }
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  });

  const k = ETAPAS.indexOf(e);
  const prox = ETAPAS[k + 1];

  return (
    <main className="pb-32">
      <section className="border-b border-white/10 px-5 py-10 md:px-8 md:py-14">
        <p className="font-neue-montreal-mono text-[12px] tracking-[0.12em] text-branco/40">{e.n} · {e.pedido}</p>
        <h1 className="mt-3 text-[40px] leading-[1.02] tracking-[-0.02em] md:text-[60px]">{e.nome}</h1>
        <p className="mt-4 max-w-[720px] text-[16px] leading-relaxed text-branco/60">{e.sobre}</p>
        <p className="mt-6 font-neue-montreal-mono text-[11.5px] text-branco/45">
          {c.total - c.validar} de {c.total} decididos · ↑ ↓ passam de item · 1 a 4 decidem · Enter abre · N nota
        </p>
      </section>

      {e.grupos.map((g, gi) => {
        const ref = g.parte === "referencia";
        return (
          <section key={gi} className={ref ? "border-b border-white/10 bg-white/[0.015]" : ""}>
            <div className="sticky top-[72px] z-20 flex items-baseline gap-4 border-b border-white/10 bg-preto/95 px-5 py-3 backdrop-blur md:px-8">
              <h2 className="text-[13px] uppercase tracking-[0.16em] text-branco/80">{PARTES[g.parte]}{g.nome ? ` · ${g.nome}` : ""}</h2>
              {g.sobre && <p className="hidden text-[12.5px] text-branco/45 md:block">{g.sobre}</p>}
              {ref && (
                <button type="button" onClick={() => setRefAberta(v => !v)} className="ml-auto rounded-full border border-white/15 px-3 py-1 text-[12px] text-branco/70 hover:border-white/45">
                  {refAberta ? "recolher" : `ver (${g.itens.length})`}
                </button>
              )}
            </div>
            {(!ref || refAberta) && g.itens.map(i => {
              const idx = lista.findIndex(x => x.i.id === i.id);
              return (
                <Linha key={i.id} i={i} n={numero.get(i.id) ?? "ref"} validavel={!ref}
                       ref={el => { if (idx >= 0) refs.current[idx] = el; }}
                       focada={idx === foco} aberta={!!abertos[i.id]}
                       aoFocar={() => idx >= 0 && setFoco(idx)}
                       aoAlternar={() => alternar(i.id)}
                       aoDecidir={() => ir(idx + 1)} />
              );
            })}
          </section>
        );
      })}

      <div className="flex justify-end px-5 pt-10 md:px-8">
        {prox
          ? <Link href={rota(prox)} className="rounded-full bg-branco px-5 py-2.5 text-[14px] text-preto hover:bg-white/85">Próxima etapa: {prox.n} {prox.nome} →</Link>
          : <Link href="/" className="rounded-full bg-branco px-5 py-2.5 text-[14px] text-preto hover:bg-white/85">Fim · voltar ao início e copiar a ata →</Link>}
      </div>
    </main>
  );
}
