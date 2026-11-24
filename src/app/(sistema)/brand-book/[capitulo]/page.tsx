import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CAPITULOS } from "@/lib/sistema/itens";
import { PaginaView } from "@/components/sistema/pagina-view";

export const dynamicParams = false;
export function generateStaticParams() {
  return CAPITULOS.map(c => ({ capitulo: c.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ capitulo: string }> }): Promise<Metadata> {
  const { capitulo } = await params;
  const c = CAPITULOS.find(x => x.id === capitulo);
  return { title: c ? `Téra Bradesco · brand book · ${c.n} ${c.nome}` : "Téra Bradesco" };
}
export default async function Page({ params }: { params: Promise<{ capitulo: string }> }) {
  const { capitulo } = await params;
  if (!CAPITULOS.some(c => c.id === capitulo)) notFound();
  return <PaginaView id={capitulo} />;
}
