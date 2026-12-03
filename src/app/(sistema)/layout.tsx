import { Moldura } from "@/components/sistema/moldura";
import { AndamentoProvider } from "@/components/sistema/revisao";

/* As páginas da entrega final dividem a moldura (cabeçalho e índice) e o
   andamento das tarefas. A apresentação das Entregas 1 e 2 fica fora, em
   /apresentacao. */
export default function SistemaLayout({ children }: { children: React.ReactNode }) {
  return (
    <AndamentoProvider>
      {/* as fontes do sistema (public/fonts/tera-fontes.css): valem no site da entrega */}
      <link rel="stylesheet" href="/fonts/tera-fontes.css" precedence="default" />
      <div className="tera-letra"><Moldura>{children}</Moldura></div>
    </AndamentoProvider>
  );
}
