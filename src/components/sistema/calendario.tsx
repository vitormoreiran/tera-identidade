"use client";

/* O calendário da entrega: as três datas grandes, o que sai em cada uma e
   quanto já está pronto, num fio. O mesmo no Início e no Processo. */

import Link from "next/link";
import { MARCOS, ORDEM_MARCOS } from "@/lib/sistema/itens";
import { diasAte, useAndamento, usePorMarco } from "./revisao";
import { Revela } from "./leitura";

const quando = (d: number) => (d > 1 ? `em ${d} dias` : d === 1 ? "amanhã" : d === 0 ? "hoje" : `há ${-d} dia${d === -1 ? "" : "s"}`);

export function Calendario({ ancoras = false }: { ancoras?: boolean }) {
  const por = usePorMarco();
  const { montado } = useAndamento();
  return (
    <div className="grid w-full max-w-[1280px] gap-14 md:grid-cols-3 md:gap-12">
      {ORDEM_MARCOS.map((m, k) => {
        const c = por[m];
        const [semana, data] = MARCOS[m].dia.split(" ");
        return (
          <Revela key={m} atraso={k * 180}>
            <Link href={ancoras ? `#${m}` : `/processo#${m}`} className="group block">
              <p className="font-univers text-[64px] font-light leading-none tracking-[-0.03em] md:text-[104px]">{data}</p>
              <p className="mt-5 font-univers text-[20px] font-light md:text-[24px]">
                {MARCOS[m].nome}<span className="ml-3 text-[12px] uppercase tracking-[0.22em] text-branco/40">{semana}</span>
              </p>
              <p className="mt-2 max-w-[340px] font-univers text-[15px] font-light leading-snug text-branco/50 [text-wrap:balance]">{MARCOS[m].sobre}</p>
              <div className="mt-7 h-px w-full bg-white/12">
                <div className="h-px bg-branco transition-[width] duration-700" style={{ width: `${c.total ? (c.pronto / c.total) * 100 : 0}%` }} />
              </div>
              <p className="mt-3 font-univers text-[11px] uppercase tracking-[0.22em] text-branco/40 group-hover:text-branco/70">
                {montado ? `${quando(diasAte(MARCOS[m].data))} · ` : ""}{c.pronto} de {c.total} prontas
              </p>
            </Link>
          </Revela>
        );
      })}
    </div>
  );
}
