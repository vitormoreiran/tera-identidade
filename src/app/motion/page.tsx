import type { Metadata } from "next";
import Link from "next/link";
import { MotionDaLogo } from "@/components/sistema/motion-da-logo";

export const metadata: Metadata = { title: "Téra Bradesco · motion da logo" };

/* O motion da logo em tela inteira: a ferramenta, sozinha, com a volta ao brand book. */
export default function Page() {
  return (
    <main className="flex h-screen flex-col bg-[#0a0a0a] font-univers text-branco">
      <header className="flex h-10 shrink-0 items-center justify-between px-4 text-[11px] uppercase tracking-[0.2em]">
        <Link href="/secao/logo#p11" className="text-branco/55 hover:text-branco">← Téra Bradesco · brand book</Link>
      </header>
      <MotionDaLogo className="min-h-0 flex-1 border-x-0 border-b-0" />
    </main>
  );
}
