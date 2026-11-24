import type { Metadata } from "next";
import { EscopoView } from "@/components/sistema/escopo-view";

export const metadata: Metadata = { title: "Téra Bradesco · o escopo do contrato" };

export default function Page() {
  return <EscopoView />;
}
