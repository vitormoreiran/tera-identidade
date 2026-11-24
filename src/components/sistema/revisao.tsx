"use client";

/* A validação da reunião: a decisão e a nota de cada item, guardadas no
   servidor (/api/registros), com o nome de quem decidiu e quando. Todo mundo
   vê o mesmo; a página busca de novo a cada 20 s e quando volta ao foco.

   As respostas dadas antes, quando tudo ficava só no navegador, sobem sozinhas
   na primeira vez que a pessoa abre o site com o nome informado. */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DECISOES, ETAPAS, PARTES, itensDe, type Decisao, type Etapa } from "@/lib/sistema/itens";

export type Registro = { d?: Decisao; nota?: string; quem?: string; quando?: string };
type Registros = Record<string, Registro>;
export type Estado = "carregando" | "salvo" | "salvando" | "erro";
type Ctx = {
  registros: Registros;
  de: (id: string) => Registro;
  decidir: (id: string, d: Decisao | undefined) => void;
  anotar: (id: string, nota: string) => void;
  nome: string;
  trocarNome: () => void;
  estado: Estado;
};

const C = createContext<Ctx | null>(null);
const ANTIGO = "tera-etapa-final-pente-fino-v1";     // as decisões de antes, só no navegador
const NOME = "tera-pente-fino-nome";

export function RevisaoProvider({ children }: { children: React.ReactNode }) {
  const [registros, setRegistros] = useState<Registros>({});
  const [nome, setNome] = useState("");
  const [pedindoNome, setPedindoNome] = useState(false);
  const [estado, setEstado] = useState<Estado>("carregando");
  const pendentes = useRef(0);
  const depoisDoNome = useRef<((n: string) => void) | null>(null);

  const buscar = useCallback(async () => {
    try {
      const r = await fetch("/api/registros", { cache: "no-store" });
      if (!r.ok) throw new Error(String(r.status));
      const { registros: srv } = (await r.json()) as { registros: Registros };
      // enquanto há gravações a caminho, não atropela o que está na tela
      if (pendentes.current === 0) { setRegistros(srv); setEstado("salvo"); }
      return srv;
    } catch { setEstado("erro"); return null; }
  }, []);

  const gravar = useCallback(async (id: string, r: Registro, quem: string) => {
    pendentes.current++; setEstado("salvando");
    try {
      const resp = await fetch("/api/registros", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, d: r.d ?? null, nota: r.nota ?? "", quem }),
      });
      if (!resp.ok) throw new Error(String(resp.status));
      const { registro } = (await resp.json()) as { registro: Registro };
      setRegistros(prev => {
        const novo = { ...prev };
        if (!registro.d && !registro.nota) delete novo[id]; else novo[id] = registro;
        return novo;
      });
      pendentes.current--; if (pendentes.current === 0) setEstado("salvo");
      return true;
    } catch { pendentes.current--; setEstado("erro"); return false; }
  }, []);

  // ao abrir: o nome guardado, os registros do servidor e a subida das respostas antigas
  useEffect(() => {
    let n = "";
    try { n = localStorage.getItem(NOME) ?? ""; } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (n) setNome(n);
    (async () => {
      const srv = await buscar();
      if (!srv) return;
      let antigos: Registros = {};
      try { antigos = JSON.parse(localStorage.getItem(ANTIGO) ?? "{}"); } catch {}
      const subir = Object.entries(antigos).filter(([id, r]) => (r.d || r.nota) && !srv[id]);
      if (!subir.length) return;
      const enviar = async (quem: string) => {
        const ok = await Promise.all(subir.map(([id, r]) => gravar(id, r, quem)));
        if (ok.every(Boolean)) { try { localStorage.removeItem(ANTIGO); } catch {} }
      };
      if (n) enviar(n); else { depoisDoNome.current = enviar; setPedindoNome(true); }
    })();
    const t = setInterval(buscar, 20000);
    const foco = () => buscar();
    window.addEventListener("focus", foco);
    return () => { clearInterval(t); window.removeEventListener("focus", foco); };
  }, [buscar, gravar]);

  // sem nome, pergunta antes de gravar
  const comNome = useCallback((f: (quem: string) => void) => {
    if (nome) f(nome);
    else { depoisDoNome.current = f; setPedindoNome(true); }
  }, [nome]);

  // o estado mais recente, para quem grava depois (ex.: depois de pedir o nome)
  const atuais = useRef<Registros>({});
  useEffect(() => { atuais.current = registros; }, [registros]);

  const mudar = useCallback((id: string, f: (r: Registro) => Registro) => {
    comNome(quem => {
      const final = f(atuais.current[id] ?? {});
      const novo = { ...atuais.current };
      if (!final.d && !final.nota) delete novo[id]; else novo[id] = { ...final, quem };
      atuais.current = novo;
      setRegistros(novo);
      gravar(id, final, quem);
    });
  }, [comNome, gravar]);

  const decidir = useCallback((id: string, d: Decisao | undefined) => mudar(id, r => ({ d, nota: r.nota })), [mudar]);
  const anotar = useCallback((id: string, nota: string) => {
    if ((registros[id]?.nota ?? "") === nota) return;
    mudar(id, r => ({ d: r.d, nota: nota || undefined }));
  }, [mudar, registros]);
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

  const v = useMemo(() => ({ registros, de, decidir, anotar, nome, trocarNome, estado }), [registros, de, decidir, anotar, nome, trocarNome, estado]);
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
        <p className="text-[18px]">Quem está decidindo?</p>
        <p className="mt-2 text-[13px] leading-relaxed text-branco/55">Cada decisão fica salva no site, assinada com o seu nome. Você só informa uma vez neste navegador.</p>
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

export function useRevisao() {
  const c = useContext(C);
  if (!c) throw new Error("useRevisao fora do RevisaoProvider");
  return c;
}

export type Contagem = Record<Decisao | "validar", number> & { total: number };
const ZERO = (): Contagem => ({ validar: 0, aprovado: 0, ajustar: 0, descartar: 0, desenvolver: 0, total: 0 });

export function contar(e: Etapa, de: Ctx["de"]): Contagem {
  const c = ZERO();
  for (const i of itensDe(e)) { c.total++; c[de(i.id).d ?? "validar"]++; }
  return c;
}

export function useContagens() {
  const { de } = useRevisao();
  const por: Record<string, Contagem> = {};
  const total = ZERO();
  for (const e of ETAPAS) {
    const c = contar(e, de); por[e.id] = c;
    (Object.keys(c) as (keyof Contagem)[]).forEach(k => { total[k] += c[k]; });
  }
  return { por, total };
}

export const quandoCurto = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";

/* o texto da ata: etapa por etapa, item por item, com quem decidiu */
export function textoDaAta(de: Ctx["de"]) {
  const data = new Date().toLocaleDateString("pt-BR");
  const l: string[] = [`# Téra Bradesco · etapa final · decisões em ${data}`, ""];
  for (const e of ETAPAS) {
    l.push(`## ${e.n} ${e.nome}`);
    for (const g of e.grupos) {
      if (g.parte === "referencia") continue;
      l.push(`### ${g.nome ?? PARTES[g.parte]}`);
      for (const i of g.itens) {
        const r = de(i.id);
        const assinatura = r.quem ? ` — ${r.quem}, ${quandoCurto(r.quando)}` : "";
        l.push(`- [${r.d ? DECISOES[r.d].nome : "a validar"}] ${i.titulo}${r.nota ? ` · ${r.nota}` : ""}${assinatura}`);
      }
    }
    l.push("");
  }
  return l.join("\n");
}
