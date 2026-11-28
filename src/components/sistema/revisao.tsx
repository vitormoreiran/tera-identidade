"use client";

/* O andamento da entrega: o estado e a nota de cada tarefa, guardados no
   servidor (/api/tarefas), com o nome de quem mudou e quando. Todo mundo vê o
   mesmo; a página busca de novo a cada 20 s e quando volta ao foco. */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ORDEM_MARCOS, TODAS_AS_TAREFAS, type Estado, type Marco, type Tarefa } from "@/lib/sistema/itens";

export type Registro = { s?: Estado; nota?: string; quem?: string; quando?: string };
type Registros = Record<string, Registro>;
export type Conexao = "carregando" | "salvo" | "salvando" | "erro";
type Ctx = {
  de: (id: string) => Registro;
  mudarEstado: (id: string, s: Estado) => void;
  anotar: (id: string, nota: string) => void;
  nome: string;
  trocarNome: () => void;
  comNome: (f: (quem: string) => void) => void;   // pede o nome antes, se ainda não há
  conexao: Conexao;
  montado: boolean;           // as datas relativas ("em 5 dias") só depois de montar
};

const C = createContext<Ctx | null>(null);
const NOME = "tera-pente-fino-nome";

export function AndamentoProvider({ children }: { children: React.ReactNode }) {
  const [registros, setRegistros] = useState<Registros>({});
  const [nome, setNome] = useState("");
  const [pedindoNome, setPedindoNome] = useState(false);
  const [conexao, setConexao] = useState<Conexao>("carregando");
  const [montado, setMontado] = useState(false);
  const pendentes = useRef(0);
  const depoisDoNome = useRef<((n: string) => void) | null>(null);
  const atuais = useRef<Registros>({});
  useEffect(() => { atuais.current = registros; }, [registros]);

  const buscar = useCallback(async () => {
    try {
      const r = await fetch("/api/tarefas", { cache: "no-store" });
      if (!r.ok) throw new Error(String(r.status));
      const { tarefas } = (await r.json()) as { tarefas: Registros };
      if (pendentes.current === 0) { setRegistros(tarefas); setConexao("salvo"); }
    } catch { setConexao("erro"); }
  }, []);

  const gravar = useCallback(async (id: string, r: Registro, quem: string) => {
    pendentes.current++; setConexao("salvando");
    try {
      const resp = await fetch("/api/tarefas", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, s: r.s ?? null, nota: r.nota ?? "", quem }),
      });
      if (!resp.ok) throw new Error(String(resp.status));
      const { registro } = (await resp.json()) as { registro: Registro };
      setRegistros(prev => ({ ...prev, [id]: registro }));
      pendentes.current--; if (pendentes.current === 0) setConexao("salvo");
    } catch { pendentes.current--; setConexao("erro"); }
  }, []);

  useEffect(() => {
    try {
      const n = localStorage.getItem(NOME);
      // ler o localStorage só depois de montar, para não divergir do HTML do servidor
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (n) setNome(n);
    } catch {}
    setMontado(true);
    buscar();
    // a cada minuto, só com a aba à vista; e ao voltar para ela
    const t = setInterval(() => { if (document.visibilityState === "visible") buscar(); }, 60000);
    const foco = () => { if (document.visibilityState === "visible") buscar(); };
    document.addEventListener("visibilitychange", foco);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", foco); };
  }, [buscar]);

  const comNome = useCallback((f: (quem: string) => void) => {
    if (nome) f(nome);
    else { depoisDoNome.current = f; setPedindoNome(true); }
  }, [nome]);

  const mudar = useCallback((id: string, f: (r: Registro) => Registro) => {
    comNome(quem => {
      const final = f(atuais.current[id] ?? {});
      const novo = { ...atuais.current, [id]: { ...final, quem } };
      atuais.current = novo;
      setRegistros(novo);
      gravar(id, final, quem);
    });
  }, [comNome, gravar]);

  const mudarEstado = useCallback((id: string, s: Estado) => mudar(id, r => ({ s, nota: r.nota })), [mudar]);
  const anotar = useCallback((id: string, nota: string) => {
    if ((atuais.current[id]?.nota ?? "") === nota) return;
    mudar(id, r => ({ s: r.s, nota: nota || undefined }));
  }, [mudar]);
  const de = useCallback((id: string) => registros[id] ?? {}, [registros]);
  const trocarNome = useCallback(() => setPedindoNome(true), []);

  const confirmarNome = (n: string) => {
    const limpo = n.trim().slice(0, 60);
    if (!limpo) return;
    setNome(limpo);
    try { localStorage.setItem(NOME, limpo); } catch {}
    setPedindoNome(false);
    const f = depoisDoNome.current; depoisDoNome.current = null;
    f?.(limpo);
  };

  const v = useMemo(() => ({ de, mudarEstado, anotar, nome, trocarNome, comNome, conexao, montado }), [de, mudarEstado, anotar, nome, trocarNome, comNome, conexao, montado]);
  return (
    <C.Provider value={v}>
      {children}
      {pedindoNome && <PedirNome atual={nome} aoConfirmar={confirmarNome} aoCancelar={() => { setPedindoNome(false); depoisDoNome.current = null; }} />}
    </C.Provider>
  );
}

