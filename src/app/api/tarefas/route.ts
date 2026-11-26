import { get, put } from "@vercel/blob";
import { TODAS_AS_TAREFAS, type Estado } from "@/lib/sistema/itens";

/* O andamento das tarefas da entrega final, no Vercel Blob (store privado
   "tera-pente-fino").
   - tarefas/<tarefa>/<data>-<aleatório>.json  o histórico: cada mudança é um
     registro novo, nunca sobrescrito;
   - tarefas/estado.json  o estado atual de todas, num arquivo só.
   Ler é uma operação simples (o estado.json), e a resposta passa pelo cache da
   Vercel por 15 s: várias pessoas olhando a página dividem a mesma leitura.
   Gravar acrescenta o registro ao histórico e reescreve o estado.json. O plano
   gratuito limita as operações do Blob; por isso nada aqui lista a pasta. */

export type RegistroTarefa = { id: string; s?: Estado; nota?: string; quem: string; quando: string };
type EstadoTodo = Record<string, RegistroTarefa>;

const VALIDAS = new Set(TODAS_AS_TAREFAS.map(t => t.id));
const ESTADOS = new Set(["fazer", "andamento", "pronto", "bloqueado"]);
// fora da produção (ex.: testes locais) os registros vão para outra pasta
const PREFIXO = process.env.VERCEL_ENV === "production" ? "tarefas/" : "tarefas-teste/";
const ESTADO = `${PREFIXO}estado.json`;

async function lerEstado(cache: boolean): Promise<EstadoTodo> {
  const r = await get(ESTADO, { access: "private", useCache: cache }).catch(() => null);
  if (!r) return {};
  try { return JSON.parse(await new Response(r.stream).text()) as EstadoTodo; } catch { return {}; }
}

export async function GET() {
  const tarefas = await lerEstado(true);
  return Response.json({ tarefas }, { headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=60" } });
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
  // o histórico (nunca sobrescrito) e o estado atual (lido sem cache, para não perder outra gravação)
  await put(`${PREFIXO}${id}/${quando.replace(/[:.]/g, "-")}-${Math.random().toString(36).slice(2, 8)}.json`, JSON.stringify(reg),
    { access: "private", addRandomSuffix: false, contentType: "application/json" });
  const estado = await lerEstado(false);
  if (reg.s || reg.nota) estado[id] = reg; else delete estado[id];
  await put(ESTADO, JSON.stringify(estado), { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" });
  return Response.json({ registro: reg });
}
