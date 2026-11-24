"use client";

/* A validação da reunião: a decisão e a nota de cada item. Ficam guardadas
   neste navegador (localStorage) e saem como texto, para a ata, pelo botão
   "Copiar a ata" da visão geral. */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DECISOES, PAGINAS, todosOsItens, type Decisao, type Pagina } from "@/lib/sistema/itens";

export type Registro = { d?: Decisao; nota?: string };
type Registros = Record<string, Registro>;
type Ctx = {
  registros: Registros;
  de: (id: string) => Registro;
  decidir: (id: string, d: Decisao | undefined) => void;
  anotar: (id: string, nota: string) => void;
  limpar: () => void;
};

const C = createContext<Ctx | null>(null);
const GUARDA = "tera-etapa-final-validacao-v1";

export function RevisaoProvider({ children }: { children: React.ReactNode }) {
  const [registros, setRegistros] = useState<Registros>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(GUARDA);
      // ler o localStorage só depois de montar, para não divergir do HTML do servidor
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setRegistros(JSON.parse(raw));
    } catch {}
  }, []);

  const mudar = useCallback((id: string, f: (r: Registro) => Registro) => {
    setRegistros(prev => {
      const r = f(prev[id] ?? {});
      const novo = { ...prev };
      if (!r.d && !r.nota) delete novo[id]; else novo[id] = r;
      try { localStorage.setItem(GUARDA, JSON.stringify(novo)); } catch {}
      return novo;
    });
  }, []);

  const decidir = useCallback((id: string, d: Decisao | undefined) => mudar(id, r => ({ ...r, d })), [mudar]);
  const anotar = useCallback((id: string, nota: string) => mudar(id, r => ({ ...r, nota: nota || undefined })), [mudar]);
  const limpar = useCallback(() => { setRegistros({}); try { localStorage.setItem(GUARDA, "{}"); } catch {} }, []);
  const de = useCallback((id: string) => registros[id] ?? {}, [registros]);

  const v = useMemo(() => ({ registros, de, decidir, anotar, limpar }), [registros, de, decidir, anotar, limpar]);
  return <C.Provider value={v}>{children}</C.Provider>;
}

export function useRevisao() {
  const c = useContext(C);
  if (!c) throw new Error("useRevisao fora do RevisaoProvider");
  return c;
}

export type Contagem = Record<Decisao | "validar", number> & { total: number };
const ZERO = (): Contagem => ({ validar: 0, aprovado: 0, ajustar: 0, descartar: 0, desenvolver: 0, total: 0 });

export function contar(p: Pagina, de: Ctx["de"]): Contagem {
  const c = ZERO();
  for (const i of todosOsItens(p)) { c.total++; c[de(i.id).d ?? "validar"]++; }
  return c;
}

export function useContagens() {
  const { de } = useRevisao();
  return useMemo(() => {
    const por: Record<string, Contagem> = {};
    const total = ZERO();
    for (const p of PAGINAS) {
      const c = contar(p, de); por[p.id] = c;
      (Object.keys(c) as (keyof Contagem)[]).forEach(k => { total[k] += c[k]; });
    }
    return { por, total };
  }, [de]);
}

/* o texto da ata: todas as páginas, item por item, com a decisão e a nota */
export function textoDaAta(de: Ctx["de"]) {
  const data = new Date().toLocaleDateString("pt-BR");
  const l: string[] = [`# Téra Bradesco · etapa final · validação de ${data}`, ""];
  for (const p of PAGINAS) {
    l.push(`## ${p.n ? p.n + " " : ""}${p.nome}`);
    for (const g of p.grupos) {
      l.push(`### ${g.nome}`);
      for (const i of g.itens) {
        const r = de(i.id);
        l.push(`- [${r.d ? DECISOES[r.d].nome : "a validar"}] ${i.titulo} (${i.origem})${r.nota ? ` · ${r.nota}` : ""}`);
      }
    }
    l.push("");
  }
  return l.join("\n");
}
