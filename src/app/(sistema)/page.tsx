import type { Metadata } from "next";
import { InicioView } from "@/components/sistema/inicio-view";

export const metadata: Metadata = {
  title: "Téra Bradesco · brand book",
  description: "O brand book da Téra Bradesco: da matéria à luz.",
};

export default function Page() {
  return <InicioView />;
}
