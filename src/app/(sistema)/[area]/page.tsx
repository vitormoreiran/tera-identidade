import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AREAS, area } from "@/lib/sistema/dados";
import { AreaView } from "@/components/sistema/area-view";

export const dynamicParams = false;

export function generateStaticParams() {
  return AREAS.map(a => ({ area: a.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ area: string }> }): Promise<Metadata> {
  const a = area((await params).area);
  return { title: a ? `Téra Bradesco · ${a.n} ${a.nome}` : "Téra Bradesco" };
}

export default async function Page({ params }: { params: Promise<{ area: string }> }) {
  const { area: id } = await params;
  if (!area(id)) notFound();
  return <AreaView id={id} />;
}
