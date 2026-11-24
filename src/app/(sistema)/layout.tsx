import { Moldura } from "@/components/sistema/moldura";
import { RevisaoProvider } from "@/components/sistema/revisao";

/* As páginas do pente fino dividem a moldura (cabeçalho e índice) e a
   validação. A apresentação das Entregas 1 e 2 fica fora, em /apresentacao. */
export default function SistemaLayout({ children }: { children: React.ReactNode }) {
  return (
    <RevisaoProvider>
      <Moldura>{children}</Moldura>
    </RevisaoProvider>
  );
}
