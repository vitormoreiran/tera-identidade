import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Téra · Entregas 1 e 2 (apresentação)",
};

/* A apresentação das Entregas 1 e 2, como foi mostrada ao cliente, com um
   atalho de volta para o sistema da etapa final. */
export default function ApresentacaoLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Link
        href="/"
        className="fixed bottom-5 left-5 z-[90] rounded-full bg-branco/90 px-4 py-2 font-univers text-[13px] text-preto shadow-lg backdrop-blur transition hover:bg-branco"
      >
        ← O sistema da marca
      </Link>
    </>
  );
}
