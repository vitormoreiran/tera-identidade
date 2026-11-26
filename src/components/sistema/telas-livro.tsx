"use client";

/* As telas das páginas que já têm leitura própria (a Abertura e A logo):
   uma coisa por tela, o que está sendo entregue em destaque. Os textos são os
   aprovados (o fluxograma da Entrega 1, a matriz da Entrega 2, o manifesto).
   As frases quebram equilibradas (text-wrap: balance), sem palavra sozinha. */

import { Revela, Tela } from "./leitura";
import { VideoVisivel } from "./linha";

const LOGO = "/brand/oficial/tera-bradesco_logo_";
const MO = "/media/movimento-oficial/tera-bradesco_movimento_";

const frase = "font-univers font-light tracking-[-0.022em] [text-wrap:balance]";
const apoio = "font-univers text-[11px] uppercase tracking-[0.28em] text-branco/40 md:text-[12px]";

/* uma afirmação do conceito: a frase e, embaixo, de onde ela vem */
function Afirmacao({ num, rotulo, pagina, children, base }: { num: string; rotulo: string; pagina: string; children: React.ReactNode; base?: string }) {
  return (
    <Tela num={num} rotulo={rotulo} pagina={pagina}>
      <div className="mx-auto max-w-[1280px] text-center">
        <Revela><p className={`${frase} text-[34px] leading-[1.14] md:text-[62px]`}>{children}</p></Revela>
        {base && <Revela atraso={400}><p className={`${apoio} mt-12`}>{base}</p></Revela>}
      </div>
    </Tela>
  );
}
/* a quebra de linha do fluxograma, só em telas largas */
const Q = () => <br className="hidden md:block" />;
const Sub = ({ children }: { children: React.ReactNode }) => <span className="underline decoration-1 underline-offset-[0.16em]">{children}</span>;

export const TELAS: Record<string, () => React.ReactNode> = {
  /* a capa: a logo oficial feita de grãos, com a câmera de cinema (Pontos · areia) */
  "1": () => (
    <Tela cheia>
      <VideoVisivel src={`${MO}pontos-areia-vertical_16x9.mp4`} className="h-[calc(100vh-72px)] w-full object-cover" />
    </Tela>
  ),
  /* o sumário fica no PDF; na leitura, o índice é a navegação */
  "2": () => null,
  "3": () => (
    <>
      <Afirmacao num="01" rotulo="O nome" pagina="3" base="Terra · Teras · Tera">
        O nome já diz o que o lugar é:<Q />extraordinário, enorme, <span className="whitespace-nowrap">nascido do chão.</span>
      </Afirmacao>
      <Afirmacao num="02" rotulo="A obra" pagina="3" base="O subsolo escavado · as quatro faces de LED">
        A terra saiu.<Q />No lugar dela, <Sub>entrou luz</Sub>.
      </Afirmacao>
    </>
  ),
  "4": () => (
    <>
      <Afirmacao num="03" rotulo="A categoria" pagina="4" base="Espetáculo · multidimensional">
        A categoria já é sobre <Sub>mudar de estado</Sub>,<Q />e sobre o ato de olhar.
      </Afirmacao>
      <Tela num="04" rotulo="O conceito" pagina="4">
        <div className="text-center">
          <Revela><p className={`${frase} text-[48px] leading-[1.04] md:text-[104px]`}>Da matéria à luz.</p></Revela>
          <Revela atraso={500}><p className={`${frase} text-[48px] leading-[1.04] text-branco/40 md:text-[104px]`}>Da luz à matéria.</p></Revela>
        </div>
      </Tela>
    </>
  ),
  "5": () => (
    <Tela num="05" rotulo="A fusão" pagina="5">
      <div className="mx-auto max-w-[1040px] text-center">
        <Revela><p className={`${frase} text-[40px] leading-[1.08] md:text-[84px]`}>Matéria é a moldura.<br />Luz é o que a preenche.</p></Revela>
        <Revela atraso={450}><p className="mx-auto mt-12 max-w-[600px] font-univers text-[17px] font-light leading-relaxed text-branco/55 [text-wrap:balance] md:text-[20px]">A sala é uma matriz de quadrados vista de um ponto só. A marca é essa matriz vista de frente.</p></Revela>
      </div>
    </Tela>
  ),
  "6": () => (
    <Tela rotulo="Manifesto" pagina="6" claro>
      <div className="w-full max-w-[1180px]">
        <Revela><p className={`${frase} max-w-[1000px] text-[40px] leading-[1.05] md:text-[86px]`}>Uma identidade para espetáculos que ainda não existem.</p></Revela>
        <Revela atraso={400}>
          <div className="mt-16 grid max-w-[1000px] gap-10 font-univers text-[18px] font-light leading-[1.6] text-preto/72 md:grid-cols-2 md:text-[21px]">
            <p>Téra nasce para receber artistas, linguagens e obras de diferentes naturezas. Por isso, sua identidade não define uma estética fechada: estabelece um sistema reconhecível, capaz de se transformar a cada espetáculo.</p>
            <p>Esse sistema junta as duas palavras do conceito. A matéria vem da arquitetura: as grades da sala, os painéis de LED, a terra que ficou nos pilares. A luz vem do que acontece dentro dela: a obra que muda a cada espetáculo.</p>
          </div>
        </Revela>
      </div>
    </Tela>
  ),

  /* A logo */
  "7": () => (
    <>
      <Tela rotulo="A logo oficial · horizontal" pagina="7">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Revela className="w-full"><img src={`${LOGO}horizontal_branco.svg`} alt="Téra Bradesco, horizontal" className="mx-auto w-[74%] max-w-[1060px]" /></Revela>
      </Tela>
      <Tela rotulo="A logo oficial · vertical" pagina="7" claro>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Revela className="w-full"><img src={`${LOGO}vertical_preto.svg`} alt="Téra Bradesco, vertical" className="mx-auto w-[42%] max-w-[580px]" /></Revela>
      </Tela>
    </>
  ),
  "9": () => (
    <Tela rotulo="Versões" pagina="9" cheia>
      <div className="grid h-[calc(100vh-72px)] w-full grid-cols-2 grid-rows-2">
        {[["horizontal_branco", "bg-preto", "w-[64%]"], ["horizontal_preto", "bg-branco", "w-[64%]"], ["vertical_preto", "bg-branco", "w-[36%]"], ["vertical_branco", "bg-preto", "w-[36%]"]].map(([f, bg, w], k) => (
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
      {[["pontos-areia", "Pontos · areia", "object-cover"], ["pontos-convergencia", "Pontos · convergência", "object-cover"],
        ["chapas", "Chapas", "object-contain"], ["materia", "Matéria", "object-contain"], ["aparecimento", "Aparecimento", "object-contain"]].map(([id, nome, ajuste]) => (
        <Tela key={id} rotulo={`A logo em movimento · ${nome}`} pagina="11" cheia>
          <VideoVisivel src={`${MO}${id}-vertical_16x9.mp4`} className={`h-[calc(100vh-72px)] w-full ${ajuste}`} />
        </Tela>
      ))}
    </>
  ),
};
