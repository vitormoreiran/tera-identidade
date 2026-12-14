"use client";

/* A logo oficial, medida: a construção, a área de proteção, as reduções, o
   convívio com a Casa Bradesco e o Bradesco, os usos corretos e incorretos.
   Os desenhos põem os arquivos recebidos, sem alteração, dentro de um SVG
   (<image>) e desenham as cotas por cima, nas unidades do próprio arquivo.
   As medidas foram tiradas dos caminhos pelo navegador (comum/oficial.js do
   laboratório): o traço do Téra é 1/6 da altura dele, o módulo u.

     vertical    1080 × 666 · u = 55,09 · Téra de y 117,73 a 448,25
     horizontal  1920 × 386 · u = 47,18 · Téra de y 100,83 a 383,91      */

import { Revela, Tela } from "./leitura";

const LOGO = "/brand/oficial/tera-bradesco_logo_";
const MARCAS = "/sistema/oficial/marcas/";
/* 11/12: a logo sobre a imagem (p. 8 e 12) usa o mapa de profundidade da foto 6 de Carol Cerejo (exports/…Cerejo6__profundidade.png, 16 bits ÷ 257, sem corte) */
const SALA = "/sistema/oficial/sala.jpg";
const SALA_PROF = "/sistema/oficial/sala-profundidade.jpg";
const CAL_CLARA = "/sistema/pdf/cal/textura-cal-2.jpg";
export const COTA = "#e5352b";   // a cor técnica das cotas (07/12: voltou do Aço Corten; as cotas ficam fora da paleta)
const apoio = "font-univers text-[12px] uppercase tracking-[0.14em] md:text-[13px]";
const frase = "font-univers font-light tracking-[-0.022em] [text-wrap:balance]";

/* as medidas, nas unidades de cada arquivo */
const VERT = { w: 1080, h: 666, u: 55.087, y0: 117.73, y1: 448.25, acento: [390.37, 0, 497.08, 83.21], bTopo: 531.44, bBase: 664.62, haste: 100.62 };
/* o ícone da Casa Bradesco, o contorno dele no arquivo oficial (693 × 276,843);
   o acento do Téra é esse contorno, vértice por vértice, na mesma proporção (1,282 no acento, 1,284 no ícone),
   com 1,5 traço de altura. 11/12: sai o "a 30%", que comparava arquivos de escalas diferentes; ao lado da Casa,
   na faixa do Téra, o acento tem um quarto do ícone */
const CASA = { w: 693, h: 276.843, icone: "M 118.570 19.683 L 355.475 0 L 355.475 197.607 L 78.968 276.843 L 0 236.351 Z", iw: 355.475 };
const NO_ACENTO = `translate(390.373 0) scale(${(497.076 - 390.373) / CASA.iw} ${83.2088 / CASA.h})`;
const HORI = { w: 1920, h: 386, u: 47.18, y0: 100.83, y1: 383.91, a: 924.96, b0: 996, bTopo: 258.67, bBase: 384.37 };

