import type { Metadata } from "next";
import { EncontroView } from "@/components/sistema/encontro-view";

export const metadata: Metadata = { title: "Téra Bradesco · a pauta do Encontro 1" };

export default function Page() {
  return <EncontroView />;
}
