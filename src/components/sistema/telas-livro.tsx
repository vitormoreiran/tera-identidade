"use client";

/* As telas das páginas que já têm leitura própria (a Abertura e A logo):
   uma coisa por tela, o que está sendo entregue em destaque. Os textos são os
   aprovados (o fluxograma da Entrega 1, a matriz da Entrega 2, o manifesto). */

import { TIERS } from "@/lib/mindmap-data";
import { Revela, Tela } from "./leitura";
import { VideoVisivel } from "./linha";

const LOGO = "/brand/oficial/tera-bradesco_logo_";
const MO = "/media/movimento-oficial/tera-bradesco_movimento_";
const E = (no: string) => TIERS.find(t => t.stage?.no === no)!;
const FECHO = TIERS.find(t => t.close)!.close!;

/* o texto do fluxograma, com o trecho entre colchetes sublinhado */
function Rico({ t }: { t: string }) {
  return <>{t.replace(/\s+-\s+/g, " — ").split(/(\[[^\]]+\])/).map((p, i) =>
    p.startsWith("[") ? <span key={i} className="underline decoration-1 underline-offset-[0.18em]">{p.slice(1, -1)}</span> : <span key={i}>{p}</span>)}</>;
}

/* uma afirmação do conceito: a frase grande e, embaixo, de onde ela vem */
function Afirmacao({ rotulo, frase, apoio }: { rotulo: string; frase: string; apoio: string }) {
  return (
    <Tela rotulo={rotulo}>
      <div className="max-w-[1100px] text-center">
        <Revela><p className="whitespace-pre-line font-univers text-[34px] font-light leading-[1.12] tracking-[-0.02em] md:text-[64px]"><Rico t={frase.replace(/\n/g, " ")} /></p></Revela>
        <Revela atraso={350}><p className="mt-10 font-univers text-[12px] uppercase tracking-[0.24em] text-branco/45">{apoio}</p></Revela>
      </div>
    </Tela>
  );
}

