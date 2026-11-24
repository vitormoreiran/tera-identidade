"use client";

import Link from "next/link";
import { AREAS, LAB, STATUS, capaArea, type Capa } from "@/lib/sistema/dados";
import { VideoVisivel } from "./peca";
import { useContagens } from "./revisao";
import { Barra, COR, ORDEM, Ponto } from "./status";

export function IndiceView() {
  const { total, porArea } = useContagens();
  const soma = ORDEM.reduce((t, s) => t + total[s], 0);

  return (
    <main className="px-4 pb-24 md:px-8">
      <section className="grid gap-10 border-b border-white/8 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] md:py-20">
        <div className="flex flex-col justify-between gap-10">
          <div>
            <p className="font-neue-montreal-mono text-[12px] uppercase tracking-[0.12em] text-branco/40">Etapa final · brand book e arquivos</p>
            <h1 className="mt-4 max-w-[760px] text-[40px] leading-[1.04] tracking-[-0.02em] lg:text-[64px]">
              O sistema da marca, área por área.
            </h1>
            <p className="mt-6 max-w-[620px] text-[16px] leading-relaxed text-branco/60">
              Tudo o que foi feito nas Entregas 1 e 2 e no laboratório, reorganizado nas áreas do brand book,
              a partir da logo oficial de 23/11. Cada peça tem um status proposto para a revisão; clique no
              status para decidir.
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/oficial/tera-bradesco_logo_horizontal_branco.svg" alt="Téra Bradesco, a logo oficial" className="w-full max-w-[560px]" />
        </div>
        <div className="flex flex-col justify-end gap-6">
          <div>
            <div className="mb-3 flex items-baseline justify-between">
              <p className="font-neue-montreal-mono text-[10.5px] uppercase tracking-[0.1em] text-branco/40">{soma} peças em {AREAS.length} áreas</p>
            </div>
            <Barra c={total} alto={10} />
          </div>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {ORDEM.map(s => (
              <li key={s} className="flex items-start gap-3 rounded-lg border border-white/8 p-3">
                <Ponto s={s} className="mt-1.5" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-baseline justify-between text-[14px]">
                    <span style={{ color: COR[s] }}>{STATUS[s].nome}</span>
                    <span className="font-neue-montreal-mono text-[13px] text-branco/70">{total[s]}</span>
                  </p>
                  <p className="text-[12px] text-branco/45">{STATUS[s].sobre}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Link href="/escopo" className="rounded-full bg-branco px-4 py-2 text-[13px] text-preto hover:bg-white/85">O escopo do contrato →</Link>
            <Link href="/apresentacao" className="rounded-full border border-white/20 px-4 py-2 text-[13px] hover:border-white/50">A apresentação das Entregas 1 e 2</Link>
            <a href={LAB} target="_blank" rel="noreferrer" className="rounded-full border border-white/20 px-4 py-2 text-[13px] hover:border-white/50">O laboratório ↗</a>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-x-6 gap-y-12 py-12 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {AREAS.map(a => {
          const capa = a.capa ?? capaArea(a);
          const c = porArea[a.id];
          const n = ORDEM.reduce((t, s) => t + c[s], 0);
          return (
            <Link key={a.id} href={`/${a.id}`} className="group flex flex-col gap-4">
              <div className={`relative aspect-[4/3] overflow-hidden rounded-lg ${capa?.claro ? "bg-branco" : "bg-[#141413]"} transition group-hover:ring-1 group-hover:ring-white/30`}>
                <Previa capa={capa} />
                <span className="absolute left-3 top-3 rounded-full bg-preto/80 px-2 py-0.5 font-neue-montreal-mono text-[11px] text-branco/80">{a.n}</span>
              </div>
              <div className="flex flex-col gap-2.5">
                <h2 className="text-[22px] leading-tight tracking-[-0.01em]">{a.nome}</h2>
                <p className="line-clamp-2 text-[13px] leading-relaxed text-branco/50">{a.sobre}</p>
                <Barra c={c} />
                <p className="flex flex-wrap gap-x-3 gap-y-1 font-neue-montreal-mono text-[10.5px] text-branco/50">
                  <span>{n} peças</span>
                  {ORDEM.map(s => c[s] > 0 && (
                    <span key={s} className="inline-flex items-center gap-1"><Ponto s={s} />{c[s]}</span>
                  ))}
                </p>
              </div>
            </Link>
          );
        })}
      </section>
    </main>
  );
}

/* a pasta do pacote final, para a prévia da área Arquivos */
const ARVORE = ["00_leia.pdf", "01_brand-book/", "02_logo/", "03_layouts/", "04_mockups/", "05_movimento/", "06_tipografia/", "07_paleta/", "08_assets/"];

function Previa({ capa }: { capa?: Capa }) {
  if (!capa) return <div className="h-full w-full" style={{ background: "repeating-linear-gradient(135deg, rgba(247,247,245,.035) 0 10px, transparent 10px 20px)" }} />;
  if (capa.tipo === "arvore") return (
    <div className="flex h-full w-full flex-col justify-center gap-[3%] px-[12%] font-neue-montreal-mono text-[clamp(11px,1.15vw,15px)] text-branco/75">
      <p className="mb-[2%] text-branco/40">tera-bradesco_entrega-final/</p>
      {ARVORE.map((x, i) => (
        <p key={x} className="flex gap-3"><span className="text-branco/25">{i === ARVORE.length - 1 ? "└──" : "├──"}</span>{x}</p>
      ))}
    </div>
  );
  if (capa.tipo === "video" && capa.src) return <VideoVisivel src={capa.src} className="h-full w-full object-cover" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={capa.src} alt="" loading="lazy" className={`h-full w-full ${capa.conter ? "object-contain p-[12%]" : "object-cover object-top"}`} />;
}
