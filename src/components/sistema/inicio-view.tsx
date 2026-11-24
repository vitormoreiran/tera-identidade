"use client";

import Link from "next/link";
import { useState } from "react";
import { DECISOES, ETAPAS, ORDEM_DECISOES, rota } from "@/lib/sistema/itens";
import { textoDaAta, useContagens, useRevisao } from "./revisao";

export function InicioView() {
  const { por, total } = useContagens();
  const { de, registros, limpar } = useRevisao();
  const [copiado, setCopiado] = useState(false);
  const feitos = total.total - total.validar;

  const copiar = async () => {
    const t = textoDaAta(de);
    try { await navigator.clipboard.writeText(t); setCopiado(true); setTimeout(() => setCopiado(false), 2000); }
    catch {
      const u = URL.createObjectURL(new Blob([t], { type: "text/markdown" }));
      const l = document.createElement("a"); l.href = u; l.download = "tera-pente-fino.md"; l.click(); URL.revokeObjectURL(u);
    }
  };

  return (
    <main className="px-5 pb-32 md:px-8">
      <section className="max-w-[880px] py-12 md:py-16">
        <p className="font-neue-montreal-mono text-[12px] uppercase tracking-[0.12em] text-branco/40">Etapa final · Téra Bradesco</p>
        <h1 className="mt-4 text-[40px] leading-[1.04] tracking-[-0.02em] md:text-[58px]">
          A logo está aprovada.<br /><span className="text-branco/55">Agora, a marca inteira.</span>
        </h1>
        <p className="mt-7 text-[17px] leading-relaxed text-branco/70">
          Da matéria à luz: tudo o que construímos nas entregas e no laboratório, na ordem em que o brand book
          vai ser escrito — logo, tipografia, cor, grid, grafismos, imagem e as regras que seguram tudo. Em
          movimento desde o primeiro quadro.
        </p>
        <p className="mt-4 text-[17px] leading-relaxed text-branco/70">
          Cada peça pede uma decisão: aprovar, ajustar, descartar ou desenvolver. É daqui que sai a entrega final.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link href={rota(ETAPAS[0])} className="rounded-full bg-branco px-5 py-2.5 text-[14px] text-preto hover:bg-white/85">Começar pelo conceito →</Link>
          <span className="font-neue-montreal-mono text-[11.5px] text-branco/45">↑ ↓ passam de item · 1 a 4 decidem · Enter abre a peça · N nota</span>
        </div>
      </section>

      <section className="grid gap-10 border-t border-white/10 py-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <ol className="divide-y divide-white/8 border-y border-white/8">
          {ETAPAS.map(e => {
            const c = por[e.id];
            const pronto = c.total > 0 && c.validar === 0;
            return (
              <li key={e.id}>
                <Link href={rota(e)} className="grid grid-cols-[48px_minmax(0,1fr)_auto] items-baseline gap-4 px-2 py-4 transition hover:bg-white/[0.03]">
                  <span className="font-neue-montreal-mono text-[13px] text-branco/45">{e.n}</span>
                  <span>
                    <span className="block text-[17px]">{e.nome}</span>
                    <span className="block text-[12.5px] text-branco/45">{e.pedido}</span>
                  </span>
                  <span className={`font-neue-montreal-mono text-[12px] ${pronto ? "text-[#8fd19e]" : "text-branco/45"}`}>{pronto ? "✓ " : ""}{c.total - c.validar}/{c.total}</span>
                </Link>
              </li>
            );
          })}
        </ol>

        <div className="flex flex-col gap-4 self-start rounded-xl border border-white/10 p-5">
          <div className="flex items-baseline justify-between">
            <p className="text-[15px]">A decisão</p>
            <span className="font-neue-montreal-mono text-[11px] text-branco/50">{feitos} de {total.total}</span>
          </div>
          <ul className="flex flex-col gap-1.5 text-[13px]">
            <li className="flex justify-between text-branco/60"><span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full border border-white/50" />A validar</span><span>{total.validar}</span></li>
            {ORDEM_DECISOES.map(o => (
              <li key={o} className="flex justify-between text-branco/60">
                <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full" style={{ background: DECISOES[o].cor }} />{DECISOES[o].nome}</span><span>{total[o]}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={copiar} className="rounded-full bg-branco px-4 py-2 text-[13px] text-preto hover:bg-white/85">{copiado ? "Ata copiada" : "Copiar a ata"}</button>
            {Object.keys(registros).length > 0 && (
              <button type="button" onClick={() => { if (confirm("Apagar todas as decisões e notas deste navegador?")) limpar(); }} className="rounded-full border border-white/20 px-4 py-2 text-[13px] hover:border-white/50">Recomeçar</button>
            )}
          </div>
          <p className="text-[11.5px] leading-relaxed text-branco/40">As decisões ficam guardadas neste navegador: conduzam a reunião num computador só e copiem a ata no fim.</p>
        </div>
      </section>
    </main>
  );
}
