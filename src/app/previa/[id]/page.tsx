import { SecaoSozinha } from "@/components/sistema/secao-sozinha";

/* Uma seção da apresentação sozinha, em tela cheia: serve para abrir uma peça
   inteira e para capturar a prévia dela. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SecaoSozinha ids={[id]} />;
}
