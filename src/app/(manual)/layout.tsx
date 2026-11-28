import { AndamentoProvider } from "@/components/sistema/revisao";
import { BarraDoManual } from "@/components/manual/barra";

/* O manual da marca (/marca), o início e a pauta do encontro: uma barra só no
   alto, com as áreas, e nada que leve para fora. As páginas da equipe
   (processo, escopo, arquivo) seguem na outra moldura, em (sistema). */
export default function ManualLayout({ children }: { children: React.ReactNode }) {
  return (
    <AndamentoProvider>
      <BarraDoManual />
      <div className="pt-14">{children}</div>
    </AndamentoProvider>
  );
}
