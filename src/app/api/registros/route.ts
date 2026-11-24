import { get, list, put } from "@vercel/blob";
import { ETAPAS, itensDe, type Decisao } from "@/lib/sistema/itens";

/* As decisões do pente fino, guardadas no Vercel Blob (store privado
   "tera-pente-fino"). Cada mudança é um registro novo, nunca sobrescrito:
     registros/<item>/<data>-<aleatório>.json  →  { id, d, nota, quem, quando }
   A decisão atual de um item é o registro mais recente dele; os anteriores
   ficam como histórico. Assim duas pessoas decidindo ao mesmo tempo nunca
   apagam o trabalho uma da outra. */

export type RegistroServidor = { id: string; d?: Decisao; nota?: string; quem: string; quando: string };

const VALIDOS = new Set(ETAPAS.flatMap(e => itensDe(e).map(i => i.id)));
const DECISOES = new Set(["aprovado", "ajustar", "descartar", "desenvolver"]);
// fora da produção (ex.: testes locais) os registros vão para outra pasta
const PREFIXO = process.env.VERCEL_ENV === "production" ? "registros/" : "registros-teste/";

// o conteúdo de um registro não muda depois de gravado: guarda em memória
const lidos = new Map<string, RegistroServidor>();

async function ler(pathname: string): Promise<RegistroServidor | null> {
  const ja = lidos.get(pathname);
  if (ja) return ja;
  const r = await get(pathname, { access: "private" });
  if (!r) return null;
  const texto = await new Response(r.stream).text();
  const reg = JSON.parse(texto) as RegistroServidor;
  lidos.set(pathname, reg);
  return reg;
}

export async function GET() {
  // todos os registros; o mais recente de cada item é a decisão atual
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

  const registros: Record<string, RegistroServidor> = {};
  await Promise.all([...ultimos.values()].map(async p => {
    const reg = await ler(p);
    if (reg && (reg.d || reg.nota)) registros[reg.id] = reg;
  }));
  return Response.json({ registros }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  let corpo: { id?: unknown; d?: unknown; nota?: unknown; quem?: unknown };
  try { corpo = await req.json(); } catch { return Response.json({ erro: "corpo inválido" }, { status: 400 }); }

  const id = typeof corpo.id === "string" ? corpo.id : "";
  const quem = typeof corpo.quem === "string" ? corpo.quem.trim().slice(0, 60) : "";
  const d = typeof corpo.d === "string" && DECISOES.has(corpo.d) ? (corpo.d as Decisao) : undefined;
  const nota = typeof corpo.nota === "string" ? corpo.nota.trim().slice(0, 2000) || undefined : undefined;
  if (!VALIDOS.has(id)) return Response.json({ erro: "item desconhecido" }, { status: 400 });
  if (!quem) return Response.json({ erro: "falta o nome" }, { status: 400 });

  const quando = new Date().toISOString();
  const reg: RegistroServidor = { id, d, nota, quem, quando };
  const nome = `${PREFIXO}${id}/${quando.replace(/[:.]/g, "-")}-${Math.random().toString(36).slice(2, 8)}.json`;
  await put(nome, JSON.stringify(reg), { access: "private", addRandomSuffix: false, contentType: "application/json" });
  lidos.set(nome, reg);
  return Response.json({ registro: reg });
}