/* ------------------------------------------------------------ as cotas */
const TXT = { fontFamily: "var(--font-univers), Helvetica, Arial, sans-serif", fill: "currentColor" } as const;
export function CotaV({ x, y1, y2, rotulo, lado = "d", tam = 28 }: { x: number; y1: number; y2: number; rotulo: string; lado?: "d" | "e"; tam?: number }) {
  const t = 9, dx = lado === "d" ? 18 : -18;
  return (
    <g stroke={COTA} strokeWidth={2} vectorEffect="non-scaling-stroke">
      <line x1={x} y1={y1} x2={x} y2={y2} />
      <line x1={x - t} y1={y1} x2={x + t} y2={y1} /><line x1={x - t} y1={y2} x2={x + t} y2={y2} />
      <text x={x + dx} y={(y1 + y2) / 2 + tam * 0.36} fontSize={tam} textAnchor={lado === "d" ? "start" : "end"} stroke="none" style={{ ...TXT, fill: COTA }}>{rotulo}</text>
    </g>
  );
}
export function CotaH({ y, x1, x2, rotulo, acima = true, tam = 28 }: { y: number; x1: number; x2: number; rotulo: string; acima?: boolean; tam?: number }) {
  const t = 9;
  return (
    <g stroke={COTA} strokeWidth={2}>
      <line x1={x1} y1={y} x2={x2} y2={y} />
      <line x1={x1} y1={y - t} x2={x1} y2={y + t} /><line x1={x2} y1={y - t} x2={x2} y2={y + t} />
      <text x={(x1 + x2) / 2} y={acima ? y - 16 : y + 16 + tam * 0.72} fontSize={tam} textAnchor="middle" stroke="none" style={{ ...TXT, fill: COTA }}>{rotulo}</text>
    </g>
  );
}
const Guia = ({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) =>
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COTA} strokeOpacity={0.6} strokeWidth={1.5} strokeDasharray="6 6" />;

/* um desenho: o arquivo oficial dentro do SVG, com folga em volta para as cotas */
function Desenho({ versao, cor = "preto", folga, children, className = "" }: { versao: "vertical" | "horizontal"; cor?: "preto" | "branco"; folga: [number, number, number, number]; children?: React.ReactNode; className?: string }) {
  const m = versao === "vertical" ? VERT : HORI, [t, d, b, e] = folga;
  return (
    <svg viewBox={`${-e} ${-t} ${m.w + e + d} ${m.h + t + b}`} className={`block h-auto w-full ${className}`} role="img" aria-label={`Téra Bradesco, ${versao}, com as medidas`}>
      <image href={`${LOGO}${versao}_${cor}.svg`} x={0} y={0} width={m.w} height={m.h} />
      {children}
    </svg>
  );
}

const Base = ({ children, claro = true }: { children: React.ReactNode; claro?: boolean }) => (
  <Revela atraso={400}><p className={`mx-auto mt-16 max-w-[720px] text-center font-univers text-[16px] font-light leading-relaxed [text-wrap:balance] md:text-[19px] ${claro ? "text-preto/60" : "text-branco/55"}`}>{children}</p></Revela>
);

/* o módulo: a faixa do traço e a régua de 6u (usado também no Grid) */
export function TelaModulo({ num, pagina, rotulo = "O módulo" }: { num?: string; pagina: string; rotulo?: string }) {
  const { u, y0, y1, w } = VERT;
  return (
    <Tela num={num} rotulo={rotulo} pagina={pagina} claro>
      <div className="w-full max-w-[900px]">
        <Revela>
          <Desenho versao="vertical" folga={[40, 40, 40, 260]} className="text-preto">
            <rect x={0} y={y0} width={w} height={u} fill={COTA} fillOpacity={0.22} />
            <g stroke={COTA} strokeWidth={2}>
              <line x1={-70} y1={y0} x2={-70} y2={y1} />
              {Array.from({ length: 7 }, (_, i) => <line key={i} x1={-88} y1={y0 + i * u} x2={-52} y2={y0 + i * u} />)}
            </g>
            <text x={-110} y={y0 + u / 2 + 9} fontSize={26} textAnchor="end" style={{ ...TXT, fill: COTA }}>t</text>
            <text x={-110} y={(y0 + y1) / 2 + 9} fontSize={26} textAnchor="end" style={{ ...TXT, fill: COTA }}>6t = H</text>
          </Desenho>
        </Revela>
        <Base>O traço (t) mede um sexto da altura das letras do Téra, sem o acento: tudo na logo se mede em traços. Não é o u do grid, que é um sexto do campo; no grid, a logo se mede em campos (p. 19).</Base>
      </div>
    </Tela>
  );
}

