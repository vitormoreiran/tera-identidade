"use client";

/* A revisão: as decisões tomadas na reunião, por cima dos status propostos.
   Ficam guardadas neste navegador (localStorage) e saem como texto pelo botão
   "Copiar decisões" do escopo. */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AREAS, STATUS, chave, type Status } from "@/lib/sistema/dados";

type Decisoes = Record<string, Status>;
type Ctx = {
  decisoes: Decisoes;
  statusDe: (k: string, base: Status) => Status;
  decidir: (k: string, s: Status, base: Status) => void;
  limpar: () => void;
  pronto: boolean;
};

const C = createContext<Ctx | null>(null);
const GUARDA = "tera-sistema-revisao-v1";

export function RevisaoProvider({ children }: { children: React.ReactNode }) {
  const [decisoes, setDecisoes] = useState<Decisoes>({});
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(GUARDA);
      // ler o localStorage só depois de montar, para não divergir do HTML do servidor
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setDecisoes(JSON.parse(raw));
    } catch {}
    setPronto(true);
  }, []);

  const gravar = (d: Decisoes) => {
    try { localStorage.setItem(GUARDA, JSON.stringify(d)); } catch {}
  };

  const decidir = useCallback((k: string, s: Status, base: Status) => {
    setDecisoes(prev => {
      const d = { ...prev };
      if (s === base) delete d[k]; else d[k] = s;
      gravar(d);
      return d;
    });
  }, []);

  const limpar = useCallback(() => { setDecisoes({}); gravar({}); }, []);
  const statusDe = useCallback((k: string, base: Status) => decisoes[k] ?? base, [decisoes]);

  const v = useMemo(() => ({ decisoes, statusDe, decidir, limpar, pronto }), [decisoes, statusDe, decidir, limpar, pronto]);
  return <C.Provider value={v}>{children}</C.Provider>;
}

export function useRevisao() {
  const c = useContext(C);
  if (!c) throw new Error("useRevisao fora do RevisaoProvider");
  return c;
}

const ZERO = (): Record<Status, number> => ({ fica: 0, adaptar: 0, avaliar: 0, descarte: 0, desenvolver: 0 });

/* as contagens por status, já com as decisões */
export function useContagens() {
  const { statusDe } = useRevisao();
  return useMemo(() => {
    const total = ZERO();
    const porArea: Record<string, Record<Status, number>> = {};
    for (const a of AREAS) {
      const c = ZERO();
      for (const g of a.grupos) for (const p of g.pecas) c[statusDe(chave(a.id, g.nome, p.titulo), p.status)]++;
      porArea[a.id] = c;
      (Object.keys(c) as Status[]).forEach(s => { total[s] += c[s]; });
    }
    return { total, porArea };
  }, [statusDe]);
}

/* o texto das decisões, para colar na ata */
export function textoDasDecisoes(statusDe: Ctx["statusDe"], decisoes: Decisoes) {
  const linhas: string[] = ["# Téra · revisão da estrutura", ""];
  for (const a of AREAS) {
    linhas.push(`## ${a.n} ${a.nome}`);
    for (const g of a.grupos) for (const p of g.pecas) {
      const k = chave(a.id, g.nome, p.titulo);
      const s = statusDe(k, p.status);
      const mudou = k in decisoes ? ` (proposto: ${STATUS[p.status].nome})` : "";
      linhas.push(`- [${STATUS[s].nome}] ${p.titulo} · ${p.origem}${mudou}`);
    }
    linhas.push("");
  }
  return linhas.join("\n");
}
