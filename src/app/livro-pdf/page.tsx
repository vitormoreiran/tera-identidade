import type { Metadata } from "next";
import { LivroPdf } from "@/components/sistema/livro-pdf";

/* O brand book em folhas de 1920 × 1080, uma por página: é daqui que o PDF sai
   (impressão do Chrome, @page de 1920 × 1080). */
export const metadata: Metadata = { title: "Téra Bradesco · Brand book (PDF)", robots: { index: false } };

export default function Page() {
  return <LivroPdf />;
}
