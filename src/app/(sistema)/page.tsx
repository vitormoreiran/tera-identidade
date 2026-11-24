import type { Metadata } from "next";
import { InicioView } from "@/components/sistema/inicio-view";

export const metadata: Metadata = {
  title: "Téra Bradesco · pente fino da etapa final",
  description: "A etapa final da identidade Téra Bradesco, na ordem do contrato, para decidir item por item.",
};

export default function Page() {
  return <InicioView />;
}
