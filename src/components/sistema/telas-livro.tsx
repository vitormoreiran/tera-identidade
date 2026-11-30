"use client";

/* As telas das páginas que têm leitura própria: uma coisa por tela, o que
   está sendo entregue em destaque. Os textos são os aprovados (o fluxograma
   da Entrega 1, a matriz da Entrega 2, o manifesto); as cores, a fonte e os
   vídeos são os apresentados. Nada aqui traz uma logo anterior à oficial.
   As frases quebram equilibradas (text-wrap: balance), sem palavra sozinha. */

import { Revela, Tela } from "./leitura";
import { VideoVisivel } from "./linha";
import { MotionDaLogo } from "./motion-da-logo";
import { TELAS_LOGO, TelaModulo } from "./telas-logo";
import { TELAS_GRID } from "./telas-grid";
import { FiguraDiagonal, FiguraPerspectiva, FiguraTela } from "./telas-matriz";
import { TELAS_TIPO } from "./telas-tipo";
import { TELAS_APLICACAO, TelaCircunstancias, TelaContraste, TelaDistancias, TelaZonaSegura } from "./telas-aplicacao";
import { TelaArquivosLogo, TelaCodigos, TelaImagemFicha, TelaMovimentoFicha } from "./telas-diretrizes";
import { POSSIBILIDADE_PALETTE, POSSIBILIDADE_GRADIENT, LUZ_GRADIENT } from "@/components/deck/blocos";

const LOGO = "/brand/oficial/tera-bradesco_logo_";
const MO = "/media/movimento-oficial/tera-bradesco_movimento_";

const frase = "font-univers font-light tracking-[-0.022em] [text-wrap:balance]";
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

/* os formatos, no grid das peças (p. 21): o lado menor tem 54u; por dentro da margem
   de 3u, campos de 6u, a altura do Téra (o quadrado da matriz). No lado menor cabem
   sempre 8; os campos contam da margem de baixo, onde a peça é montada, e o que sobra
   fica em cima, com a imagem. Na largura, a sobra se divide nos dois lados. É a mesma
   conta do laboratório (comum/grid.js, campos). */
const FORMATOS: [string, number, number][] = [["Story · 9:16", 1080, 1920], ["Feed · 4:5", 1080, 1350], ["Quadrado · 1:1", 1080, 1080],
  ["Cartaz · A", 1000, 1414], ["Telão · 16:9", 1920, 1080], ["Tela 1 · 32:17", 1920, 1020]];
