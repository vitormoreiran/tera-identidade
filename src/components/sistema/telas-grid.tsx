"use client";

/* O grid das peças com a logo oficial: as regras, os formatos e
   as composições. As aplicações (p. 41) estão em telas-aplicacao. */

import { useEffect, useRef, useState } from "react";
import { Revela, Tela } from "./leitura";
import { VideoVisivel } from "./linha";
import { CabecaRegras, Regras, type Regra } from "./regras";

const frase = "font-univers font-light tracking-[-0.022em] [text-wrap:balance]";

export const REGRAS: [string, string, string][] = [
  ["Módulo", "u = campo/6", "um sexto do campo, a medida do texto; a logo se mede em campos. No cartaz, o lado menor tem 48u (nas finas, a altura tem 18u)"],
  ["Margem", "3u", "em volta de tudo; só a imagem passa dela e sangra até a borda; no formato A, a do pé é maior, porque leva a sobra"],
  ["Campo", "6u", "a altura do Téra e o quadrado da matriz; as linhas são as dos campos e as dos meios campos; quando o formato não fecha em campos inteiros, a última fileira é meia e fica no pé (a Tela 1: 16 × 8½); no formato A (cartaz, programa e carta), a proporção não fecha em campos: o grid parte do alto, com 8 × 11 campos, e a sobra fica no pé"],
  ["Vão", "3u", "entre a logo, o título, o texto dele e a régua; da imagem à logo, 3u ou mais"],
  ["Pé", "6u", "do bloco do título ao serviço, ou ao texto do comunicado, um campo inteiro"],
  ["Logo", "2½ × ½ · 5 × 1 · 10 × 2", "em campos e meios campos, pela caixa: 2½ × ½ no cabeçalho; 5 × 1 nas peças com informação; 10 × 2 quando a logo é a peça; a vertical, pela largura; em volta, 3 traços livres"],
  ["Título", "2u a 9u", "Téra Voz como numa frase, medida na altura da maiúscula, entrelinha de 1½; de 6u a 9u só quando a peça é só tipografia; a linha não passa da largura útil"],
  ["Texto", "1u · ¾u", "Téra Texto, entrelinha de 1½u no serviço e de 2u no texto longo; rótulos com ¾u"],
  ["Régua", "2u", "as marcas na mesma altura, da esquerda para a direita, no pé"],
  ["Lado", "à esquerda", "a logo e os blocos de texto na margem esquerda; só a linha de informação do alto e do pé pode ir à direita; a logo só vai ao centro no totem e em movimento"],
  ["Cor", "preto e branco", "a logo preta sobre claro e branca sobre escuro; sobre a imagem, segue o véu: branca no véu escuro, preta no véu claro"],
];


/* a construção: o cartaz da série A montado passo a passo, com a medida de cada
   passo em vermelho. As imagens saem de scripts/pecas-do-grid,
   todas com a mesma moldura: uma vai sobre a outra e a peça se monta. Quando a
   tela aparece, os passos andam sozinhos; um clique escolhe o passo e para. */
export const PASSOS: [string, string, string][] = [
  ["O módulo", "54u", "O lado menor tem 54u. Num cartaz de 1000 mm, u vale 18,5 mm."],
  ["A margem", "3u", "3u em volta de tudo."],
  ["Os campos", "6u", "Campos de 6u, a altura do Téra: só inteiros, 8 no lado menor, contados da margem de baixo. A sobra vira margem."],
  ["A régua", "2u", "As marcas com 2u, apoiadas na margem de baixo, da esquerda para a direita."],
  ["O serviço", "3u", "A um vão (3u) da régua; texto de 1u, rótulos de ¾u."],
  ["O título", "6u · 3u", "A data fica a um campo inteiro (6u) do serviço: é o pé. O título, a 3u da data, com 3u de altura, em caixa baixa."],
  ["A logo", "3u · 6u", "A um vão (3u) do título, na margem esquerda, com o Téra de 6u: a altura de um campo."],
  ["A imagem", "3u ou mais", "Fica com o que sobra: sangra até a borda e para na linha do grid que deixa 3u ou mais até a logo."],
  ["A peça", "", "O grid sai; as medidas ficam."],
];
const PASSO = (i: number) => `/sistema/oficial/construcao/passo-${String(i + 1).padStart(2, "0")}.jpg`;

