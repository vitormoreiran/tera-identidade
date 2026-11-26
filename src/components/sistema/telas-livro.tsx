"use client";

/* As telas das páginas que têm leitura própria: uma coisa por tela, o que
   está sendo entregue em destaque. Os textos são os aprovados (o fluxograma
   da Entrega 1, a matriz da Entrega 2, o manifesto); as cores, a fonte e os
   vídeos são os apresentados. Nada aqui traz uma logo anterior à oficial.
   As frases quebram equilibradas (text-wrap: balance), sem palavra sozinha. */

import { Revela, Tela } from "./leitura";
import { VideoVisivel } from "./linha";
import { MANUAL_URL, POSSIBILIDADE_PALETTE, POSSIBILIDADE_GRADIENT, LUZ_GRADIENT } from "@/components/deck/blocos";

const LOGO = "/brand/oficial/tera-bradesco_logo_";
const MO = "/media/movimento-oficial/tera-bradesco_movimento_";

const frase = "font-univers font-light tracking-[-0.022em] [text-wrap:balance]";
const apoio = "font-univers text-[11px] uppercase tracking-[0.28em] text-branco/40 md:text-[12px]";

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

/* a Tera-VF: a família e os eixos */
const TERA = { fontFamily: '"Tera VF"' } as const;
const eixo = (wght: number, accw = 100, abar = 0): React.CSSProperties => ({ ...TERA, fontVariationSettings: `"wght" ${wght}, "ACCW" ${accw}, "ABAR" ${abar}` });
const KIT = "https://use.typekit.net/zwi6dkh.css";   // Mundial e Indivisible, o kit do laboratório
const MUNDIAL = '"mundial", system-ui, sans-serif', INDIVISIBLE = '"indivisible", system-ui, sans-serif';
const EIXOS: [string, string, [React.CSSProperties, string][]][] = [
  ["Peso", "TÉRA", [100, 250, 400].map(w => [eixo(w), String(w)])],
  ["Acento", "ÉÁ", [50, 125, 200].map(a => [eixo(200, a), String(a)])],
];

/* uma coluna de cor: o campo inteiro, o nome e o código embaixo */
function Cor({ nome, hex, fundo, escuro, papel, k }: { nome: string; hex?: string; fundo: string; escuro: boolean; papel?: string; k: number }) {
  return (
    <div className={`relative flex h-full flex-col justify-end p-5 md:p-8 ${escuro ? "text-preto" : "text-branco"}`} style={{ background: fundo }}>
      <Revela atraso={k * 120}>
        <p className="font-univers text-[15px] font-light leading-tight md:text-[19px]">{nome}</p>
        <p className="mt-2 font-univers text-[10px] uppercase tracking-[0.22em] opacity-55 md:text-[11px]">{[papel, hex].filter(Boolean).join(" · ")}</p>
      </Revela>
    </div>
  );
}
const Rotulo = ({ children, escuro = false }: { children: React.ReactNode; escuro?: boolean }) => (
  <p className={`absolute left-6 top-7 z-10 font-univers text-[11px] uppercase tracking-[0.28em] md:left-12 md:top-10 ${escuro ? "text-preto/50" : "text-branco/50"}`}>{children}</p>
);

/* os formatos da matriz: a grade de cada um, com o mesmo quadrado */
const FORMATOS: [string, number, number][] = [["Feed", 8, 8], ["Story", 9, 16], ["Cartaz", 8, 12], ["Web", 8, 5]];
function Grade({ c, l }: { c: number; l: number }) {
  const fio = { stroke: "currentColor", strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const };
  return (
    <svg viewBox={`0 0 ${c} ${l}`} style={{ height: `calc(${l} * min(3vh, 1.8vw))` }} className="block w-auto overflow-visible">
      {Array.from({ length: c - 1 }, (_, i) => <line key={`c${i}`} x1={i + 1} y1={0} x2={i + 1} y2={l} strokeOpacity={0.22} {...fio} />)}
      {Array.from({ length: l - 1 }, (_, i) => <line key={`l${i}`} x1={0} y1={i + 1} x2={c} y2={i + 1} strokeOpacity={0.22} {...fio} />)}
      <rect x={0} y={0} width={c} height={l} fill="none" strokeOpacity={0.7} {...fio} />
    </svg>
  );
}

