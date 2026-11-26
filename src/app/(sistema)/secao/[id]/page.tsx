import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SECOES } from "@/lib/sistema/itens";
import { SecaoView } from "@/components/sistema/secao-view";

export const dynamicParams = false;
export function generateStaticParams() {
  return SECOES.map(s => ({ id: s.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const s = SECOES.find(x => x.id === id);
  return { title: s ? `Téra Bradesco · ${s.nome}` : "Téra Bradesco" };
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!SECOES.some(s => s.id === id)) notFound();
  return <SecaoView key={id} id={id} />;
}
