import type { Metadata } from "next";
import { EscopoView } from "@/components/sistema/escopo-view";

export const metadata: Metadata = { title: "Téra Bradesco · o escopo da entrega final" };

export default function Page() {
  return <EscopoView />;
}
