import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AREAS, areaDe } from "@/lib/sistema/manual";
import { AreaView } from "@/components/manual/area-view";

export const dynamicParams = false;
export function generateStaticParams() {
  return AREAS.map(a => ({ area: a.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ area: string }> }): Promise<Metadata> {
  const { area } = await params;
  const a = areaDe(area);
  return { title: a ? `Téra Bradesco · ${a.num} ${a.nome}` : "Téra Bradesco" };
}
export default async function Page({ params }: { params: Promise<{ area: string }> }) {
  const { area } = await params;
  const a = areaDe(area);
  if (!a) notFound();
  return <AreaView area={a} />;
}
