"use client";

/* As telas das páginas que têm leitura própria: uma coisa por tela, o que
   está sendo entregue em destaque. Os textos são os aprovados (o fluxograma
   da Entrega 1, a matriz da Entrega 2, o manifesto); as cores, a fonte e os
   vídeos são os apresentados. Nada aqui traz uma logo anterior à oficial.
   As frases quebram equilibradas (text-wrap: balance), sem palavra sozinha. */

import { Revela, Tela } from "./leitura";
import { VideoVisivel } from "./linha";
import { TELAS_LOGO } from "./telas-logo";
import { TELAS_GRID } from "./telas-grid";
import { FiguraDiagonal, FiguraPerspectiva, FiguraTela } from "./telas-matriz";
import { TELAS_TIPO } from "./telas-tipo";
import { TELAS_APLICACAO, TelaAvatarContraste } from "./telas-aplicacao";
import { TelaArquivosCreditos, TelaArquivosLogo, TelaCodigos, TelaImagemFicha } from "./telas-diretrizes";
import { POSSIBILIDADE_PALETTE } from "@/components/deck/blocos";
import { ACONTECIMENTOS_FAIXA } from "@/lib/sistema/livro-dados";

const LOGO = "/brand/oficial/tera-bradesco_logo_";
const MO = "/media/movimento-oficial/tera-bradesco_movimento_";

const frase = "tera-voz font-univers font-light tracking-[-0.022em] [text-wrap:balance]";
const apoio = "font-univers text-[12px] uppercase tracking-[0.14em] text-branco/65 md:text-[13px]";