function PedirNome({ atual, aoConfirmar, aoCancelar }: { atual: string; aoConfirmar: (n: string) => void; aoCancelar: () => void }) {
  const [v, setV] = useState(atual);
  return (
    <div role="dialog" aria-modal="true" aria-label="Seu nome" className="fixed inset-0 z-[60] flex items-center justify-center bg-preto/80 p-5 backdrop-blur-sm">
      <form onSubmit={e => { e.preventDefault(); aoConfirmar(v); }} className="w-full max-w-[420px] rounded-xl border border-white/15 bg-[#121211] p-6">
        <p className="text-[18px]">Quem está atualizando?</p>
        <p className="mt-2 text-[13px] leading-relaxed text-branco/55">Cada mudança fica salva no site, assinada com o seu nome. Você só informa uma vez neste navegador.</p>
        <input autoFocus value={v} onChange={e => setV(e.target.value)} placeholder="Seu nome" maxLength={60}
               className="mt-5 w-full rounded-lg border border-white/15 bg-transparent px-3 py-2.5 text-[15px] text-branco placeholder:text-branco/30 focus:border-white/45 focus:outline-none" />
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={aoCancelar} className="rounded-full border border-white/15 px-4 py-2 text-[13px] text-branco/70 hover:border-white/45">Agora não</button>
          <button type="submit" disabled={!v.trim()} className="rounded-full bg-branco px-4 py-2 text-[13px] text-preto disabled:opacity-40">Continuar</button>
        </div>
      </form>
    </div>
  );
}

export function useAndamento() {
  const c = useContext(C);
  if (!c) throw new Error("useAndamento fora do AndamentoProvider");
  return c;
}

export type Contagem = Record<Estado, number> & { total: number };
export const contarTarefas = (ts: Tarefa[], de: Ctx["de"]): Contagem => {
  const c: Contagem = { fazer: 0, andamento: 0, pronto: 0, bloqueado: 0, total: 0 };
  for (const t of ts) { c.total++; c[de(t.id).s ?? "fazer"]++; }
  return c;
};
export function usePorMarco() {
  const { de } = useAndamento();
  return Object.fromEntries(ORDEM_MARCOS.map(m => [m, contarTarefas(TODAS_AS_TAREFAS.filter(t => t.marco === m), de)])) as Record<Marco, Contagem>;
}

export const quandoCurto = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";

/* quantos dias faltam até uma data (meia-noite de Brasília) */
export const diasAte = (data: string) => {
  const alvo = new Date(`${data}T00:00:00-03:00`).getTime();
  const hojeEmSP = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  const hoje = new Date(`${hojeEmSP}T00:00:00-03:00`).getTime();
  return Math.round((alvo - hoje) / 86400000);
};