export function TelaConstrucao({ num, pagina }: { num?: string; pagina: string }) {
  const [k, setK] = useState(0);
  const [solto, setSolto] = useState(true);
  const [visivel, setVisivel] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!solto || !visivel || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // o último passo (a peça pronta) fica mais tempo antes de recomeçar
    const t = setTimeout(() => setK(v => (v + 1) % PASSOS.length), k === PASSOS.length - 1 ? 4200 : 2400);
    return () => clearTimeout(t);
  }, [k, solto, visivel]);
  const escolher = (i: number) => { setSolto(false); setK(i); };
  return (
    <Tela num={num} rotulo="A construção" pagina={pagina} claro>
      <div ref={ref} className="grid w-full max-w-[1320px] items-center gap-10 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-12">
        {/* as imagens, uma sobre a outra: a do passo aparece por cima das de antes */}
        <div className="relative mx-auto w-full max-w-[min(100%,calc((100vh-170px)*1428/1503))]" style={{ aspectRatio: "1428 / 1503" }}>
          {PASSOS.map(([t], i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={t} src={PASSO(i)} alt={i === k ? `A construção, passo ${i + 1}: ${t}` : ""} aria-hidden={i !== k}
              className={`absolute inset-0 h-full w-full mix-blend-multiply transition-opacity duration-500 ease-out motion-reduce:transition-none ${i === k ? "opacity-100" : "opacity-0"}`} />
          ))}
        </div>
        <div>
          <p className="mb-8 font-univers text-[17px] font-light leading-relaxed text-preto/70 [text-wrap:balance] md:text-[19px]">
            Uma peça montada passo a passo: o módulo, a margem e os campos; depois as partes, de baixo para cima, cada uma a uma medida da anterior. A imagem fica com o que sobra e para numa linha do grid.
          </p>
          <ol className="border-b border-preto/12">
            {PASSOS.map(([t, m, s], i) => (
              <li key={t} className="border-t border-preto/12">
                <button type="button" onClick={() => escolher(i)} aria-current={i === k ? "step" : undefined}
                  className="grid w-full grid-cols-[2.2em_1fr_auto] items-baseline gap-x-3 py-2.5 text-left font-univers">
                  <span className={`text-[12px] tabular-nums ${i === k ? "text-[#e5352b]" : "text-preto/45"}`}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={`text-[16px] md:text-[17px] ${i === k ? "text-preto" : "text-preto/55"}`}>{t}</span>
                  <span className={`text-[12px] uppercase tracking-[0.14em] ${i === k ? "text-[#e5352b]" : "text-preto/45"}`}>{m}</span>
                  {i === k && <span className="col-start-2 col-end-4 pt-1.5 text-[14px] font-light leading-snug text-preto/70 md:text-[15px]">{s}</span>}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Tela>
  );
}

/* as regras do grid: as mesmas no livro (pp. 19–23) e aqui */
/* 11/12: as regras do grid no padrão de regras.tsx: o nome, a medida e como se aplica (o PDF segue com GRID_FIXO) */
const GRID_SITE: Regra[] = [
  { nome: "Campo", medida: ["6u de lado", "135 px · 120 px · 96 cm"], texto: "O quadrado que mede tudo, no post, na tela e na parede. Os blocos se alinham aos campos e aos meios campos; o texto se mede em u." },
  { nome: "Margem", medida: ["½ campo · 3u"], texto: "Em volta da peça; só a imagem passa dela. Quando o formato não fecha em campos inteiros, a sobra vai para o pé: no formato A (1080 × 1527 px), 110 px contra 68." },
  { nome: "Logo", medida: ["2½ × ½ · 5 × 1", "10 × 2 campos"], texto: "Pequena no cabeçalho, média com informação, grande quando a logo é a própria peça. Apoiada numa linha do grid e sempre na proporção do desenho: as medidas são de referência." },
  { nome: "Imagem", medida: ["de fundo · parcial · em bloco", "bloco de 3 × 2 ou 6 × 4"], texto: "Cobre a peça, parte dela ou um bloco dentro da margem, e termina numa linha do grid. Só cortada, sem borda nem moldura." },
  { nome: "Elemento sozinho", medida: ["título até 9u"], texto: "Um título ou a logo, sozinhos no fundo liso, com espaço em volta. É a peça só tipográfica." },
  { nome: "Informação", medida: ["Téra Texto · ¾u"], texto: "Data, hora e duração no alto ou meio campo acima da frase: 20.12.2026 · 20h · 120min." },
  { nome: "Lista", medida: ["½ campo por linha"], texto: "Um item por linha, entre linhas finas; as colunas caem nas linhas do grid, como na programação da semana. Cada registro tem uma cor só, e os registros alternam: Cal e Cimento no Subsolo, Subsolo e Subsolo a 60% no Cal. Na sinalização, um campo por destino." },
  { nome: "Título", medida: ["Téra Voz · 2u a 9u", "entrelinha de 1½"], texto: "Medido na altura da maiúscula; quanto mais a peça depende dele, maior. Do título ao bloco seguinte, meio campo." },
  { nome: "Texto", medida: ["Téra Texto · 1u", "entrelinha de 1½u"], texto: "Um sexto de campo de altura de maiúscula; no texto longo, entrelinha de 2u. Na tela, a maiúscula do texto tem pelo menos 16 px; a do rótulo e da informação, 12 px." },
  { nome: "Movimento", medida: ["o texto em 8 s"], texto: "A logo e o título param nas mesmas linhas da peça parada. O texto entra e sai como na p. 16; a logo tem os tempos dela (p. 10)." },
];

/* as regras do grid como estavam (o PDF usa GRID_FIXO; o site usa GRID_SITE, acima) */
export const GRID_FIXO: string[][] = [
  ["Campo", "O quadrado que mede tudo. Cada formato se mede em campos; quando não fecha, a última fileira é meia e fica no pé. Tudo se alinha às linhas dos campos e dos meios campos. Num post, 135 px; numa tela ou story, 120 px; na parede da sala, 96 cm."],
  ["Margem", "Meio campo, igual nos quatro lados. Só a imagem passa dela."],
  ["Logo", "Ocupa campos e meios campos, encostada nas linhas: pequena no cabeçalho (2½ × ½), média com informação (5 × 1), grande quando é a própria peça (10 × 2)."],
  ["Imagem", "Sempre grande: a peça inteira, a largura toda ou até a metade, com a borda solta numa linha. Nunca pequena e solta."],
  ["Elemento sozinho", "Sem imagem: um título ou a logo, sozinhos no fundo liso, com espaço em volta."],
  ["Informação", "Rótulo, data, endereço: numa faixa fina no alto e no pé da peça."],
  ["Lista", "Um item por linha, de meio campo de altura; as colunas nas linhas do grid."],
  ["Título", "Na Téra Voz (p. 15), de um terço de campo a um campo e meio de altura; meio campo até o bloco seguinte."],
  ["Texto", "Na Téra Texto (p. 15), com um sexto de campo de altura; na tela, nunca menor que 16 px."],
  ["Movimento", "O mesmo grid da peça parada: no vídeo, a logo e o título param nas mesmas linhas."],
];

/* as composições oficiais (scripts/grid-novo): a imagem grande, até a borda */
const G = "/sistema/site/grid/";   // a cópia do site (07/12: refeita nas cores técnicas, o vermelho e o azul das cotas; o PDF segue em pdf/grid)
/* 09/12: todas as peças em vídeo, com o texto em movimento (scripts/grid-novo/texto.mjs): o título entra pela
   Palavra e a informação pelo Campo do acervo (p. 25); a imagem e a logo ficam paradas. Na tela e no story,
   a sala de LED se move por baixo, como antes */
function Peca({ a, t, d, num, rotulo, pagina, larga = false }: { a: string; t: string; d: string; num: string; rotulo: string; pagina: string; larga?: boolean }) {
  /* 09/12: a peça inteira cabe na tela, com a legenda: a altura da tela menos o cabeçalho (72 px), as margens da
     Tela (2 × 96 px) e, nas largas, a legenda embaixo. Antes (84vh e 80vh), o pé da peça ficava fora num notebook */
  const cls = `block h-auto w-auto max-w-full outline outline-1 outline-white/15 ${larga ? "max-h-[calc(100vh-420px)]" : "max-h-[calc(100vh-290px)]"}`;
  return (
    <Tela num={num} rotulo={rotulo} pagina={pagina}>
      <div className={`flex w-full max-w-[1840px] items-end justify-center ${larga ? "flex-col items-start gap-6" : "flex-col gap-6 md:flex-row md:gap-12"}`}>
        <Revela>
          <VideoVisivel src={`${G}texto-${a}.mp4`} cartaz={`${G}texto-${a}.jpg`} className={cls} />
        </Revela>
        <Revela atraso={150} className="md:max-w-[360px]">
          <p className="font-univers text-[20px] font-light text-branco">{t}</p>
          <p className="mt-1 font-univers text-[15px] font-light leading-relaxed text-branco/60">{d}</p>
        </Revela>
      </div>
    </Tela>
  );
}

export const TELAS_GRID: Record<string, () => React.ReactNode> = {
  /* 18 · o grid */
  "19": () => (
    <>
      <Tela num="01" rotulo="O grid" pagina="19">
        <div className="flex w-full max-w-[1400px] flex-col-reverse items-center gap-12 md:flex-row-reverse md:items-end md:justify-between">
          {/* 11/12: a imagem antes do texto, como nas outras telas (o texto vem depois, à direita) */}
          <Revela className="max-w-[440px]">
            <p className={`${frase} text-[30px] leading-[1.12] md:text-[44px]`}>Tudo parte do campo: a grade de LED da sala, vista de frente.</p>
            <p className="mt-10 font-univers text-[15px] font-light leading-relaxed text-branco/60">Cada peça se divide em campos, e tudo parte das linhas: a logo, o texto e a imagem se apoiam nas linhas dos campos e dos meios campos. O texto se empilha de baixo para cima e só a imagem vai até a borda. Em volta, uma margem de meio campo.</p>
          </Revela>
          <Revela atraso={150}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${G}construcao.jpg`} alt="O grid sobre uma peça" className="block h-auto max-h-[calc(100vh-290px)] w-auto max-w-full" />
          </Revela>
        </div>
      </Tela>
      <Tela num="02" rotulo="A construção, em movimento" pagina="19">
        <div className="w-full max-w-[1840px]">
          <Revela>
            <video src={`${G}apresentacao.mp4`} poster={`${G}apresentacao.jpg`} muted loop autoPlay playsInline aria-label="A construção de duas peças sobre a imagem do espaço: o campo, a margem, a imagem, a logo, o texto e a peça pronta" className="block h-auto max-h-[78vh] w-full object-contain" />
          </Revela>
          <Revela atraso={150}><p className="mx-auto mt-16 max-w-[720px] text-center font-univers text-[16px] font-light leading-relaxed [text-wrap:balance] text-branco/55 md:text-[19px]">Duas peças montadas passo a passo sobre a imagem do espaço: a tela 16:9 e o post 4:5. Primeiro o campo e a margem; depois a imagem até a borda, a logo em 5 × 1 campos e o texto, de baixo para cima. No fim o grid sai e as medidas ficam.</p></Revela>
        </div>
      </Tela>
      <Tela num="03" rotulo="A logo no grid" pagina="19">
        <div className="w-full max-w-[1100px]">
          <Revela>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${G}logo-detalhe.jpg`} alt="A logo oficial em 5 × 1 campos" className="block h-auto w-full" />
          </Revela>
          <Revela atraso={150}><p className="mx-auto mt-16 max-w-[720px] text-center font-univers text-[16px] font-light leading-relaxed [text-wrap:balance] text-branco/55 md:text-[19px]">A logo horizontal tem perto de cinco campos por um. Apoiada numa linha do grid, mantém a proporção do desenho: 5 × 1 é a medida de referência. No cabeçalho, fica com metade desse tamanho; quando é a própria peça, com o dobro.</p></Revela>
        </div>
      </Tela>
    </>
  ),

  /* 19 · as regras */
  "20": () => (
    <>
      <Tela num="01" rotulo="As regras" pagina="20">
        <div className="w-full max-w-[1240px]">
          <CabecaRegras frase="O campo mede tudo." intro="O grid é o mesmo em toda peça da marca, do post à parede da sala. A unidade é o campo, um quadrado de 6u; a margem, a logo, o texto e a imagem são frações ou múltiplos dele." />
          <Regras className="mt-10" itens={GRID_SITE} />
        </div>
      </Tela>
      <Tela num="02" rotulo="As regras · o grid nas peças" pagina="20">
        <div className="flex w-full flex-col items-center justify-center gap-6 md:flex-row">
          {["emcima", "comunicado"].map((a, k) => (
            <Revela key={a} atraso={k * 150}>
              <VideoVisivel src={`${G}texto-${a}-grid.mp4`} cartaz={`${G}texto-${a}-grid.jpg`} className="block h-auto max-h-[calc(100vh-290px)] w-auto max-w-full outline outline-1 outline-white/15" />
            </Revela>
          ))}
        </div>
      </Tela>
    </>
  ),

  /* 20 · a imagem grande */
  "21": () => (
    <>
      <Peca num="01" rotulo="A imagem grande · Sobre a imagem" pagina="21" a="sobre" t="Sobre a imagem" d="A imagem ocupa a peça inteira. A logo no alto; título, texto e serviço embaixo." />
      <Peca num="02" rotulo="A imagem grande · Imagem em cima" pagina="21" a="emcima" t="Imagem em cima" d="A imagem ocupa a largura toda, até o meio da peça. O texto fica embaixo, sobre o fundo liso." />
      <Peca num="03" rotulo="A imagem grande · Programação" pagina="21" a="programacao" t="Programação" d="A imagem no alto; embaixo, a lista, um item por linha." />
    </>
  ),

  /* 21 · o elemento sozinho */
  "22": () => (
    <>
      <Peca num="01" rotulo="O elemento sozinho · Tipografia" pagina="22" a="tipo" t="Tipografia" d="Só o título, grande, sobre o fundo liso, sem imagem. A logo pequena no cabeçalho." />
      <Peca num="02" rotulo="O elemento sozinho · Comunicado" pagina="22" a="comunicado" t="Comunicado" d="Título e texto sobre o fundo liso, sem imagem." />
      <Peca num="03" rotulo="Tela horizontal · 16:9" pagina="22" a="tela" t="Tela horizontal" d="A imagem na tela inteira; a logo e a informação embaixo." larga />
    </>
  ),

  /* 22 · a marca expandida */
  "23": () => (
    <>
      <Peca num="01" rotulo="A marca expandida · Carrossel" pagina="23" a="carrossel" t="Carrossel" d="Três páginas num grid só. O título e a imagem passam de uma página à outra; o texto, não. Cada página tem o seu cabeçalho." larga />
      <Peca num="02" rotulo="A marca expandida · Story" pagina="23" a="story" t="Story" d="A imagem até o meio da tela; o título embaixo, no fundo liso." />
    </>
  ),
};
