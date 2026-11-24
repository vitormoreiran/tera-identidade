"use client";

import { SECOES } from "@/components/deck/secoes";
import { SECOES_SISTEMA } from "./oficial";

export const TODAS_AS_SECOES: Record<string, () => React.ReactNode> = { ...SECOES, ...SECOES_SISTEMA };

export function SecaoSozinha({ ids }: { ids: string[] }) {
  return (
    <main className="bg-preto text-branco">
      {ids.map(id => <div key={id}>{TODAS_AS_SECOES[id]?.() ?? null}</div>)}
    </main>
  );
}
