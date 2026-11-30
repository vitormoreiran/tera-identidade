"use client";

/* A matriz da sala, desenhada: as figuras das três afirmações da defesa
   (Entrega 2) na p. 20. Cada uma é a figura que a legenda da defesa descreve:
     a tela de fundo em 32 × 17, com um módulo de 48 cm cheio no canto;
     a sala em perspectiva, com as quatro arestas e o ponto onde se encontram;
     o piso em perspectiva, com a diagonal a 45° marcando cada profundidade.
   O texto embaixo de cada figura é o corpo da defesa (defesa-conteudo.ts).
   A geometria é a da sala: a Tela 1 tem 15,36 × 8,16 m e ocupa a parede do
   fundo inteira; o olho está no meio dela, e o ponto de fuga também. Os
   desenhos aparecem em ordem quando a tela entra na janela. */

import { useEffect, useRef, useState } from "react";
import { Tela } from "./leitura";
import { CAPITULOS } from "@/lib/defesa-conteudo";

const W = 1920, H = 1080, CX = W / 2, CY = H / 2;
const M = 0.48, NX = 32, NY = 17, LX = (NX * M) / 2, LY = (NY * M) / 2; // a tela: 15,36 × 8,16 m
// a câmera: a parede do fundo a Z0, em 640 × 340 px (o desenho da sala dos grafismos)
const Z0 = 20, F = (640 / (NX * M)) * Z0;
const px = (X: number, Y: number, Z: number) => [CX + (F * X) / Z, CY - (F * Y) / Z] as const;
const ZPERTO = 2.2; // até onde as superfícies vêm (cortadas pela moldura)
const r = (v: number) => Math.round(v * 10) / 10;

/* aparece quando entra na janela; cada parte espera a sua vez */
function useVisto<T extends Element>() {
  const ref = useRef<T>(null);
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisto(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, visto] as const;
}
const surge = (visto: boolean, atraso: number, dur = 900) => ({
  style: { opacity: visto ? 1 : 0, transition: `opacity ${dur}ms ease-out ${atraso}ms` },
});
/* uma linha que se desenha: pathLength 1 e o traço correndo */
const traca = (visto: boolean, atraso: number, dur = 1100) => ({
  pathLength: 1, strokeDasharray: 1,
  style: { strokeDashoffset: visto ? 0 : 1, transition: `stroke-dashoffset ${dur}ms cubic-bezier(.4,0,.2,1) ${atraso}ms` },
});
const fio = { vectorEffect: "non-scaling-stroke" as const, fill: "none" };

/* a figura e, embaixo, a legenda e o porquê */
function Figura({ num, rotulo, legenda, corpo, recorte = [0, 0, W, H], children }: { num: string; rotulo: string; legenda: string; corpo: string; recorte?: number[]; children: (visto: boolean) => React.ReactNode }) {
  const [ref, visto] = useVisto<HTMLDivElement>();
  return (
    <Tela num={num} rotulo={rotulo} pagina="20">
      <div ref={ref} className="w-full max-w-[1500px]">
        <svg viewBox={recorte.join(" ")} className="block h-auto w-full" role="img" aria-label={legenda}>{children(visto)}</svg>
        <div className="mx-auto mt-10 grid max-w-[1180px] gap-x-16 gap-y-4 md:grid-cols-[1fr_1.4fr]" {...surge(visto, 600)}>
          <p className="font-univers text-[12px] uppercase leading-relaxed tracking-[0.14em] text-branco/65 md:text-[13px]">{legenda}</p>
          <p className="font-univers text-[15px] font-light leading-relaxed text-branco/70 md:text-[17px]">{corpo}</p>
        </div>
      </div>
    </Tela>
  );
}
const Txt = ({ x, y, children, ancora = "start", cor = "currentColor", tam = 24, ...p }: { x: number; y: number; children: React.ReactNode; ancora?: "start" | "middle" | "end"; cor?: string; tam?: number } & React.SVGProps<SVGTextElement>) => (
  <text x={x} y={y} textAnchor={ancora} fill={cor} fontSize={tam} className="font-univers" style={{ letterSpacing: "0.04em" }} {...p}>{children}</text>
);


/* ------------------------------------------------------------- a Luz
   A Luz é o gradiente da paleta (rosa, azul, âmbar, laranja, de cima para
   baixo) e mora na tela: é a imagem acesa na parede do fundo. A sala não tem
   cor própria; ela recebe a luz da tela. O teto recebe o rosa de cima, o piso
   o laranja de baixo, e cada linha das paredes a cor da tela na mesma altura.
   A luz apaga conforme vem para a frente, longe da tela; o ponto, no meio, é
   a fonte, em branco. */
