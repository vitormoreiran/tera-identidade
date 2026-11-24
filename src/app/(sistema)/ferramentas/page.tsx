import type { Metadata } from "next";
import { PaginaView } from "@/components/sistema/pagina-view";

export const metadata: Metadata = { title: "Téra Bradesco · Laboratório" };

export default function Page() {
  return <PaginaView id="ferramentas" />;
}
