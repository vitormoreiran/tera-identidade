"use client";

/* A matriz da sala, desenhada: as figuras das três afirmações da defesa
   (Entrega 2) na p. 19. Cada uma é a figura que a legenda da defesa descreve:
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

/* As linhas que marcam (o módulo, as arestas, o ponto, a diagonal) são da Luz, o
   gradiente da paleta, de cima para baixo como na tela: cada linha tem a cor que a
   Luz tem na altura dela. O resto do desenho é a grade, em branco. */
const LUZ = [[0, "#C7955D"], [1, "#B8B5AF"]] as const;   // da Matéria, Ocre e Cimento (04/12/2026: o rosa e o verde saíram)
const W = 1920, H = 1080, CX = W / 2, CY = H / 2;
const M = 0.48, NX = 32, NY = 17, LX = (NX * M) / 2, LY = (NY * M) / 2; // a tela: 15,36 × 8,16 m
// a câmera: a parede do fundo a Z0, em 640 × 340 px (o desenho da sala dos grafismos)
const Z0 = 20, F = (640 / (NX * M)) * Z0;
const px = (X: number, Y: number, Z: number) => [CX + (F * X) / Z, CY - (F * Y) / Z] as const;
const ZPERTO = 2.2; // até onde as superfícies vêm (cortadas pela moldura)
const r = (v: number) => Math.round(v * 10) / 10;
/* a Luz na altura da figura inteira: no alto o rosa, embaixo o verde */
const LuzVertical = ({ id }: { id: string }) => (
  <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={H}>{LUZ.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}</linearGradient>
);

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
    <Tela num={num} rotulo={rotulo} pagina="19">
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

