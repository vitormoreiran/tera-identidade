import type { Metadata } from "next";
import { MovimentosView } from "@/components/sistema/movimentos-view";

export const metadata: Metadata = { title: "Téra Bradesco · os movimentos" };

export default function Page() {
  return <MovimentosView />;
}
