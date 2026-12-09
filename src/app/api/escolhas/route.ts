import { get, put } from "@vercel/blob";
import catalogo from "@/lib/sistema/movimentos-catalogo.json";
import dezembro from "@/lib/sistema/movimentos-dezembro.json";

/* As escolhas dos movimentos: para cada peça, fica ou sai, com o nome de quem
   escolheu e quando. No mesmo Vercel Blob das tarefas (store "tera-pente-fino"),
   do mesmo jeito: cada escolha é um registro novo no histórico
   (escolhas/<peça>/<data>-<aleatório>.json), nunca sobrescrito, e o estado
   atual de todas fica num arquivo só (escolhas/estado.json). */

export type Escolha = { v: "fica" | "sai"; quem: string; quando: string };
type Estado = Record<string, Escolha>;

const VALIDAS = new Set([...catalogo, ...dezembro].map((c: { id: string }) => c.id));   // 07/12: e a rodada de dezembro
const PREFIXO = process.env.VERCEL_ENV === "production" ? "escolhas/" : "escolhas-teste/";
const ESTADO = `${PREFIXO}estado.json`;

async function lerEstado(cache: boolean): Promise<Estado> {
  const r = await get(ESTADO, { access: "private", useCache: cache }).catch(() => null);
  if (!r) return {};
  try { return JSON.parse(await new Response(r.stream).text()) as Estado; } catch { return {}; }
}

export async function GET() {
  // sem o cache do Blob: numa reunião, todos precisam ver a escolha de agora (a CDN segura só 5 s)
  const escolhas = await lerEstado(false);
  return Response.json({ escolhas }, { headers: { "Cache-Control": "public, s-maxage=5, stale-while-revalidate=10" } });
}

export async function POST(req: Request) {
  let corpo: { id?: unknown; v?: unknown; quem?: unknown };
  try { corpo = await req.json(); } catch { return Response.json({ erro: "corpo inválido" }, { status: 400 }); }
  const id = typeof corpo.id === "string" ? corpo.id : "";
  const quem = typeof corpo.quem === "string" ? corpo.quem.trim().slice(0, 60) : "";
  const v = corpo.v === "fica" || corpo.v === "sai" ? corpo.v : null;
  if (!VALIDAS.has(id)) return Response.json({ erro: "peça desconhecida" }, { status: 400 });
  if (!quem) return Response.json({ erro: "falta o nome" }, { status: 400 });

  const quando = new Date().toISOString();
  await put(`${PREFIXO}${id}/${quando.replace(/[:.]/g, "-")}-${Math.random().toString(36).slice(2, 8)}.json`, JSON.stringify({ id, v, quem, quando }),
    { access: "private", addRandomSuffix: false, contentType: "application/json" });
  const estado = await lerEstado(false);
  if (v) estado[id] = { v, quem, quando }; else delete estado[id];
  await put(ESTADO, JSON.stringify(estado), { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" });
  return Response.json({ escolha: v ? estado[id] : null });
}
