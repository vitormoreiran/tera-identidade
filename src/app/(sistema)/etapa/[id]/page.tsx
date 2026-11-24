import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ETAPAS } from "@/lib/sistema/itens";
import { EtapaView } from "@/components/sistema/etapa-view";

export const dynamicParams = false;
export function generateStaticParams() {
  return ETAPAS.map(e => ({ id: e.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const e = ETAPAS.find(x => x.id === id);
  return { title: e ? `Téra Bradesco · ${e.n} ${e.nome}` : "Téra Bradesco" };
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ETAPAS.some(e => e.id === id)) notFound();
  return <EtapaView id={id} />;
}