/* uma afirmação do conceito: a frase e, embaixo, de onde ela vem */
function Afirmacao({ num, rotulo, pagina, children, base }: { num?: string; rotulo: string; pagina: string; children: React.ReactNode; base?: string }) {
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


/* uma coluna de cor: o campo inteiro, o nome e o código embaixo */
function Cor({ nome, hex, fundo, escuro, papel, k }: { nome: string; hex?: string; fundo: string; escuro: boolean; papel?: string; k: number }) {
  return (
    <div className={`relative flex h-full flex-col justify-end p-5 md:p-8 ${escuro ? "text-preto" : "text-branco"}`} style={{ background: fundo }}>
      <Revela atraso={k * 120}>
        <p className="font-univers text-[15px] font-light leading-tight md:text-[19px]">{nome}</p>
        <p className="mt-2 font-univers text-[11px] uppercase tracking-[0.14em] opacity-55 md:text-[11px]">{[papel, hex].filter(Boolean).join(" · ")}</p>
      </Revela>
    </div>
  );
}
const Rotulo = ({ children, escuro = false }: { children: React.ReactNode; escuro?: boolean }) => (
  <p className={`absolute left-6 top-7 z-10 font-univers text-[12px] uppercase tracking-[0.14em] md:left-12 md:top-10 ${escuro ? "text-preto/65" : "text-branco/65"}`}>{children}</p>
);

const BASE: Record<string, () => React.ReactNode> = {
  /* a capa: a logo oficial feita de grãos, de frente (Pontos · crescimento): cada
     letra nasce do meio do traço até o contorno, com a câmera se aproximando.
     Em screen, o preto do vídeo some e fica só a luz; por isso cabe inteiro
     (contain) em qualquer tela, sem faixa. */
  "1": () => (
    <Tela nome="A capa · Pontos, crescimento" cheia>
      <VideoVisivel src={`${MO}pontos-crescimento-vertical_16x9.mp4`} className="h-[calc(100vh-72px)] w-full object-contain mix-blend-screen" />
    </Tela>
  ),
  /* o sumário fica no PDF; na leitura, o índice é a navegação */
  "2": () => null,
  "3": () => (
    <>
      <Afirmacao num="01" rotulo="O nome" pagina="3" base="Terra · Teras · Tera">
        Terra, prodígio, escala.<Q />O nome já diz o que o lugar é.
      </Afirmacao>
      <Afirmacao num="02" rotulo="A obra" pagina="3" base="O subsolo escavado · as quatro faces de LED">
        A terra saiu.<Q />No lugar dela, <Sub>entrou luz</Sub>.
      </Afirmacao>
    </>
  ),
  "3b": () => (
    <>
      <Afirmacao num="03" rotulo="A categoria" pagina="3" base="Espetáculo · multidimensional">
        Espetáculo é o ato de olhar.<Q />Multidimensional é poder <Sub>mudar de estado</Sub>.
      </Afirmacao>
      <Tela num="04" rotulo="O conceito" pagina="3">
        <div className="text-center">
          <Revela><p className={`${frase} text-[48px] leading-[1.04] md:text-[104px]`}>Da matéria à luz.</p></Revela>
          <Revela atraso={500}><p className={`${frase} text-[48px] leading-[1.04] text-branco/40 md:text-[104px]`}>Da luz à matéria.</p></Revela>
        </div>
      </Tela>
    </>
  ),
  "3c": () => (
    <Tela num="05" rotulo="A fusão" pagina="3">
      <div className="mx-auto max-w-[1040px] text-center">
        <Revela><p className={`${frase} text-[40px] leading-[1.08] md:text-[84px]`}>Matéria é a moldura.<br />Luz é o que a preenche.</p></Revela>
        <Revela atraso={450}><p className="mx-auto mt-12 max-w-[600px] font-univers text-[17px] font-light leading-relaxed text-branco/55 [text-wrap:balance] md:text-[20px]">A sala é uma matriz de quadrados vista de um ponto só. A marca é essa matriz vista de frente.</p></Revela>
      </div>
    </Tela>
  ),
  "4": () => (
    <Tela rotulo="Manifesto" pagina="4" claro>
      <div className="w-full max-w-[1180px]">
        <Revela><p className={`${frase} max-w-[1000px] text-[40px] leading-[1.05] md:text-[86px]`}>Uma identidade para espetáculos que ainda não existem.</p></Revela>
        <Revela atraso={400}>
          <div className="mt-16 grid max-w-[1000px] gap-10 font-univers text-[18px] font-light leading-[1.6] text-preto/72 md:grid-cols-2 md:text-[21px]">
            <p>Téra nasce para receber artistas, linguagens e obras de diferentes naturezas. Por isso, sua identidade não define uma estética fechada: estabelece um sistema reconhecível, capaz de se transformar a cada espetáculo.</p>
            <p>Esse sistema junta as duas palavras do conceito. A matéria vem da arquitetura: as grades da sala, os painéis de LED, a terra que ficou nos pilares. Ela dá a forma. A luz vem da obra que muda a cada espetáculo, e dá a cor.</p>
          </div>
        </Revela>
      </div>
    </Tela>
  ),

  /* A logo */
  "5": () => (
    <>
      <Tela num="01" rotulo="A logo oficial · horizontal" pagina="5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Revela className="w-full"><img loading="lazy" src={`${LOGO}horizontal_branco.svg`} alt="Téra Bradesco, horizontal" className="mx-auto w-[74%] max-w-[1060px]" /></Revela>
      </Tela>
      <Tela num="02" rotulo="A logo oficial · vertical" pagina="5" claro>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Revela className="w-full"><img loading="lazy" src={`${LOGO}vertical_preto.svg`} alt="Téra Bradesco, vertical" className="mx-auto w-[42%] max-w-[580px]" /></Revela>
      </Tela>
      <TelaArquivosLogo />
    </>
  ),
  "9": () => (
    <>
      {[["barra-de-luz", "Barra de luz"], ["aparecimento-horizontal", "Aparecimento"], ["acento-abre", "Acento · Abre"]].map(([id, nome]) => (
        <Tela key={id} rotulo={`A logo em movimento · ${nome}`} pagina="9" cheia>
          <VideoVisivel src={`${MO}${id}_16x9.mp4`} className="h-[calc(100vh-72px)] w-full object-contain" />
        </Tela>
      ))}
    </>
  ),
  /* Paleta: a Matéria domina e tem os códigos; os acontecimentos são a linha do espectro da luz, sem código (04/12/2026) */
  "16": () => (
    <>
      <Tela nome="Matéria" cheia>
        <Rotulo escuro>Matéria</Rotulo>
        <div className="grid h-[calc(100vh-72px)] w-full grid-cols-2 grid-rows-3 md:grid-cols-6 md:grid-rows-1">
          {POSSIBILIDADE_PALETTE.map((c, k) => <Cor key={c.name} k={k} nome={c.name} hex={c.hex} papel={c.role} fundo={c.hex} escuro={c.text === "text-preto"} />)}
        </div>
      </Tela>
      <Tela nome="Acontecimentos" rotulo="Acontecimentos" pagina="16">
        <div className="w-full max-w-[1400px]">
          <Revela><div className="h-[4px] w-full" style={{ background: `linear-gradient(90deg, ${ACONTECIMENTOS_FAIXA.join(", ")})` }} /></Revela>
          <div className="mt-14 grid gap-10 font-univers text-[16px] font-light leading-relaxed text-branco/75 md:grid-cols-3 md:gap-16 md:text-[18px]">
            <Revela atraso={200}><p><b className="font-normal text-branco">Da matéria à luz.</b> A paleta segue o conceito: a matéria dá a forma, a luz dá a cor. Por isso ela tem duas partes, e uma domina a outra. A matéria é a moldura; a luz é o que acontece nela.</p></Revela>
            <Revela atraso={350}><p><b className="font-normal text-branco">Matéria</b> é a paleta da marca. As seis cores têm nome de material: cal, subsolo, cimento, terra, aço corten, ocre. Branco Cal e Preto Subsolo são a base; os outros quatro, os acentos. Ela domina: o fundo, a logo, os campos e o texto. Só ela tem código.</p></Revela>
            <Revela atraso={500}><p><b className="font-normal text-branco">Acontecimentos</b> são as cores que a luz faz quando encontra a matéria: azuis, verdes, rosas, a interferência, a irradiação. A linha mostra o espectro, não especifica cores: não há código. Aparecem na imagem, como detalhe; nunca predominam, nunca na logo nem no texto.</p></Revela>
          </div>
        </div>
      </Tela>
    </>
  ),

  "17": () => <TelaCodigos />,

  /* Grid e composição: a matriz, nas frases da defesa (Entrega 2) */
  "18": () => (
    <>
      <Afirmacao num="01" rotulo="Onde ela está" pagina="18" base="A tela de fundo · 32 × 17 quadrados de 48 cm">
        Toda superfície da sala<Q />é uma grade de quadrados.
      </Afirmacao>
      <FiguraTela num="02" />
      <Afirmacao num="03" rotulo="Como ela é vista" pagina="18" base="As quatro arestas encontram o ponto dentro da tela">
        A sala inteira converge<Q />para <Sub>um ponto</Sub>.
      </Afirmacao>
      <FiguraPerspectiva num="04" />
      <Afirmacao num="05" rotulo="O que a diagonal faz" pagina="18" base="Cada cruzamento com a diagonal é uma profundidade">
        Numa grade 1:1, o 45°<Q />é o que dá profundidade.
      </Afirmacao>
      <FiguraDiagonal num="06" />
      <Afirmacao num="07" rotulo="O fecho" pagina="18">
        O quadrado dá a regra.<Q />A diagonal dá a exceção.
      </Afirmacao>
    </>
  ),

  /* Grafismos e imagem: a sala, como foi apresentada (sem logo) */
  "25": () => (
    <>
    <Afirmacao rotulo="Direção de imagem" pagina="25">
      O sistema não escolhe a imagem:<Q />abre lugar para ela.
    </Afirmacao>
    <Tela rotulo="Direção de imagem · a sala" pagina="25">
      <div className="flex w-full items-center justify-center gap-3 md:gap-5">
        {["sala-03", "sala-04"].map((v, k) => (
          <Revela key={v} atraso={k * 200}><VideoVisivel src={`/media/sala/${v}.mp4`} className="h-[46vh] w-auto object-cover md:h-[74vh]" /></Revela>
        ))}
      </div>
    </Tela>
    <TelaImagemFicha />
    </>
  ),
};

/* as telas de todas as páginas: as daqui, as da logo medida, as do grid e as da aplicação */
export const TELAS: Record<string, () => React.ReactNode> = {
  ...BASE, ...TELAS_LOGO, ...TELAS_TIPO, ...TELAS_GRID, ...TELAS_APLICACAO,
  /* o conceito: o nome e a obra, a categoria e o conceito, a fusão, numa página só */
  "3": () => <>{BASE["3"]()}{BASE["3b"]()}{BASE["3c"]()}</>,
  /* os usos corretos, o avatar e o contraste; e o fechamento */
  "11": () => <>{TELAS_LOGO["11"]()}<TelaAvatarContraste num="02" pagina="11" /></>,
  "31": () => <TelaArquivosCreditos />,
};
