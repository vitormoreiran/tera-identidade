import type { Metadata } from "next";
import { IndiceView } from "@/components/sistema/indice-view";

export const metadata: Metadata = {
  title: "Téra Bradesco · o sistema da marca",
  description: "A etapa final da identidade Téra, área por área: o que já existe, o que fica, o que se adapta e o que falta.",
};

export default function Page() {
  return <IndiceView />;
}
