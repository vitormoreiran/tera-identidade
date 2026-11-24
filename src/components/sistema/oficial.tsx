"use client";

/* A logo oficial (23/11/2026) nos boards do deck: os arquivos recebidos, sem
   nenhuma alteração, sobre o preto e sobre o branco. */

const L = "/brand/oficial/tera-bradesco_logo_";

function Par({ nome, largura }: { nome: "horizontal" | "vertical"; largura: string }) {
  return (
    <section className="relative grid min-h-screen w-full grid-cols-1 border-t border-white/10 md:grid-cols-2">
      <div className="flex items-center justify-center bg-preto px-[8%] py-24">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${L}${nome}_branco.svg`} alt={`Téra Bradesco, ${nome}, branca`} className={`h-auto ${largura}`} />
      </div>
      <div className="flex items-center justify-center bg-branco px-[8%] py-24">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${L}${nome}_preto.svg`} alt={`Téra Bradesco, ${nome}, preta`} className={`h-auto ${largura}`} />
      </div>
    </section>
  );
}

export const SECOES_OFICIAL: Record<string, () => React.ReactNode> = {
  "oficial-horizontal": () => <Par nome="horizontal" largura="w-full max-w-[640px]" />,
  "oficial-vertical": () => <Par nome="vertical" largura="w-[78%] max-w-[420px]" />,
};