function camposDe(W: number, H: number) {
  const u = Math.min(W, H) / 54, m = 3 * u, c = 6 * u, iw = W - 2 * m, ih = H - 2 * m;
  const nx = iw / c, ny = ih / c, dx = (iw - Math.floor(nx + 1e-6) * c) / 2;
  const xs: number[] = [], ys: number[] = [];
  for (let x = m + dx + (dx > 1 ? 0 : c); x < W - m - 1; x += c) xs.push(x);
  for (let y = H - m - c; y > m + 1; y -= c) ys.push(y);
  const casa = (v: number) => (Math.abs(v - Math.round(v)) < 0.02 ? String(Math.round(v)) : v.toFixed(1).replace(".", ","));
  return { m, xs, ys, rotulo: `${casa(nx)} × ${casa(ny)}` };
}
function Grade({ W, H }: { W: number; H: number }) {
  const { m, xs, ys } = camposDe(W, H);
  const fio = { stroke: "currentColor", strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ height: `calc(${(H / 120).toFixed(2)} * min(2.3vh, 1.35vw))` }} className="block w-auto overflow-visible">
      <rect x={0} y={0} width={W} height={H} fill="none" strokeOpacity={0.3} strokeDasharray="3 4" {...fio} />
      {xs.map(x => <line key={`c${x}`} x1={x} y1={m} x2={x} y2={H - m} strokeOpacity={0.22} {...fio} />)}
      {ys.map(y => <line key={`l${y}`} x1={m} y1={y} x2={W - m} y2={y} strokeOpacity={0.22} {...fio} />)}
      <rect x={m} y={m} width={W - 2 * m} height={H - 2 * m} fill="none" strokeOpacity={0.75} {...fio} />
    </svg>
  );
}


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
  "4": () => (
    <>
      <Afirmacao num="03" rotulo="A categoria" pagina="4" base="Espetáculo · multidimensional">
        Espetáculo é o ato de olhar.<Q />Multidimensional é poder <Sub>mudar de estado</Sub>.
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
            <p>Esse sistema junta as duas palavras do conceito. A matéria vem da arquitetura: as grades da sala, os painéis de LED, a terra que ficou nos pilares. Ela dá a forma. A luz vem da obra que muda a cada espetáculo, e dá a cor.</p>
          </div>
        </Revela>
      </div>
    </Tela>
  ),

  /* A logo */
  "7": () => (
    <>
      <Tela num="01" rotulo="A logo oficial · horizontal" pagina="7">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Revela className="w-full"><img loading="lazy" src={`${LOGO}horizontal_branco.svg`} alt="Téra Bradesco, horizontal" className="mx-auto w-[74%] max-w-[1060px]" /></Revela>
      </Tela>
      <Tela num="02" rotulo="A logo oficial · vertical" pagina="7" claro>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Revela className="w-full"><img loading="lazy" src={`${LOGO}vertical_preto.svg`} alt="Téra Bradesco, vertical" className="mx-auto w-[42%] max-w-[580px]" /></Revela>
      </Tela>
      <TelaArquivosLogo />
    </>
  ),
  "11": () => (
    <>
      <Tela nome="A logo em movimento · o motion da logo" pagina="11" cheia>
        <MotionDaLogo className="h-[calc(100vh-72px)] w-full" />
      </Tela>
      {[["pontos-crescimento", "Pontos · crescimento", "object-cover"], ["pontos-areia", "Pontos · areia", "object-cover"], ["pontos-convergencia", "Pontos · convergência", "object-cover"],
        ["chapas", "Chapas", "object-contain"], ["materia", "Matéria", "object-contain"], ["aparecimento", "Aparecimento", "object-contain"]].map(([id, nome, ajuste]) => (
        <Tela key={id} rotulo={`A logo em movimento · ${nome}`} pagina="11" cheia>
          <VideoVisivel src={`${MO}${id}-vertical_16x9.mp4`} className={`h-[calc(100vh-72px)] w-full ${ajuste}`} />
        </Tela>
      ))}
      <TelaMovimentoFicha />
    </>
  ),
  /* Paleta: as cores apresentadas na Entrega 1 */
  "18": () => (
    <>
      <Tela nome="Matéria" cheia>
        <Rotulo escuro>Matéria</Rotulo>
        <div className="grid h-[calc(100vh-72px)] w-full grid-cols-2 grid-rows-3 md:grid-cols-6 md:grid-rows-1">
          {POSSIBILIDADE_PALETTE.map((c, k) => <Cor key={c.name} k={k} nome={c.name} hex={c.hex} papel={c.role} fundo={c.hex} escuro={c.text === "text-preto"} />)}
        </div>
      </Tela>
      <Tela nome="Matéria em variação" cheia>
        <div className="flex h-[calc(100vh-72px)] w-full flex-col justify-end p-6 md:p-12" style={{ background: POSSIBILIDADE_GRADIENT }}>
          <Revela>
            <p className={`${frase} text-[40px] leading-none text-branco md:text-[84px]`}>Matéria em variação</p>
            <p className="mt-5 font-univers text-[12px] uppercase tracking-[0.14em] text-branco/70">Cimento · Terra · Corten · Ocre</p>
          </Revela>
        </div>
      </Tela>
      <Tela nome="Luz" cheia>
        <Rotulo escuro>Luz</Rotulo>
        <div className="grid h-[calc(100vh-72px)] w-full grid-cols-[1fr_1fr_3fr]">
          <Cor k={0} nome="Branco" papel="Base" hex="#F5F4F0" fundo="#F5F4F0" escuro />
          <Cor k={1} nome="Preto" papel="Base" hex="#11110F" fundo="#11110F" escuro={false} />
          <Cor k={2} nome="Luz" papel="Gradiente" fundo={LUZ_GRADIENT} escuro={false} />
        </div>
      </Tela>
    </>
  ),

  "19": () => <TelaCodigos />,

  /* Grid e composição: a matriz, nas frases da defesa (Entrega 2) */
  "20": () => (
    <>
      <Afirmacao num="01" rotulo="Onde ela está" pagina="20" base="A tela de fundo · 32 × 17 quadrados de 48 cm">
        Toda superfície da sala<Q />é uma grade de quadrados.
      </Afirmacao>
      <FiguraTela num="02" />
      <Afirmacao num="03" rotulo="Como ela é vista" pagina="20" base="As quatro arestas encontram o ponto dentro da tela">
        A sala inteira converge<Q />para <Sub>um ponto</Sub>.
      </Afirmacao>
      <FiguraPerspectiva num="04" />
      <Afirmacao num="05" rotulo="O que a diagonal faz" pagina="20" base="Cada cruzamento com a diagonal é uma profundidade">
        Numa grade 1:1, o 45°<Q />é o que dá profundidade.
      </Afirmacao>
      <FiguraDiagonal num="06" />
      <Tela num="07" rotulo="Aplicação" pagina="20">
        <div className="flex w-full flex-col items-center">
          <Revela><p className={`${frase} text-center text-[34px] leading-[1.1] md:text-[56px]`}>O formato muda. A matriz não.</p></Revela>
          <Revela atraso={150}><p className="mx-auto mt-6 max-w-[720px] text-center font-univers text-[15px] font-light leading-relaxed text-branco/55 [text-wrap:balance] md:text-[17px]">O quadrado da matriz é o campo de 6u, a altura do Téra. Por dentro da margem de 3u, o lado menor tem sempre 8 campos; o que sobra fica em cima, com a imagem.</p></Revela>
          <div className="mt-16 flex flex-wrap items-end justify-center gap-8 md:gap-14">
            {FORMATOS.map(([nome, W, H], k) => (
              <Revela key={nome} atraso={300 + k * 120}>
                <Grade W={W} H={H} />
                <p className="mt-4 font-univers text-[12px] uppercase tracking-[0.14em] text-branco/65">{nome} · {camposDe(W, H).rotulo}</p>
              </Revela>
            ))}
          </div>
        </div>
      </Tela>
      <Afirmacao num="08" rotulo="O fecho" pagina="20">
        O quadrado dá a regra.<Q />A diagonal dá a exceção.
      </Afirmacao>
      <TelaModulo num="09" pagina="20" />
      <Afirmacao num="10" rotulo="Do módulo à peça" pagina="20" base="Num post de 1080 px, u vale 20 px e o Téra tem 120 px · num cartaz de 1000 mm, 18,5 mm">
        O lado menor de qualquer peça<Q />tem <Sub>54 módulos</Sub>.
      </Afirmacao>
    </>
  ),

  /* Grafismos e imagem: a sala, como foi apresentada (sem logo) */
  "24": () => (
    <>
    <Afirmacao rotulo="Direção de imagem" pagina="24">
      O sistema não escolhe a imagem:<Q />abre lugar para ela.
    </Afirmacao>
    <Tela rotulo="Direção de imagem · a sala" pagina="24">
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
  /* as regras de aplicação: as distâncias, a zona da interface, o contraste, as circunstâncias e, no fim da logo, onde estamos */
  "10": () => <>{TELAS_LOGO["10"]()}<TelaDistancias num="04" pagina="10" /><TelaZonaSegura num="05" pagina="10" /></>,
  "13": () => <>{TELAS_LOGO["13"]()}<TelaContraste num="02" pagina="13" /><TelaCircunstancias num="03" pagina="13" /></>,
};