const capitalizar = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const TELAS: Record<string, () => React.ReactNode> = {
  /* a capa: a logo oficial entrando, no movimento Chapas */
  "1": () => (
    <Tela rotulo="Téra Bradesco · Brand book" cheia>
      <VideoVisivel src={`${MO}chapas-vertical_16x9.mp4`} className="h-[calc(100vh-72px)] w-full object-contain" />
    </Tela>
  ),
  /* o sumário fica no PDF; na leitura, o índice é a navegação */
  "2": () => null,
  "3": () => (
    <>
      <Afirmacao rotulo="p. 3 · O conceito · 01 O nome" frase={capitalizar(E("01").concl!.toLowerCase())} apoio={E("01").nodes.map(n => n.label).join(" · ")} />
      <Afirmacao rotulo="p. 3 · O conceito · 02 A obra" frase={E("02").concl!.replace("A terra saiu.\nNo lugar dela, [entrou luz].", "A terra saiu. No lugar dela, [entrou luz].")} apoio="O subsolo do antigo Hospital Matarazzo, escavado; quatro faces de LED no fundo do vão" />
    </>
  ),
  "4": () => (
    <>
      <Afirmacao rotulo="p. 4 · O conceito · 03 A categoria" frase="A categoria já é sobre [mudar de estado] — e sobre o ato de olhar." apoio={E("03").nodes.map(n => n.label).join(" · ")} />
      <Tela rotulo="p. 4 · O conceito · 04 Da matéria à luz">
        <div className="text-center">
          <Revela><p className="font-univers text-[44px] font-light leading-[1.05] tracking-[-0.025em] md:text-[96px]">Da matéria à luz.</p></Revela>
          <Revela atraso={500}><p className="font-univers text-[44px] font-light leading-[1.05] tracking-[-0.025em] text-branco/45 md:text-[96px]">Da luz à matéria.</p></Revela>
          <Revela atraso={900}><p className="mt-12 font-univers text-[12px] uppercase tracking-[0.24em] text-branco/45">{E("04").chain!.join(" → ")}</p></Revela>
        </div>
      </Tela>
    </>
  ),
  "5": () => (
    <Tela rotulo="p. 5 · O conceito · 05 A fusão">
      <div className="max-w-[1100px] text-center">
        <Revela><p className="font-univers text-[40px] font-light leading-[1.08] tracking-[-0.025em] md:text-[80px]">Matéria é a moldura.<br />Luz é o que a preenche.</p></Revela>
        <Revela atraso={450}><p className="mx-auto mt-10 max-w-[720px] font-univers text-[18px] font-light leading-relaxed text-branco/60 md:text-[22px]">A sala é uma matriz de quadrados vista de um ponto só. A marca é essa matriz vista de frente.</p></Revela>
        <Revela atraso={800}><p className="mt-8 font-univers text-[12px] uppercase tracking-[0.24em] text-branco/40">{FECHO.statements[0].replace("\n", " ")}</p></Revela>
      </div>
    </Tela>
  ),
  "6": () => (
    <Tela rotulo="p. 6 · Manifesto" claro>
      <div className="w-full max-w-[1200px]">
        <Revela><p className="font-univers text-[40px] font-light leading-[1.04] tracking-[-0.025em] md:text-[88px]">Uma identidade para espetáculos que ainda não existem.</p></Revela>
        <Revela atraso={400}>
          <div className="mt-14 grid max-w-[980px] gap-8 font-univers text-[17px] font-light leading-relaxed text-preto/70 md:grid-cols-2 md:text-[19px]">
            <p>Téra nasce para receber artistas, linguagens e obras de diferentes naturezas. Por isso, sua identidade não define uma estética fechada: estabelece um sistema reconhecível, capaz de se transformar a cada espetáculo.</p>
            <p>Esse sistema junta as duas palavras do conceito. Matéria vem da arquitetura: as grades que revestem a sala, o formato e os ângulos dos painéis de LED, a terra que ficou nos pilares. Luz vem do que acontece dentro dela: a obra que muda a cada espetáculo.</p>
          </div>
        </Revela>
      </div>
    </Tela>
  ),

  /* A logo */
  "7": () => (
    <>
      <Tela rotulo="p. 7 · A logo oficial · horizontal">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Revela className="w-full"><img src={`${LOGO}horizontal_branco.svg`} alt="Téra Bradesco, horizontal" className="mx-auto w-[78%] max-w-[1100px]" /></Revela>
      </Tela>
      <Tela rotulo="p. 7 · A logo oficial · vertical" claro>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Revela className="w-full"><img src={`${LOGO}vertical_preto.svg`} alt="Téra Bradesco, vertical" className="mx-auto w-[46%] max-w-[620px]" /></Revela>
      </Tela>
    </>
  ),
  "9": () => (
    <Tela rotulo="p. 9 · Versões" cheia>
      <div className="grid h-[calc(100vh-72px)] w-full grid-cols-2 grid-rows-2">
        {[["horizontal_branco", "bg-preto", "w-[70%]"], ["horizontal_preto", "bg-branco", "w-[70%]"], ["vertical_preto", "bg-branco", "w-[40%]"], ["vertical_branco", "bg-preto", "w-[40%]"]].map(([f, bg, w], k) => (
          <div key={f} className={`flex items-center justify-center ${bg}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <Revela atraso={k * 150} className="flex w-full justify-center"><img src={`${LOGO}${f}.svg`} alt={`Téra Bradesco, ${f.replace("_", ", ")}`} className={w} /></Revela>
          </div>
        ))}
      </div>
    </Tela>
  ),
  "11": () => (
    <>
      {[["chapas", "Chapas"], ["materia", "Matéria"], ["aparecimento", "Aparecimento"]].map(([id, nome]) => (
        <Tela key={id} rotulo={`p. 11 · A logo em movimento · ${nome}`} cheia>
          <VideoVisivel src={`${MO}${id}-vertical_16x9.mp4`} className="h-[calc(100vh-72px)] w-full object-contain" />
        </Tela>
      ))}
    </>
  ),
};
