import { get, list, put } from "@vercel/blob";
import { TODAS_AS_TAREFAS, type Estado } from "@/lib/sistema/itens";

/* O andamento das tarefas da entrega final, no Vercel Blob (store privado
   "tera-pente-fino"). Cada mudança é um registro novo, nunca sobrescrito:
     tarefas/<tarefa>/<data>-<aleatório>.json  →  { id, s, nota, quem, quando }
   O estado atual é o registro mais recente; os anteriores ficam como histórico. */

export type RegistroTarefa = { id: string; s?: Estado; nota?: string; quem: string; quando: string };

const VALIDAS = new Set(TODAS_AS_TAREFAS.map(t => t.id));
const ESTADOS = new Set(["fazer", "andamento", "pronto", "bloqueado"]);
// fora da produção (ex.: testes locais) os registros vão para outra pasta
const PREFIXO = process.env.VERCEL_ENV === "production" ? "tarefas/" : "tarefas-teste/";

const lidos = new Map<string, RegistroTarefa>();
async function ler(pathname: string): Promise<RegistroTarefa | null> {
  const ja = lidos.get(pathname);
  if (ja) return ja;
  const r = await get(pathname, { access: "private" });
  if (!r) return null;
  const reg = JSON.parse(await new Response(r.stream).text()) as RegistroTarefa;
  lidos.set(pathname, reg);
  return reg;
}

export async function GET() {
  const ultimos = new Map<string, string>();
  let cursor: string | undefined;
  do {
    const r = await list({ prefix: PREFIXO, cursor, limit: 1000 });
    for (const b of r.blobs) {
      const id = b.pathname.slice(PREFIXO.length).split("/")[0];
      const atual = ultimos.get(id);
      if (!atual || b.pathname > atual) ultimos.set(id, b.pathname);
    }
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);

  const tarefas: Record<string, RegistroTarefa> = {};
  await Promise.all([...ultimos.values()].map(async p => {
    const reg = await ler(p);
    if (reg && (reg.s || reg.nota)) tarefas[reg.id] = reg;
  }));
  return Response.json({ tarefas }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  let corpo: { id?: unknown; s?: unknown; nota?: unknown; quem?: unknown };
  try { corpo = await req.json(); } catch { return Response.json({ erro: "corpo inválido" }, { status: 400 }); }

  const id = typeof corpo.id === "string" ? corpo.id : "";
  const quem = typeof corpo.quem === "string" ? corpo.quem.trim().slice(0, 60) : "";
  const s = typeof corpo.s === "string" && ESTADOS.has(corpo.s) ? (corpo.s as Estado) : undefined;
  const nota = typeof corpo.nota === "string" ? corpo.nota.trim().slice(0, 2000) || undefined : undefined;
  if (!VALIDAS.has(id)) return Response.json({ erro: "tarefa desconhecida" }, { status: 400 });
  if (!quem) return Response.json({ erro: "falta o nome" }, { status: 400 });

  const quando = new Date().toISOString();
  const reg: RegistroTarefa = { id, s, nota, quem, quando };
  const nome = `${PREFIXO}${id}/${quando.replace(/[:.]/g, "-")}-${Math.random().toString(36).slice(2, 8)}.json`;
  await put(nome, JSON.stringify(reg), { access: "private", addRandomSuffix: false, contentType: "application/json" });
  lidos.set(nome, reg);
  return Response.json({ registro: reg });
}