const LUZ: [number, string][] = [[0, "#EE2F58"], [0.38, "#46A2B7"], [0.72, "#FFAE0D"], [1, "#F93406"]];
const ESCURO = "#0a0a0a";
const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function corLuz(t: number) {
  const v = Math.min(1, Math.max(0, t));
  let k = 0;
  while (k < LUZ.length - 2 && v > LUZ[k + 1][0]) k++;
  const [t0, c0] = LUZ[k], [t1, c1] = LUZ[k + 1], f = (v - t0) / (t1 - t0), a = hex(c0), b = hex(c1);
  return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * f)).join(",")})`;
}
// a cor de uma altura da sala: o topo da tela é o rosa; a base, o laranja
const corDaAltura = (Y: number) => corLuz((LY - Y) / (2 * LY));
// até onde a luz chega: na profundidade ZFRENTE, ela já apagou
const ZFRENTE = 6.2;
const brilho = (z: number) => Math.min(1, Math.max(0, (1 / z - 1 / ZFRENTE) / (1 / Z0 - 1 / ZFRENTE)));

/* a tela acesa: a Luz de cima para baixo, com as juntas dos módulos em escuro */
function TelaAcesa({ x, y, w, h, id, v, atraso, juntas = 0.5 }: { x: number; y: number; w: number; h: number; id: string; v: boolean; atraso: number; juntas?: number }) {
  const s = w / NX;
  return (
    <g {...surge(v, atraso, 1400)}>
      <defs>
        <linearGradient id={id} x1={0} y1={0} x2={0} y2={1}>{LUZ.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}</linearGradient>
      </defs>
      <rect x={r(x)} y={r(y)} width={r(w)} height={r(h)} fill={`url(#${id})`} />
      <g stroke={ESCURO} strokeOpacity={juntas} strokeWidth={1.2}>
        {Array.from({ length: NX - 1 }, (_, i) => <line key={`c${i}`} x1={r(x + (i + 1) * s)} y1={r(y)} x2={r(x + (i + 1) * s)} y2={r(y + h)} {...fio} />)}
        {Array.from({ length: NY - 1 }, (_, j) => <line key={`l${j}`} x1={r(x)} y1={r(y + (j + 1) * s)} x2={r(x + w)} y2={r(y + (j + 1) * s)} {...fio} />)}
      </g>
    </g>
  );
}
const telaNaSala = () => { const [a, b] = [px(-LX, LY, Z0), px(LX, -LY, Z0)]; return { x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1] }; };

/* o ponto: a fonte da luz, em branco, com o brilho em volta */
function Ponto({ id, v, atraso, rotulo }: { id: string; v: boolean; atraso: number; rotulo: string }) {
  return (
    <g {...surge(v, atraso, 900)}>
      <defs>
        <radialGradient id={id}><stop offset={0} stopColor="#fff" stopOpacity={0.95} /><stop offset={0.35} stopColor="#fff" stopOpacity={0.45} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></radialGradient>
      </defs>
      <circle cx={CX} cy={CY} r={70} fill={`url(#${id})`} />
      <circle cx={CX} cy={CY} r={9} fill="#fff" />
      <Txt x={CX} y={CY + 52} cor={ESCURO} tam={24} ancora="middle">{rotulo}</Txt>
    </g>
  );
}

/* as linhas da sala que recebem a luz. Cada ortogonal tem a cor da sua altura e
   apaga da tela para a frente; cada transversal tem o brilho da sua profundidade
   (nas paredes, a Luz de cima para baixo, como na tela). superficies: quais
   planos entram; ate: até que profundidade vão as transversais. */
