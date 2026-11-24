import type { Metadata } from "next";
import { HistoricoView } from "@/components/sistema/historico-view";

export const metadata: Metadata = { title: "Téra Bradesco · histórico" };

export default function Page() {
  return <HistoricoView />;
}
