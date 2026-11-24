import type { Metadata } from "next";
import { VisaoGeral } from "@/components/sistema/visao-geral";

export const metadata: Metadata = {
  title: "Téra Bradesco · etapa final",
  description: "A etapa final da identidade Téra Bradesco: tudo o que temos e o que falta, nos capítulos do brand book, para validar item por item.",
};

export default function Page() {
  return <VisaoGeral />;
}