/* ----------------------------------------------------------- as páginas */
export const TELAS_LOGO: Record<string, () => React.ReactNode> = {
  /* 8 · a construção */
  "7": () => {
    const v = VERT;
    return (
      <>
        <TelaModulo num="01" pagina="7" />
        <Tela num="02" rotulo="As medidas · vertical" pagina="7" claro>
          <div className="w-full max-w-[1000px]">
            <Revela>
              <Desenho versao="vertical" folga={[30, 250, 40, 40]} className="text-preto">
                <CotaV x={1150} y1={0} y2={v.acento[3]} rotulo="1,5" />
                <CotaV x={1150} y1={v.acento[3]} y2={v.y0} rotulo="0,65" tam={22} />
                <CotaV x={1150} y1={v.y0} y2={v.y1} rotulo="6" />
                <CotaV x={1150} y1={v.y1} y2={v.bTopo} rotulo="1,5" />
                <CotaV x={1150} y1={v.bTopo} y2={v.bBase} rotulo="2,4t" />
                <Guia x1={v.haste} y1={v.y1} x2={v.haste} y2={v.bBase + 20} />
                <Guia x1={v.w} y1={v.y1} x2={v.w} y2={v.bBase + 20} />
              </Desenho>
            </Revela>
            <Base>Letras de 4,3 traços de largura (o T, 4,75), a 0,65 traço uma da outra. O acento fica a 0,65 traço do Téra. O BRADESCO tem 2,4 traços de altura, fica 1,5 traço abaixo e vai da haste do T à borda do A.</Base>
          </div>
        </Tela>
        <Tela num="03" rotulo="O acento" pagina="7" claro>
          <div className="w-full max-w-[1200px]">
            <div className="grid items-end gap-16 md:grid-cols-2 md:gap-x-6">
              <Revela>
                <svg viewBox={`-20 -20 ${CASA.w + 40} ${CASA.h + 40}`} className="block h-auto w-full" role="img" aria-label="A Casa Bradesco, com o contorno do ícone marcado">
                  <image href={`${MARCAS}casa-bradesco_preto.svg`} x={0} y={0} width={CASA.w} height={CASA.h} />
                  <path d={CASA.icone} fill="none" stroke={COTA} strokeWidth={3} />
                </svg>
                <p className={`mt-6 text-center text-preto/45 ${apoio}`}>O ícone da Casa Bradesco</p>
              </Revela>
              <Revela atraso={200}>
                <Desenho versao="vertical" folga={[30, 30, 30, 30]} className="text-preto">
                  <path d={CASA.icone} transform={NO_ACENTO} fill="none" stroke={COTA} strokeWidth={8} />
                </Desenho>
                <p className={`mt-6 text-center text-preto/45 ${apoio}`}>O acento do Téra · o mesmo contorno, com 1,5 traço de altura</p>
              </Revela>
            </div>
            <Base>O acento vem da Casa Bradesco: é o contorno do ícone dela, vértice por vértice, na mesma proporção, com 1,5 traço de altura. A casa está no nome.</Base>
          </div>
        </Tela>
      </>
    );
  },

  /* 9 · versões e cores: as quatro e a logo sobre a imagem */
  "8": () => (
    <>
      <Tela rotulo="Versões" pagina="8" cheia>
        <div className="grid h-[calc(100vh-72px)] w-full grid-cols-2 grid-rows-2">
          {[["horizontal_branco", "bg-preto", "w-[64%]"], ["horizontal_preto", "bg-branco", "w-[64%]"], ["vertical_preto", "bg-branco", "w-[36%]"], ["vertical_branco", "bg-preto", "w-[36%]"]].map(([f, bg, w], k) => (
            <div key={f} className={`flex items-center justify-center ${bg}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <Revela atraso={k * 150} className="flex w-full justify-center"><img loading="lazy" src={`${LOGO}${f}.svg`} alt={`Téra Bradesco, ${f.replace("_", ", ")}`} className={w} /></Revela>
            </div>
          ))}
        </div>
      </Tela>
      <Tela rotulo="Sobre a imagem" pagina="8" cheia>
        <div className="relative flex h-[calc(100vh-72px)] w-full items-center justify-center bg-cover bg-center" style={{ backgroundImage: `url(${SALA_PROF})` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <Revela className="relative flex w-full justify-center"><img loading="lazy" src={`${LOGO}vertical_branco.svg`} alt="Téra Bradesco, branca, sobre a imagem" className="w-[34%] max-w-[520px]" /></Revela>
        </div>
      </Tela>
      <Tela rotulo="A cor" pagina="8">
        <div className="mx-auto max-w-[1100px] text-center">
          <Revela><p className={`${frase} text-[34px] leading-[1.14] md:text-[62px]`}>Preta ou branca.<br className="hidden md:block" /> A cor mora na imagem, nunca na logo.</p></Revela>
          <Revela atraso={400}><p className={`${apoio} mt-12 text-branco/65`}>Preta no claro · branca no escuro, no fundo liso e na imagem</p></Revela>
        </div>
      </Tela>
    </>
  ),

  /* 10 · área de proteção e reduções */
  "9": () => {
    const pv = 3 * VERT.u, ph = 3 * HORI.u;
    return (
      <>
        <Tela num="01" rotulo="Área de proteção · vertical" pagina="9" claro>
          <div className="w-full max-w-[820px]">
            <Revela>
              <Desenho versao="vertical" folga={[pv + 40, pv + 40, pv + 40, pv + 110]} className="text-preto">
                <path d={`M${-pv} ${-pv}H${VERT.w + pv}V${VERT.h + pv}H${-pv}Z M0 0V${VERT.h}H${VERT.w}V0Z`} fill={COTA} fillOpacity={0.08} fillRule="evenodd" />
                <rect x={-pv} y={-pv} width={VERT.w + 2 * pv} height={VERT.h + 2 * pv} fill="none" stroke={COTA} strokeWidth={2} strokeDasharray="10 8" />
                <rect x={0} y={0} width={VERT.w} height={VERT.h} fill="none" stroke={COTA} strokeOpacity={0.5} strokeWidth={1.5} />
                <CotaV x={-pv - 30} y1={-pv} y2={0} rotulo="3t" lado="e" />
                <CotaH y={VERT.h + pv + 30} x1={VERT.w} x2={VERT.w + pv} rotulo="3t" acima={false} />
              </Desenho>
            </Revela>
            <Base>3 traços em volta, contados da borda da logo, com o acento dentro dela. 3 traços são meia altura das letras do Téra, sem o acento. Nada entra nessa área.</Base>
          </div>
        </Tela>
        <Tela num="02" rotulo="Área de proteção · horizontal" pagina="9" claro>
          <div className="w-full max-w-[1200px]">
            <Revela>
              <Desenho versao="horizontal" folga={[ph + 40, ph + 40, ph + 110, ph + 110]} className="text-preto">
                <path d={`M${-ph} ${-ph}H${HORI.w + ph}V${HORI.h + ph}H${-ph}Z M0 0V${HORI.h}H${HORI.w}V0Z`} fill={COTA} fillOpacity={0.08} fillRule="evenodd" />
                <rect x={-ph} y={-ph} width={HORI.w + 2 * ph} height={HORI.h + 2 * ph} fill="none" stroke={COTA} strokeWidth={2} strokeDasharray="10 8" />
                <rect x={0} y={0} width={HORI.w} height={HORI.h} fill="none" stroke={COTA} strokeOpacity={0.5} strokeWidth={1.5} />
                <CotaV x={-ph - 30} y1={-ph} y2={0} rotulo="3t" lado="e" />
                <CotaH y={HORI.h + ph + 30} x1={HORI.w} x2={HORI.w + ph} rotulo="3t" acima={false} />
              </Desenho>
            </Revela>
            <Base>Na horizontal, igual à vertical: 3 traços em volta, contados da borda da logo.</Base>
          </div>
        </Tela>
        <Tela num="03" rotulo="Reduções" pagina="9" claro>
          <div className="w-full max-w-[1100px]">
            {([["vertical", [96, 48, 24], 666 / 330.52], ["horizontal", [72, 36, 18], 386 / 283.08]] as [string, number[], number][]).map(([v, alturas, k], j) => (
              <Revela key={v} atraso={j * 250} className={j === 0 ? "mb-8" : ""}>
                <div className="flex flex-wrap items-end gap-x-6 gap-y-16 border-t border-preto/10 pt-8">
                  {alturas.map((a, i) => (
                    <div key={a}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img loading="lazy" src={`${LOGO}${v}_preto.svg`} alt={`Téra Bradesco, ${v}, com o Téra de ${a} px`} style={{ height: a * k }} className="w-auto" />
                      <p className="mt-6 font-univers text-[16px] font-light text-preto/80">Téra {a} px{i === alturas.length - 1 ? " · o mínimo" : ""}</p>
                    </div>
                  ))}
                </div>
              </Revela>
            ))}
            <Base>O mínimo: o Téra com 24 px na vertical e 18 px na horizontal. No impresso, 6 mm e 4,5 mm. Abaixo disso, o BRADESCO deixa de ser lido.</Base>
          </div>
        </Tela>
      </>
    );
  },

  /* 12 · com as outras marcas */
  "11": () => {
    const v = VERT, kC = (v.y1 - v.y0) / 276.843, wC = 693 * kC, xC = v.w + 3 * v.u;
    const kB = v.h / 183.263, wB = 216.632 * kB, gB = 1.5 * 43.52 * kB, xB = v.w + gB;
    const x3 = xC + wC + gB;   // as três juntas: o Bradesco depois da Casa
    return (
      <>
        {/* 11/12: o Bradesco entra em todas, sempre: com a Casa, as três marcas juntas. As distâncias são as das duas regras
            (a Casa a 3u, na faixa do Téra; o Bradesco a 1½ x, na altura da logo e pela base; 11/12: o h do manual do Bradesco virou x). Antes: a logo só com a Casa */}
        <Tela num="01" rotulo="Com a Casa Bradesco e o Bradesco" pagina="11" claro>
          <div className="w-full max-w-[1400px]">
            <Revela>
              <svg viewBox={`-40 -60 ${x3 + wB + 80} ${v.h + 160}`} className="block h-auto w-full" role="img" aria-label="Téra Bradesco ao lado da Casa Bradesco e do Bradesco">
                <image href={`${LOGO}vertical_preto.svg`} x={0} y={0} width={v.w} height={v.h} />
                <image href={`${MARCAS}casa-bradesco_preto.svg`} x={xC} y={v.y0} width={wC} height={v.y1 - v.y0} />
                <image href={`${MARCAS}bradesco_preto.svg`} x={x3} y={0} width={wB} height={v.h} />
                <Guia x1={-20} y1={v.y0} x2={xC + wC + 20} y2={v.y0} />
                <Guia x1={-20} y1={v.y1} x2={xC + wC + 20} y2={v.y1} />
                <Guia x1={-20} y1={v.h} x2={x3 + wB + 20} y2={v.h} />
                <CotaH y={v.y1 + 60} x1={v.w} x2={xC} rotulo="3t" acima={false} />
                <CotaH y={v.h + 50} x1={xC + wC} x2={x3} rotulo="1½ x" acima={false} />
              </svg>
            </Revela>
            <Base>A Casa ao lado da logo, na faixa do Téra, à distância da área de proteção: 3 traços. O Bradesco depois da Casa, na altura da logo e alinhado pela base, a 1½ x.</Base>
          </div>
        </Tela>
        <Tela num="02" rotulo="Com o Bradesco" pagina="11" claro>
          <div className="w-full max-w-[1200px]">
            <Revela>
              <svg viewBox={`-40 -40 ${xB + wB + 80} ${v.h + 140}`} className="block h-auto w-full" role="img" aria-label="Téra Bradesco ao lado do Bradesco">
                <image href={`${LOGO}vertical_preto.svg`} x={0} y={0} width={v.w} height={v.h} />
                <image href={`${MARCAS}bradesco_preto.svg`} x={xB} y={0} width={wB} height={v.h} />
                <Guia x1={-20} y1={v.h} x2={xB + wB + 20} y2={v.h} />
                <CotaH y={v.h + 50} x1={v.w} x2={xB} rotulo="1½ x" acima={false} />
              </svg>
            </Revela>
            <Base>O Bradesco fica ao lado, na mesma altura da logo e alinhado pela base. Entre os dois, pouco mais de um terço da altura da logo: a distância que o manual do Bradesco pede (1½ x, a medida dele).</Base>
          </div>
        </Tela>
      </>
    );
  },

  /* 13 · usos corretos */
  "12": () => (
    <Tela rotulo="Usos corretos" pagina="12" cheia>
      <div className="grid h-[calc(100vh-72px)] w-full grid-cols-2 grid-rows-2">
        {([["preto", "#F7F7F5", "Preta sobre o Branco Cal", true], ["branco", "#0A0A0A", "Branca sobre o Preto Subsolo", false],
           ["branco", "imagem", "Branca sobre a imagem escura", false], ["preto", "imagem-clara", "Preta sobre a imagem clara", true]] as [string, string, string, boolean][]).map(([cor, fundo, leg, claro], k) => (
          <div key={leg} className="relative flex items-center justify-center bg-cover bg-center" style={fundo === "imagem" ? { backgroundImage: `url(${SALA_PROF})` } : fundo === "imagem-clara" ? { backgroundImage: `url(${CAL_CLARA})` } : { background: fundo }}>
            {/* 11/12 (auditoria): sem véu; a logo branca na imagem escura e a preta numa textura no Cal */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <Revela atraso={k * 150} className="relative flex w-full justify-center"><img loading="lazy" src={`${LOGO}vertical_${cor}.svg`} alt={leg} className="w-[34%]" /></Revela>
            <p className="absolute bottom-5 left-6 font-univers text-[12px] uppercase tracking-[0.14em]" style={{ color: claro ? "rgba(10,10,10,.55)" : "rgba(247,247,245,.6)" }}>{leg}</p>
          </div>
        ))}
      </div>
    </Tela>
  ),

  /* 14 · usos incorretos: a logo oficial, com o erro aplicado só na tela */
  "13": () => (
    <Tela rotulo="Usos incorretos" pagina="13" claro>
      {/* 11/12: a grade e, embaixo, o texto resumido (antes o texto ficava ao lado, espremido) */}
      <div className="flex w-full max-w-[1280px] flex-col">
        <div className="grid w-full max-w-[1280px] grid-cols-2 gap-x-4 gap-y-16 md:grid-cols-4 md:gap-x-6">
          {ERROS_SITE.map(([leg, desenho], k) => (
            <Revela key={leg} atraso={k * 80}>
              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden border border-[rgba(10,10,10,0.12)] bg-[#F7F7F5]">{desenho()}</div>
              <p className="mt-6 flex gap-2 font-univers text-[16px] font-light leading-snug text-preto/80"><span className="text-[#e5352b]">✕</span>{leg}</p>
            </Revela>
          ))}
        </div>
        <p className="mx-auto mt-16 max-w-[720px] text-center font-univers text-[16px] font-light leading-relaxed [text-wrap:balance] text-preto/60 md:text-[19px]">Valem para a logo parada e para todo quadro em que ela para. No movimento, só as passagens da p. 10.</p>
      </div>
    </Tela>
  ),
};

/* os erros: cada um é a logo oficial com uma transformação feita só na tela */
const IMG = (estilo: React.CSSProperties = {}, cor: "preto" | "branco" = "preto", w = "56%") =>
  // eslint-disable-next-line @next/next/no-img-element
  <img loading="lazy" src={`${LOGO}vertical_${cor}.svg`} alt="" aria-hidden style={{ width: w, ...estilo }} />;
const PINTADA = (fundo: string, w = "56%") => (
  <div aria-hidden style={{ width: w, aspectRatio: "1080 / 666", background: fundo, WebkitMaskImage: `url(${LOGO}vertical_preto.svg)`, maskImage: `url(${LOGO}vertical_preto.svg)`, WebkitMaskSize: "contain", maskSize: "contain", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat" }} />
);
export const ERROS: [string, () => React.ReactNode][] = [
  ["Não distorcer", () => IMG({ transform: "scaleX(1.35)" }, "preto", "48%")],
  ["Não girar", () => IMG({ transform: "rotate(-14deg)" })],
  ["Não trocar a cor", () => PINTADA("#A54E1F")],
  ["Não aplicar gradiente", () => PINTADA("linear-gradient(90deg, #EE2F58, #46A2B7, #FFAE0D)")],
  ["Não aplicar sombra nem efeito", () => IMG({ filter: "drop-shadow(10px 12px 6px rgba(0,0,0,.45))" })],
  ["Não recompor nem mudar as proporções", () => (
    <div className="relative" style={{ width: "56%", aspectRatio: "1080 / 666" }} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img loading="lazy" src={`${LOGO}vertical_preto.svg`} alt="" className="absolute inset-0 h-full w-full" style={{ clipPath: "inset(0 0 31% 0)" }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img loading="lazy" src={`${LOGO}vertical_preto.svg`} alt="" className="absolute inset-0 h-full w-full" style={{ clipPath: "inset(78% 0 0 0)", transform: "translate(18%, 4%) scale(.62)", transformOrigin: "100% 100%" }} />
    </div>
  )],
  ["Não usar com pouco contraste", () => <div className="flex h-full w-full items-center justify-center bg-[#B8B5AF]">{IMG({}, "branco")}</div>],
  ["Não pôr sobre a imagem sem véu", () => (
    <div className="flex h-full w-full items-center justify-center bg-cover" style={{ backgroundImage: `url(${SALA})`, backgroundPosition: "70% 40%" }}>{IMG({}, "preto")}</div>
  )],
  ["Não cruzar o grafismo pela área de proteção", () => (
    <div className="flex h-full w-full items-center justify-center" style={{ backgroundImage: "linear-gradient(#0003 1px, transparent 1px), linear-gradient(90deg, #0003 1px, transparent 1px)", backgroundSize: "12.5% 16.66%" }}>{IMG()}</div>
  )],
  ["Não cortar na borda", () => IMG({ transform: "translate(38%, 22%)" }, "preto", "86%")],
  ["Não usar só o contorno", () => (
    <svg viewBox="-40 -40 1160 746" style={{ width: "56%" }} aria-hidden>
      <filter id="contorno"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d" /><feComposite in="d" in2="SourceAlpha" operator="out" /></filter>
      <image href={`${LOGO}vertical_preto.svg`} width={1080} height={666} filter="url(#contorno)" />
    </svg>
  )],
  ["Não repetir como padrão", () => (
    <div className="grid h-full w-full grid-cols-4 place-items-center gap-1 p-3 opacity-70">{Array.from({ length: 12 }, (_, i) => <div key={i} className="flex w-full justify-center">{IMG({}, "preto", "80%")}</div>)}</div>
  )],
];

/* 11/12 (auditoria): só no manual digital: sem véu, e a repetição fica para o backdrop (o PDF segue com ERROS) */
const ERROS_SITE: [string, () => React.ReactNode][] = ERROS
  .filter(([leg]) => leg !== "Não pôr sobre a imagem sem véu")
  .map(([leg, d]) => [leg === "Não repetir como padrão" ? "Não repetir como padrão, fora do backdrop" : leg, d]);