/* 1 · a tela de fundo, de frente: 32 × 17 quadrados de 48 cm, um deles cheio */
export function FiguraTela({ num }: { num: string }) {
  const c = CAPITULOS[0], s = 46, w = NX * s, h = NY * s, x0 = (W - w) / 2, y0 = (H - h) / 2 - 20;
  return (
    <Figura num={num} rotulo="A tela de fundo" legenda={c.legendas[0]} corpo={c.corpo[0]}>
      {v => (
        <>
          {/* a grade: as colunas e as fileiras, uma a uma */}
          <g stroke="#fff" strokeOpacity={0.32} strokeWidth={1}>
            {Array.from({ length: NX + 1 }, (_, i) => <line key={`c${i}`} x1={x0 + i * s} y1={y0} x2={x0 + i * s} y2={y0 + h} {...fio} {...traca(v, i * 28, 900)} />)}
            {Array.from({ length: NY + 1 }, (_, j) => <line key={`l${j}`} x1={x0} y1={y0 + j * s} x2={x0 + w} y2={y0 + j * s} {...fio} {...traca(v, 300 + j * 40, 1000)} />)}
          </g>
          <rect x={x0} y={y0} width={w} height={h} stroke="#fff" strokeOpacity={0.7} strokeWidth={1.5} {...fio} {...surge(v, 1400)} />
          {/* o módulo, no canto */}
          <defs><LuzVertical id="luz-tela" /></defs>
          <rect x={x0} y={y0 + h - s} width={s} height={s} fill="url(#luz-tela)" {...surge(v, 1900, 600)} />
          <g {...surge(v, 2300)}>
            <line x1={x0 - 14} y1={y0 + h - s / 2} x2={x0 - 54} y2={y0 + h - s / 2} stroke="#fff" strokeOpacity={0.6} strokeWidth={1.5} {...fio} />
            <Txt x={x0 - 66} y={y0 + h - s / 2 + 9} cor="#ffffff" ancora="end">48 cm</Txt>
          </g>
          {/* as cotas: 32 por 17, sem sobra */}
          <g {...surge(v, 2600)} className="text-branco/80">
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

/* as superfícies da sala em perspectiva: o piso, o teto e as paredes, na mesma grade */
function Superficies({ v, atraso, opacidade = 0.2 }: { v: boolean; atraso: number; opacidade?: number }) {
  const linhas: [number, number, number, number][] = [];
  const zs: number[] = [];
  for (let z = Z0; z > ZPERTO; z -= M) zs.push(z);
  // as ortogonais: do fundo até a frente, em cada linha da grade
  for (let i = 0; i <= NX; i++) {
    const X = -LX + i * M;
    for (const Y of [-LY, LY]) { const a = px(X, Y, Z0), b = px(X, Y, ZPERTO); linhas.push([a[0], a[1], b[0], b[1]]); }
  }
  for (let j = 1; j < NY; j++) {
    const Y = -LY + j * M;
    for (const X of [-LX, LX]) { const a = px(X, Y, Z0), b = px(X, Y, ZPERTO); linhas.push([a[0], a[1], b[0], b[1]]); }
  }
  // as transversais: um anel por profundidade, de 48 em 48 cm
  const aneis = zs.slice(1).map(z => { const [a, b] = [px(-LX, LY, z), px(LX, -LY, z)]; return { x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1] }; });
  return (
    <g stroke="#fff" strokeOpacity={opacidade} strokeWidth={1} {...surge(v, atraso, 1400)}>
      {linhas.map(([x1, y1, x2, y2], k) => <line key={k} x1={r(x1)} y1={r(y1)} x2={r(x2)} y2={r(y2)} {...fio} />)}
      {aneis.map((a, k) => <rect key={`a${k}`} x={r(a.x)} y={r(a.y)} width={r(a.w)} height={r(a.h)} {...fio} />)}
    </g>
  );
}
/* a parede do fundo: a tela, 32 × 17 */
function Fundo({ v, atraso, opacidade = 0.45 }: { v: boolean; atraso: number; opacidade?: number }) {
  const [a, b] = [px(-LX, LY, Z0), px(LX, -LY, Z0)], s = (b[0] - a[0]) / NX;
  return (
    <g stroke="#fff" strokeWidth={1} {...surge(v, atraso, 1000)}>
      <g strokeOpacity={opacidade * 0.6}>
        {Array.from({ length: NX - 1 }, (_, i) => <line key={`c${i}`} x1={a[0] + (i + 1) * s} y1={a[1]} x2={a[0] + (i + 1) * s} y2={b[1]} {...fio} />)}
        {Array.from({ length: NY - 1 }, (_, j) => <line key={`l${j}`} x1={a[0]} y1={a[1] + (j + 1) * s} x2={b[0]} y2={a[1] + (j + 1) * s} {...fio} />)}
      </g>
      <rect x={a[0]} y={a[1]} width={b[0] - a[0]} height={b[1] - a[1]} strokeOpacity={opacidade + 0.3} strokeWidth={1.5} {...fio} />
    </g>
  );
}

/* 2 · a sala de um ponto só: as quatro arestas vão para a tela e se encontram nela */
export function FiguraPerspectiva({ num }: { num: string }) {
  const c = CAPITULOS[1];
  const cantos = [[-LX, LY], [LX, LY], [LX, -LY], [-LX, -LY]] as const;
  return (
    <Figura num={num} rotulo="A sala, de um ponto" legenda={c.legendas[0]} corpo={c.corpo[0]}>
      {v => (
        <>
          <defs>
            <clipPath id="moldura-sala"><rect width={W} height={H} /></clipPath>
            <LuzVertical id="luz-sala" />
          </defs>
          <g clipPath="url(#moldura-sala)">
            <Superficies v={v} atraso={0} />
            <Fundo v={v} atraso={300} />
            {/* as arestas: da frente até o canto da tela; dali, tracejadas, até o ponto */}
            {cantos.map(([X, Y], k) => {
              const a = px(X, Y, ZPERTO), b = px(X, Y, Z0);
              return (
                <g key={k} stroke="url(#luz-sala)" strokeWidth={2.5}>
                  <line x1={r(a[0])} y1={r(a[1])} x2={r(b[0])} y2={r(b[1])} {...fio} {...traca(v, 1300 + k * 150, 1300)} />
                  <line x1={r(b[0])} y1={r(b[1])} x2={CX} y2={CY} strokeDasharray="6 8" strokeWidth={2} {...fio} {...surge(v, 2700 + k * 120, 700)} />
                </g>
              );
            })}
            <g {...surge(v, 3400, 700)}>
              <circle cx={CX} cy={CY} r={11} fill="#fff" />
              <circle cx={CX} cy={CY} r={26} stroke="#fff" strokeOpacity={0.7} strokeWidth={1.5} {...fio} />
              <Txt x={CX + 40} y={CY - 18} cor="#ffffff" tam={26} stroke="#0b0b0b" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">o ponto · dentro da tela</Txt>
            </g>
          </g>
        </>
      )}
    </Figura>
  );
}

/* 3 · o piso em perspectiva: as ortogonais vão para o ponto, mas não dizem onde
   cada fileira acaba; a diagonal a 45° diz: cada cruzamento é uma profundidade */
export function FiguraDiagonal({ num }: { num: string }) {
  const c = CAPITULOS[2];
  const Y = -LY;
  // as profundidades: a diagonal sai do canto do fundo, à esquerda, e anda um módulo
  // para a direita a cada módulo que vem para a frente
  const passos: number[] = [];
  // só as fileiras que cabem na moldura
  const zMin = (F * LY) / (H - 50 - CY);
  for (let i = 0; i <= NX && Z0 - i * M > zMin; i++) passos.push(i);
  const ultimo = passos[passos.length - 1];
  const d0 = px(-LX, Y, Z0), d1 = px(-LX + ultimo * M, Y, Z0 - ultimo * M);
  return (
    <Figura num={num} rotulo="A diagonal" legenda={c.legendas[0].replace(" em vermelho", "")} corpo={c.corpo[0]} recorte={[0, 300, W, H - 300]}>
      {v => (
        <>
          <defs><clipPath id="moldura-piso"><rect width={W} height={H} /></clipPath><LuzVertical id="luz-piso" /></defs>
          <g clipPath="url(#moldura-piso)">
            {/* o horizonte e o ponto */}
            <g {...surge(v, 0)}>
              <line x1={0} y1={CY} x2={W} y2={CY} stroke="#fff" strokeOpacity={0.25} strokeDasharray="4 8" {...fio} />
              <circle cx={CX} cy={CY} r={7} fill="#fff" fillOpacity={0.8} />
              <Txt x={CX + 22} y={CY - 16} cor="#ffffff" tam={24} opacity={0.75} stroke="#0b0b0b" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">o ponto</Txt>
            </g>
            <Fundo v={v} atraso={100} opacidade={0.3} />
            {/* 1 · as ortogonais: do ponto para a frente, uma por coluna */}
            <g stroke="#fff" strokeOpacity={0.45} strokeWidth={1}>
              {Array.from({ length: NX + 1 }, (_, i) => {
                const X = -LX + i * M, a = px(X, Y, Z0), b = px(X, Y, ZPERTO);
                return <line key={i} x1={r(a[0])} y1={r(a[1])} x2={r(b[0])} y2={r(b[1])} {...fio} {...traca(v, 400 + i * 25, 900)} />;
              })}
            </g>
            {/* 2 · a diagonal, em vermelho */}
            <line x1={r(d0[0])} y1={r(d0[1])} x2={r(d1[0])} y2={r(d1[1])} stroke="url(#luz-piso)" strokeWidth={2.5} {...fio} {...traca(v, 1700, 1400)} />
            {/* 3 · cada cruzamento: a fileira seguinte */}
            {passos.slice(1).map((i, k) => {
              const z = Z0 - i * M, a = px(-LX, Y, z), b = px(LX, Y, z), p = px(-LX + i * M, Y, z), t = 3000 + k * 110;
              return (
                <g key={i}>
                  <line x1={r(a[0])} y1={r(a[1])} x2={r(b[0])} y2={r(b[1])} stroke="#fff" strokeOpacity={0.55} strokeWidth={1} {...fio} {...surge(v, t + 80, 500)} />
                  <circle cx={r(p[0])} cy={r(p[1])} r={r(3.6 * Z0 / z)} fill="url(#luz-piso)" {...surge(v, t, 300)} />
                </g>
              );
            })}
          </g>
        </>
      )}
    </Figura>
  );
}
