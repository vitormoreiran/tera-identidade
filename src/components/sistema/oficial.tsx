"use client";

/* Seções do sistema que não vêm da apresentação: a logo oficial (23/11/2026)
   sobre o preto e sobre o branco, sem nenhuma alteração nos arquivos, e as
   famílias do sistema (Gantari e Wix Madefor Text, livres, OFL). */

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

const ALFA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const alfa = "abcdefghijklmnopqrstuvwxyz";
const NUM = "0123456789 · ( ) — % & @";

function Familia({ nome, familia, papel, pesos }: { nome: string; familia: string; papel: string; pesos: { p: number; n: string }[] }) {
  return (
    <div className="flex flex-col gap-8 border-t border-white/15 pt-8">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[13px] uppercase tracking-[0.2em] text-branco/50" style={{ fontFamily: familia }}>{papel}</p>
      </div>
      <p className="text-[clamp(64px,9vw,140px)] leading-[0.9] text-branco" style={{ fontFamily: familia, fontWeight: 300 }}>{nome}</p>
      <div className="grid gap-6 md:grid-cols-2">
        {pesos.map(w => (
          <div key={w.p} style={{ fontFamily: familia, fontWeight: w.p }}>
            <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-branco/40">{w.n}</p>
            <p className="break-words text-[20px] leading-snug text-branco/90">{ALFA}</p>
            <p className="break-words text-[20px] leading-snug text-branco/90">{alfa}</p>
            <p className="text-[20px] leading-snug text-branco/60">{NUM}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function TipoSistema() {
  return (
    <section className="relative min-h-screen w-full border-t border-white/10 bg-preto px-8 py-20 md:px-16">
      {/* as mesmas fontes que o laboratório usa (comum/tera.css) */}
      <link rel="stylesheet" href="/fonts/tera-fontes.css" />
      <div className="mx-auto flex max-w-[1400px] flex-col gap-16">
        <Familia nome="Gantari" familia='"Gantari", "Wix Madefor Text", system-ui, sans-serif' papel="Títulos e texto"
                 pesos={[{ p: 400, n: "Regular" }, { p: 500, n: "Medium" }]} />
        <Familia nome="Wix Madefor Text" familia='"Wix Madefor Text", system-ui, sans-serif' papel="Informação: datas, horas, legendas"
                 pesos={[{ p: 400, n: "Regular" }, { p: 500, n: "Medium" }]} />
      </div>
    </section>
  );
}

export const SECOES_SISTEMA: Record<string, () => React.ReactNode> = {
  "oficial-horizontal": () => <Par nome="horizontal" largura="w-full max-w-[640px]" />,
  "oficial-vertical": () => <Par nome="vertical" largura="w-[78%] max-w-[420px]" />,
  "tipo-sistema": () => <TipoSistema />,
};
