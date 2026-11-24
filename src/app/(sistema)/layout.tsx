import { Nav } from "@/components/sistema/nav";
import { RevisaoProvider } from "@/components/sistema/revisao";

/* As páginas do sistema (o índice, as áreas e o escopo) dividem a navegação
   e a revisão. A apresentação das Entregas 1 e 2 fica fora, em /apresentacao. */
export default function SistemaLayout({ children }: { children: React.ReactNode }) {
  return (
    <RevisaoProvider>
      <Nav />
      {children}
    </RevisaoProvider>
  );
}