type Plano = "teto" | "piso" | "paredes";
function ortogonais(planos: Plano[]) {
  const o: { X: number; Y: number }[] = [];
  for (let i = 0; i <= NX; i++) {
    const X = -LX + i * M;
    if (planos.includes("teto")) o.push({ X, Y: LY });
    if (planos.includes("piso")) o.push({ X, Y: -LY });
  }
  if (planos.includes("paredes")) for (let j = 1; j < NY; j++) for (const X of [-LX, LX]) o.push({ X, Y: -LY + j * M });
  return o;
}
function LinhasDeLuz({ planos, v, atraso, prefixo, desenha = false, transversais = true, forca = 0.9 }: { planos: Plano[]; v: boolean; atraso: number; prefixo: string; desenha?: boolean; transversais?: boolean; forca?: number }) {
  const os = ortogonais(planos);
  const zs: number[] = [];
  for (let z = Z0 - M; z > ZFRENTE; z -= M) zs.push(z);
  return (
    <g>
      <defs>
        {os.map(({ X, Y }, k) => {
          const a = px(X, Y, Z0), b = px(X, Y, ZFRENTE), c = corDaAltura(Y);
          return (
            <linearGradient key={k} id={`${prefixo}-o${k}`} gradientUnits="userSpaceOnUse" x1={r(a[0])} y1={r(a[1])} x2={r(b[0])} y2={r(b[1])}>
              <stop offset={0} stopColor={c} stopOpacity={forca} /><stop offset={1} stopColor={c} stopOpacity={0} />
            </linearGradient>
          );
        })}
        {planos.includes("paredes") && zs.map((z, k) => {
          const a = px(LX, LY, z), b = px(LX, -LY, z);
          return <linearGradient key={`p${k}`} id={`${prefixo}-p${k}`} gradientUnits="userSpaceOnUse" x1={0} y1={r(a[1])} x2={0} y2={r(b[1])}>{LUZ.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}</linearGradient>;
        })}
      </defs>
      <g strokeWidth={1.3}>
        {os.map(({ X, Y }, k) => {
          const a = px(X, Y, Z0), b = px(X, Y, ZPERTO);
          return <line key={k} x1={r(a[0])} y1={r(a[1])} x2={r(b[0])} y2={r(b[1])} stroke={`url(#${prefixo}-o${k})`} {...fio} {...(desenha ? traca(v, atraso + k * 18, 1000) : surge(v, atraso, 1400))} />;
        })}
      </g>
      {transversais && (
        <g strokeWidth={1.3} {...surge(v, atraso + 300, 1400)}>
          {zs.map((z, k) => {
            const op = forca * brilho(z), [tl, br] = [px(-LX, LY, z), px(LX, -LY, z)];
            return (
              <g key={k} strokeOpacity={r(op * 100) / 100}>
                {planos.includes("teto") && <line x1={r(tl[0])} y1={r(tl[1])} x2={r(br[0])} y2={r(tl[1])} stroke={corDaAltura(LY)} {...fio} />}
                {planos.includes("piso") && <line x1={r(tl[0])} y1={r(br[1])} x2={r(br[0])} y2={r(br[1])} stroke={corDaAltura(-LY)} {...fio} />}
                {planos.includes("paredes") && [tl[0], br[0]].map(x => <line key={x} x1={r(x)} y1={r(tl[1])} x2={r(x)} y2={r(br[1])} stroke={`url(#${prefixo}-p${k})`} {...fio} />)}
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
}
/* a grade da sala sem luz: o que a luz não alcança continua lá, em cinza */
function Superficies({ v, atraso, planos = ["teto", "piso", "paredes"], opacidade = 0.1 }: { v: boolean; atraso: number; planos?: Plano[]; opacidade?: number }) {
  const os = ortogonais(planos);
  const zs: number[] = [];
  for (let z = Z0 - M; z > ZPERTO; z -= M) zs.push(z);
  return (
    <g stroke="#fff" strokeOpacity={opacidade} strokeWidth={1} {...surge(v, atraso, 1400)}>
      {os.map(({ X, Y }, k) => { const a = px(X, Y, Z0), b = px(X, Y, ZPERTO); return <line key={k} x1={r(a[0])} y1={r(a[1])} x2={r(b[0])} y2={r(b[1])} {...fio} />; })}
      {zs.map((z, k) => {
        const [tl, br] = [px(-LX, LY, z), px(LX, -LY, z)];
        return (
          <g key={k}>
            {planos.includes("teto") && <line x1={r(tl[0])} y1={r(tl[1])} x2={r(br[0])} y2={r(tl[1])} {...fio} />}
            {planos.includes("piso") && <line x1={r(tl[0])} y1={r(br[1])} x2={r(br[0])} y2={r(br[1])} {...fio} />}
            {planos.includes("paredes") && [tl[0], br[0]].map(x => <line key={x} x1={r(x)} y1={r(tl[1])} x2={r(x)} y2={r(br[1])} {...fio} />)}
          </g>
        );
      })}
    </g>
  );
}

/* 1 · a tela de fundo, de frente: 32 × 17 quadrados de 48 cm. A grade se desenha;
   a tela acende com a Luz; o módulo do canto fica cheio, em branco */
export function FiguraTela({ num }: { num: string }) {
  const c = CAPITULOS[0], s = 46, w = NX * s, h = NY * s, x0 = (W - w) / 2, y0 = (H - h) / 2 - 20;
  return (
    <Figura num={num} rotulo="A tela de fundo" legenda={c.legendas[0]} corpo={c.corpo[0]}>
      {v => (
        <>
          {/* a luz acende por baixo da grade desenhada */}
          <TelaAcesa x={x0} y={y0} w={w} h={h} id="luz-tela-frente" v={v} atraso={1700} juntas={0.6} />
          {/* a grade em branco, que se apaga quando a tela acende */}
          <g stroke="#fff" strokeWidth={1} style={{ opacity: v ? 0 : 1, transition: "opacity 900ms ease-out 2300ms" }}>
            <g strokeOpacity={0.32}>
              {Array.from({ length: NX + 1 }, (_, i) => <line key={`c${i}`} x1={x0 + i * s} y1={y0} x2={x0 + i * s} y2={y0 + h} {...fio} {...traca(v, i * 28, 900)} />)}
              {Array.from({ length: NY + 1 }, (_, j) => <line key={`l${j}`} x1={x0} y1={y0 + j * s} x2={x0 + w} y2={y0 + j * s} {...fio} {...traca(v, 300 + j * 40, 1000)} />)}
            </g>
          </g>
          {/* o módulo, no canto */}
          <rect x={x0} y={y0 + h - s} width={s} height={s} fill="#fff" {...surge(v, 3000, 600)} />
          <g {...surge(v, 3300)}>
            <line x1={x0 - 14} y1={y0 + h - s / 2} x2={x0 - 54} y2={y0 + h - s / 2} stroke="#fff" strokeWidth={1.5} {...fio} />
            <Txt x={x0 - 66} y={y0 + h - s / 2 + 9} cor="#fff" ancora="end">48 cm</Txt>
          </g>
          {/* as cotas: 32 por 17, sem sobra */}
          <g {...surge(v, 3500)} className="text-branco/80">
            <line x1={x0} y1={y0 + h + 34} x2={x0 + w} y2={y0 + h + 34} stroke="#fff" strokeOpacity={0.5} {...fio} />
            {[x0, x0 + w].map(x => <line key={x} x1={x} y1={y0 + h + 24} x2={x} y2={y0 + h + 44} stroke="#fff" strokeOpacity={0.5} {...fio} />)}
            <Txt x={x0 + w / 2} y={y0 + h + 84} ancora="middle">32 × 48 cm = 15,36 m</Txt>
            <line x1={x0 + w + 34} y1={y0} x2={x0 + w + 34} y2={y0 + h} stroke="#fff" strokeOpacity={0.5} {...fio} />
            {[y0, y0 + h].map(y => <line key={y} x1={x0 + w + 24} y1={y} x2={x0 + w + 44} y2={y} stroke="#fff" strokeOpacity={0.5} {...fio} />)}
            <Txt x={x0 + w + 58} y={y0 + h / 2 - 6}>17 × 48 cm</Txt>
            <Txt x={x0 + w + 58} y={y0 + h / 2 + 26}>8,16 m</Txt>
          </g>
        </>
      )}
    </Figura>
  );
}

/* 2 · a sala de um ponto só: a grade de todas as superfícies, a tela acesa no
   fundo e a luz dela correndo pelas linhas da sala; as quatro arestas vão para
   a tela e, por dentro dela, até o ponto */
export function FiguraPerspectiva({ num }: { num: string }) {
  const c = CAPITULOS[1], t = telaNaSala();
  const cantos = [[-LX, LY], [LX, LY], [LX, -LY], [-LX, -LY]] as const;
  return (
    <Figura num={num} rotulo="A sala, de um ponto" legenda={c.legendas[0]} corpo={c.corpo[0]}>
      {v => (
        <>
          <defs>
            <clipPath id="moldura-sala"><rect width={W} height={H} /></clipPath>
            {/* as arestas levam a cor do canto da tela e apagam para a frente, sem sumir */}
            {cantos.map(([X, Y], k) => {
              const a = px(X, Y, Z0), b = px(X, Y, (F * LX) / CX), cor = corDaAltura(Y);
              return <linearGradient key={k} id={`aresta-${k}`} gradientUnits="userSpaceOnUse" x1={r(a[0])} y1={r(a[1])} x2={r(b[0])} y2={r(b[1])}><stop offset={0} stopColor={cor} /><stop offset={1} stopColor={cor} stopOpacity={0.3} /></linearGradient>;
            })}
          </defs>
          <g clipPath="url(#moldura-sala)">
            <Superficies v={v} atraso={0} />
            <TelaAcesa {...t} id="luz-tela-sala" v={v} atraso={500} />
            <LinhasDeLuz planos={["teto", "piso", "paredes"]} v={v} atraso={1100} prefixo="sala" forca={0.75} />
            {/* as arestas: da frente até o canto da tela; por dentro dela, tracejadas, até o ponto */}
            {cantos.map(([X, Y], k) => {
              const a = px(X, Y, ZPERTO), b = px(X, Y, Z0);
              return (
                <g key={k}>
                  <line x1={r(a[0])} y1={r(a[1])} x2={r(b[0])} y2={r(b[1])} stroke={`url(#aresta-${k})`} strokeWidth={3} {...fio} {...traca(v, 2000 + k * 150, 1300)} />
                  <line x1={r(b[0])} y1={r(b[1])} x2={CX} y2={CY} stroke={ESCURO} strokeOpacity={0.75} strokeDasharray="6 8" strokeWidth={2} {...fio} {...surge(v, 3300 + k * 120, 700)} />
                </g>
              );
            })}
            <Ponto id="brilho-sala" v={v} atraso={3900} rotulo="o ponto · dentro da tela" />
          </g>
        </>
      )}
    </Figura>
  );
}

/* 3 · o piso em perspectiva: as ortogonais vão para o ponto, mas não dizem onde
   cada fileira acaba; a diagonal a 45° diz: a cada cruzamento, a luz chega à
   fileira seguinte */
export function FiguraDiagonal({ num }: { num: string }) {
  const c = CAPITULOS[2], t = telaNaSala();
  const Y = -LY, cor = corDaAltura(Y);
  // as profundidades: a diagonal sai do canto do fundo, à esquerda, e anda um módulo
  // para a direita a cada módulo que vem para a frente; só as fileiras que cabem na moldura
  const passos: number[] = [];
  const zMin = (F * LY) / (H - 50 - CY);
  for (let i = 0; i <= NX && Z0 - i * M > zMin; i++) passos.push(i);
  const ultimo = passos[passos.length - 1];
  const d0 = px(-LX, Y, Z0), d1 = px(-LX + ultimo * M, Y, Z0 - ultimo * M);
  return (
    <Figura num={num} rotulo="A diagonal" legenda={c.legendas[0].replace(" em vermelho", "")} corpo={c.corpo[0]} recorte={[0, 300, W, H - 300]}>
      {v => (
        <>
          <defs><clipPath id="moldura-piso"><rect width={W} height={H} /></clipPath></defs>
          <g clipPath="url(#moldura-piso)">
            <line x1={0} y1={CY} x2={W} y2={CY} stroke="#fff" strokeOpacity={0.2} strokeDasharray="4 8" {...fio} {...surge(v, 0)} />
            <TelaAcesa {...t} id="luz-tela-piso" v={v} atraso={0} />
            <Ponto id="brilho-piso" v={v} atraso={300} rotulo="o ponto" />
            {/* 1 · as ortogonais, com a luz da base da tela */}
            <LinhasDeLuz planos={["piso"]} v={v} atraso={500} prefixo="piso" desenha transversais={false} forca={0.95} />
            {/* 2 · a diagonal, em branco */}
            <line x1={r(d0[0])} y1={r(d0[1])} x2={r(d1[0])} y2={r(d1[1])} stroke="#fff" strokeWidth={2.5} {...fio} {...traca(v, 1700, 1400)} />
            {/* 3 · cada cruzamento: a fileira seguinte acende, com o brilho da sua profundidade */}
            {passos.slice(1).map((i, k) => {
              const z = Z0 - i * M, a = px(-LX, Y, z), b = px(LX, Y, z), p = px(-LX + i * M, Y, z), tt = 3000 + k * 110;
              return (
                <g key={i}>
                  <line x1={r(a[0])} y1={r(a[1])} x2={r(b[0])} y2={r(b[1])} stroke={cor} strokeOpacity={r((0.12 + 0.83 * brilho(z)) * 100) / 100} strokeWidth={1.3} {...fio} {...surge(v, tt + 80, 500)} />
                  <circle cx={r(p[0])} cy={r(p[1])} r={r(3.6 * Z0 / z)} fill="#fff" {...surge(v, tt, 300)} />
                </g>
              );
            })}
          </g>
        </>
      )}
    </Figura>
  );
}