const Abrir = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="font-univers text-[12px] uppercase tracking-[0.24em] text-branco/55 transition-colors hover:text-branco">{children} ↗</a>
);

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
  /* Tipografia */
  "15": () => (
    <>
      <Tela num="01" rotulo="A Tera-VF" pagina="15">
        <div className="text-center">
          <p className="tera-respira text-[30vw] leading-[0.9] md:text-[24vw]" style={TERA}>TÉRA</p>
          <Revela atraso={300}><p className={`${apoio} mt-10`}>A fonte do Téra · peso e acento variáveis</p></Revela>
        </div>
      </Tela>
      <Tela num="02" rotulo="Os caracteres" pagina="15" claro>
        <div className="w-full max-w-[1280px] text-center">
          <Revela><p className="text-[15vw] leading-none tracking-[0.04em] md:text-[11vw]" style={eixo(250)}>AÁÀ EÉÈ R T</p></Revela>
          <Revela atraso={400}><p className="mt-12 font-univers text-[11px] uppercase tracking-[0.28em] text-preto/45 md:text-[12px]">O nome inteiro, com e sem acento</p></Revela>
        </div>
      </Tela>
      <Tela num="03" rotulo="Os eixos" pagina="15">
        <div className="grid w-full max-w-[1280px] gap-12 md:gap-16">
          {EIXOS.map(([nome, txt, vs], k) => (
            <Revela key={nome} atraso={k * 200}>
              <div className="grid grid-cols-[1fr_3fr] items-end gap-6 border-t border-white/12 pt-5">
                <p className={apoio}>{nome}</p>
                <div className="grid grid-cols-3 gap-6">
                  {vs.map(([st, v]) => (
                    <div key={v}>
                      <p className="text-[11vw] leading-none md:text-[6vw]" style={st}>{txt}</p>
                      <p className="mt-3 font-univers text-[11px] tracking-[0.2em] text-branco/35">{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Revela>
          ))}
        </div>
      </Tela>
      <div className="flex flex-wrap items-center justify-center gap-10 border-t border-white/8 bg-preto px-6 py-10">
        <Abrir href={MANUAL_URL}>O manual da Tera-VF</Abrir>
        <Abrir href="/manual/lab/index.html">Poster Lab</Abrir>
      </div>
    </>
  ),
  "16": () => (
    <>
      <link rel="stylesheet" href={KIT} />
      <Tela num="04" rotulo="Mundial · títulos e texto" pagina="16">
        <div className="w-full max-w-[1180px]">
          <Revela><p className="text-[22vw] leading-[0.9] md:text-[12vw]" style={{ fontFamily: MUNDIAL, fontWeight: 300 }}>Mundial</p></Revela>
          <Revela atraso={400}>
            <p className="mt-12 max-w-[820px] text-[26px] leading-[1.2] text-branco/80 [text-wrap:balance] md:text-[40px]" style={{ fontFamily: MUNDIAL, fontWeight: 300 }}>Uma identidade para espetáculos que ainda não existem.</p>
            <p className={`${apoio} mt-10`}>Leve e regular</p>
          </Revela>
        </div>
      </Tela>
      <Tela num="05" rotulo="Indivisible · informação" pagina="16" claro>
        <div className="w-full max-w-[1180px]">
          <Revela><p className="text-[19vw] leading-[0.9] md:text-[10.5vw]" style={{ fontFamily: INDIVISIBLE, fontWeight: 400 }}>Indivisible</p></Revela>
          <Revela atraso={400}>
            <p className="mt-12 text-[20px] uppercase tracking-[0.06em] text-preto/80 md:text-[30px]" style={{ fontFamily: INDIVISIBLE, fontWeight: 600 }}>Espetáculo · 27.06.2027 · 18:35 · 240 min</p>
            <p className="mt-10 font-univers text-[11px] uppercase tracking-[0.28em] text-preto/45 md:text-[12px]">Datas, horas, legendas · regular e semibold</p>
          </Revela>
        </div>
      </Tela>
    </>
  ),

  /* Paleta: as cores apresentadas na Entrega 1 */
  "18": () => (
    <>
      <Tela cheia>
        <Rotulo escuro>Matéria</Rotulo>
        <div className="grid h-[calc(100vh-72px)] w-full grid-cols-2 grid-rows-3 md:grid-cols-6 md:grid-rows-1">
          {POSSIBILIDADE_PALETTE.map((c, k) => <Cor key={c.name} k={k} nome={c.name} hex={c.hex} papel={c.role} fundo={c.hex} escuro={c.text === "text-preto"} />)}
        </div>
      </Tela>
      <Tela cheia>
        <div className="flex h-[calc(100vh-72px)] w-full flex-col justify-end p-6 md:p-12" style={{ background: POSSIBILIDADE_GRADIENT }}>
          <Revela>
            <p className={`${frase} text-[40px] leading-none text-branco md:text-[84px]`}>Matéria em variação</p>
            <p className="mt-5 font-univers text-[11px] uppercase tracking-[0.26em] text-branco/70">Cimento · Terra · Corten · Ocre</p>
          </Revela>
        </div>
      </Tela>
      <Tela cheia>
        <Rotulo escuro>Luz</Rotulo>
        <div className="grid h-[calc(100vh-72px)] w-full grid-cols-[1fr_1fr_3fr]">
          <Cor k={0} nome="Branco" papel="Base" hex="#F5F4F0" fundo="#F5F4F0" escuro />
          <Cor k={1} nome="Preto" papel="Base" hex="#11110F" fundo="#11110F" escuro={false} />
          <Cor k={2} nome="Luz" papel="Gradiente" fundo={LUZ_GRADIENT} escuro={false} />
        </div>
      </Tela>
      <Tela rotulo="A luz em movimento" pagina="18" cheia>
        <VideoVisivel src="/media/entrega2-capa-resonance.mp4" className="h-[calc(100vh-72px)] w-full object-cover" />
      </Tela>
    </>
  ),

  /* Grid e composição: a matriz, nas frases da defesa (Entrega 2) */
  "20": () => (
    <>
      <Afirmacao num="01" rotulo="Onde ela está" pagina="20" base="A tela de fundo · 32 × 17 quadrados de 48 cm">
        Toda superfície da sala<Q />é uma grade de quadrados.
      </Afirmacao>
      <Afirmacao num="02" rotulo="Como ela é vista" pagina="20" base="As quatro arestas encontram o ponto dentro da tela">
        A sala inteira converge<Q />para <Sub>um ponto</Sub>.
      </Afirmacao>
      <Afirmacao num="03" rotulo="O que a diagonal faz" pagina="20" base="Cada cruzamento com a diagonal é uma profundidade">
        Numa grade 1:1, o 45°<Q />é o que dá profundidade.
      </Afirmacao>
      <Tela num="04" rotulo="Aplicação" pagina="20">
        <div className="flex w-full flex-col items-center">
          <Revela><p className={`${frase} text-center text-[34px] leading-[1.1] md:text-[56px]`}>O formato muda. A matriz não.</p></Revela>
          <div className="mt-16 flex flex-wrap items-end justify-center gap-8 md:gap-14">
            {FORMATOS.map(([nome, c, l], k) => (
              <Revela key={nome} atraso={300 + k * 150}>
                <Grade c={c} l={l} />
                <p className="mt-4 font-univers text-[11px] uppercase tracking-[0.22em] text-branco/45">{nome} · {c} × {l}</p>
              </Revela>
            ))}
          </div>
        </div>
      </Tela>
      <Afirmacao num="05" rotulo="O fecho" pagina="20">
        O quadrado dá a regra.<Q />A diagonal dá a exceção.
      </Afirmacao>
    </>
  ),

  /* Grafismos e imagem: a sala, como foi apresentada (sem logo) */
  "24": () => (
    <Tela rotulo="Direção de imagem · a sala" pagina="24">
      <div className="flex w-full items-center justify-center gap-3 md:gap-5">
        {["sala-03", "sala-04"].map((v, k) => (
          <Revela key={v} atraso={k * 200}><VideoVisivel src={`/media/sala/${v}.mp4`} className="h-[46vh] w-auto object-cover md:h-[74vh]" /></Revela>
        ))}
      </div>
    </Tela>
  ),
};
