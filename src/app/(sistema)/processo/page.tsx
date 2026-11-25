import type { Metadata } from "next";
import { ProcessoView } from "@/components/sistema/processo-view";

export const metadata: Metadata = { title: "Téra Bradesco · o processo" };

export default function Page() {
  return <ProcessoView />;
}
