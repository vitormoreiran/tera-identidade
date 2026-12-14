"use client";

/* A tipografia: três letras, cada uma com um papel, e a hierarquia das
   mensagens medida no módulo (u = H/6, o traço do Téra). As regras são as do
   grid das peças (laboratório, comum/tipo.js):

     Tera-VF       o nome. A letra da logo e do movimento; não compõe texto
     Gantari       a voz: o que a peça diz (o título, o nome, a sala).
                   Caixa baixa, com a inicial maiúscula; de 2u a 9u, medidos
                   na altura da maiúscula; Medium até 3u, Regular acima;
                   entrelinha de 1½
     Wix Madefor Text   a informação: o serviço, as datas, os rótulos, os créditos.
                   Texto Regular de 1u, entrelinha 1½u (2u no texto longo);
                   rótulo Medium, ¾u, inicial maiúscula, sem dois-pontos

   Os exemplos usam um u que acompanha a janela; as proporções entre os
   papéis são as das peças. */

import { Revela, Tela } from "./leitura";
import { VideoVisivel } from "./linha";
import { Regras, type Regra } from "./regras";

const KIT = "/fonts/tera-fontes.css";   // Gantari e Wix Madefor Text, livres (OFL), servidas pelo próprio site
const VOZ = '"Gantari", "Wix Madefor Text", system-ui, sans-serif', INFO = '"Wix Madefor Text", system-ui, sans-serif';
const CAIXA = { voz: 0.672, info: 0.719 };   // a altura de caixa-alta, em fração do corpo
const LOGO = "/brand/oficial/tera-bradesco_logo_";
const U = "clamp(9px, 1.05vw, 15px)";                    // o u dos exemplos
const U_HIERARQUIA = "clamp(7px, 0.72vw, 11px)";          // menor: as seis mensagens cabem numa tela

/* um papel num tamanho, pela caixa-alta em u */
const titulo = (c: number, peso = 500): React.CSSProperties => ({ fontFamily: VOZ, fontWeight: peso, fontSize: `calc(${c} * var(--u) / ${CAIXA.voz})`, lineHeight: 1.5 * CAIXA.voz });
const texto = (c: number, peso = 400): React.CSSProperties => ({ fontFamily: INFO, fontWeight: peso, fontSize: `calc(${c} * var(--u) / ${CAIXA.info})`, lineHeight: 1.5 * CAIXA.info });
const rotulo = (c = 0.75): React.CSSProperties => ({ fontFamily: INFO, fontWeight: 500, fontSize: `calc(${c} * var(--u) / ${CAIXA.info})` });

const apoio = "font-univers text-[12px] uppercase tracking-[0.14em]";
const Kit = () => <link rel="stylesheet" href={KIT} />;

/* os três papéis, lado a lado */
const PAPEIS: { nome: string; papel: string; uso: string; amostra: React.ReactNode }[] = [
  { nome: "Tera-VF", papel: "O nome", uso: "A fonte exclusiva da marca. Só escreve TÉRA, na logo e nas animações da logo; nunca títulos ou textos.",
    amostra: <span style={{ fontFamily: '"Tera VF"', fontVariationSettings: '"wght" 300', fontSize: "clamp(34px, 3.6vw, 56px)" }}>TÉRA</span> },
  { nome: "Téra Voz", papel: "A voz", uso: "É a Gantari. Para o que a peça anuncia: o título, o nome do artista, do espetáculo, da sala. Sempre em caixa de frase: só a primeira letra maiúscula, fora os nomes próprios e as siglas.",
    amostra: <span style={{ fontFamily: VOZ, fontWeight: 500, fontSize: "clamp(22px, 2.3vw, 34px)" }}>Perspectivas.</span> },
  { nome: "Téra Texto", papel: "A informação", uso: "É a Wix Madefor Text. Para o que o público precisa saber para ir: datas, horários, endereço, rótulos, créditos e textos longos.",
    amostra: <span style={{ fontFamily: INFO, fontWeight: 400, fontSize: "clamp(18px, 1.8vw, 26px)" }}>Seg, 14h às 20h</span> },
];

/* a hierarquia das mensagens (11/12, refeita): o que a peça diz, do mais importante ao menos, com o tamanho, o lugar
   e como cada parte entra no movimento. As medidas são as do motor do grid (scripts/grid-novo): a informação em ¾u,
   o serviço com rótulo de ¾u e texto de 1u, a frase de 2u a 9u (Medium até 3u, Regular acima), as marcas com 2u */
const NIVEIS: { n: string; nome: string; medida: string; regra: string; movimento: string; amostra: React.ReactNode }[] = [
  { n: "1", nome: "A frase", medida: "Téra Voz · 2u a 9u", regra: "Quanto mais a peça depende dela, maior. Medium até 3u, Regular acima.",
    movimento: "Entra palavra por palavra; sai por último.",
    amostra: <p style={titulo(3, 400)}>Perspectivas.</p> },
  { n: "2", nome: "A informação", medida: "Téra Texto · ¾u", regra: "Data, hora e duração, no alto ou meio campo acima da frase: 20.12.2026 · 20h · 120min.",
    movimento: "Aparece campo por campo, da esquerda para a direita.",
    amostra: <p style={texto(0.75)}>20.12.2026 · 20h · 120min</p> },
  { n: "3", nome: "O serviço", medida: "rótulo ¾u · texto 1u", regra: "Onde e quando, em colunas, no pé. O rótulo em Medium; o texto embaixo, em Regular.",
    movimento: "Campo por campo, na ordem da leitura.",
    amostra: (
      <div className="flex gap-[calc(3*var(--u))]">
        {[["Local", "Casa Bradesco", "Rua Itapeva, 538"], ["Funcionamento", "Seg, 14h às 20h", "Ter a dom, 9h às 20h"]].map(([r, a, b]) => (
          <div key={r}><p style={rotulo()}>{r}</p><p style={texto(1)}>{a}<br />{b}</p></div>
        ))}
      </div>
    ) },
  { n: "4", nome: "A logo", medida: "2½ × ½ · 5 × 1 · 10 × 2 campos", regra: "Pequena no cabeçalho, média com informação, grande quando é a própria peça.",
    movimento: "Só pelas animações da p. 10, nunca com o texto.",
    // eslint-disable-next-line @next/next/no-img-element
    amostra: <img loading="lazy" src={`${LOGO}horizontal_preto.svg`} alt="Téra Bradesco" style={{ height: "calc(6 * var(--u) * 386 / 283.08)" }} className="w-auto" /> },
  { n: "5", nome: "A régua de marcas", medida: "no pé · 2u", regra: "Realização e patrocínio em fila, da esquerda para a direita, todas com ⅓ de campo de altura. O tracejado marca o lugar de cada uma.",
    movimento: "As marcas não se movem.",
    amostra: (
      <div className="flex items-center gap-[calc(1*var(--u))]">
        <span style={rotulo()}>Realização</span>
        {[0, 1].map(i => <span key={i} className="inline-block border border-dashed" style={{ borderColor: "rgba(10,10,10,.5)", height: "calc(2 * var(--u))", width: "calc(4 * var(--u))" }} />)}
        <span className="ml-[calc(1*var(--u))]" style={rotulo()}>Patrocínio</span>
        {[0, 1, 2].map(i => <span key={i} className="inline-block border border-dashed" style={{ borderColor: "rgba(10,10,10,.5)", height: "calc(2 * var(--u))", width: "calc(4 * var(--u))" }} />)}
      </div>
    ) },
];


export const TELAS_TIPO: Record<string, () => React.ReactNode> = {
  /* 15 · as três letras e a Tera-VF */
  "14": () => (
    <>
      <Kit />
      <Tela num="01" rotulo="Três fontes, três papéis" pagina="14">
        <div className="grid w-full max-w-[1280px] gap-16 md:grid-cols-3">
          {PAPEIS.map((p, k) => (
            <Revela key={p.nome} atraso={k * 180}>
              <div className="flex h-full flex-col border-t border-white/15 pt-6">
                <p className={`${apoio} text-branco/65`}>{p.papel}</p>
                <p className="mt-3 font-univers text-[26px] font-light md:text-[30px]">{p.nome}</p>
                <div className="flex min-h-[120px] items-center overflow-hidden py-8 text-branco">{p.amostra}</div>
                <p className="font-univers text-[15px] font-light leading-relaxed text-branco/60 [text-wrap:pretty]">{p.uso}</p>
              </div>
            </Revela>
          ))}
        </div>
      </Tela>
    </>
  ),

  /* 16 · a Gantari e a Wix Madefor Text: o papel de cada uma */
  "15": () => (
    <>
      <Kit />
      <Tela num="02" rotulo="Téra Voz · a voz" pagina="15" claro>
        <div className="w-full max-w-[1240px]" style={{ ["--u" as string]: U }}>
          <Revela>
            <p style={{ ...titulo(3.4, 400), lineHeight: 1.1 }}>Perspectivas.</p>
            <p className="mt-[calc(1*var(--u))]" style={titulo(2)}>Não existe um único ponto de vista.</p>
            <p className="mt-10 text-preto/55" style={{ fontFamily: VOZ, fontWeight: 500, fontSize: "clamp(15px, 1.4vw, 20px)" }}>Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm<br />Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz<br />àáâãéêíóôõúç 0123456789</p>
          </Revela>
          <Regras claro className="mt-16" itens={VOZ_REGRAS} />
        </div>
      </Tela>
      <Tela num="03" rotulo="Téra Texto · a informação" pagina="15" claro>
        <div className="w-full max-w-[1240px]" style={{ ["--u" as string]: "clamp(14px, 1.6vw, 22px)" }}>
          <Revela>
            <div className="flex flex-wrap gap-x-[calc(3*var(--u))] gap-y-6">
              {[["Local", "Casa Bradesco", "Rua Itapeva, 538"], ["Funcionamento", "Seg, 14h às 20h", "Ter a dom, 9h às 20h"], ["Entrada gratuita", "Programação em", "@terasaopaulo"]].map(([r, a, b]) => (
                <div key={r}><p style={rotulo()}>{r}</p><p style={texto(1)}>{a}<br />{b}</p></div>
              ))}
            </div>
            <p className="mt-10 text-preto/55" style={{ fontFamily: INFO, fontWeight: 400, fontSize: "clamp(15px, 1.4vw, 20px)" }}>Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm<br />0123456789 · 20.12.2026 · 20h</p>
          </Revela>
          <Regras claro className="mt-16" itens={TEXTO_REGRAS} />
        </div>
      </Tela>
    </>
  ),

  /* 17 · composição e hierarquia */
  "16": () => (
    <>
      <Kit />
      <Tela num="04" rotulo="A hierarquia das mensagens" pagina="16" claro>
        <div className="w-full max-w-[1240px] border-b border-[rgba(10,10,10,0.12)]" style={{ ["--u" as string]: U_HIERARQUIA }}>
          <p className="mb-10 max-w-[760px] font-univers text-[17px] font-light leading-snug text-preto [text-wrap:balance] md:text-[20px]">O que a peça diz, do mais importante ao menos importante: a frase, a informação e o serviço. A logo assina, e a régua fecha.</p>
          <div className="hidden pb-3 font-univers text-[12px] uppercase tracking-[0.14em] text-preto/45 md:grid md:grid-cols-[minmax(0,1.1fr)_150px_200px_minmax(0,1fr)] md:gap-x-10">
            <span>Na peça</span><span>Elemento</span><span>Medida</span><span>Regra</span>
          </div>
          {NIVEIS.map((v, k) => (
            <Revela key={v.n} atraso={k * 90}>
              <div className="grid items-center gap-x-10 gap-y-2 border-t border-[rgba(10,10,10,0.12)] py-[18px] md:min-h-[146px] md:grid-cols-[minmax(0,1.1fr)_150px_200px_minmax(0,1fr)]">
                <div className="min-w-0 overflow-hidden text-preto">{v.amostra}</div>
                <p className="self-start font-univers text-[16px] font-normal leading-[26px] text-preto">{v.nome}</p>
                <p className="self-start font-univers text-[16px] font-normal leading-[26px] tabular-nums text-preto/85">{v.medida.replace(/ × /g, "\u00a0×\u00a0")}</p>
                <div className="self-start font-univers text-[16px] font-light leading-[26px] text-preto/70 [text-wrap:pretty]">
                  <p>{v.regra}</p>
                  <p className="mt-1"><span className="font-normal text-preto/85">No movimento:</span> {v.movimento}</p>
                </div>
              </div>
            </Revela>
          ))}
        </div>
      </Tela>
      {/* 11/12: o texto em movimento, no capítulo da tipografia. A regra é a das peças do grid (scripts/grid-novo/pagina.html,
          o último bloco): o título pela Palavra e a informação pelo Campo do acervo; os vídeos são duas peças do grid */}
      <Tela num="05" rotulo="O texto em movimento" pagina="16" claro>
        <div className="w-full max-w-[1240px]">
        <div className="grid w-full max-w-[1240px] items-center gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <Revela>
            <p className="font-univers text-[22px] font-light leading-snug text-preto [text-wrap:balance] md:text-[26px]">O texto entra na ordem da leitura e sai mais depressa do que entra. A logo fica parada.</p>
          </Revela>
          <Revela atraso={250}>
            <div className="grid grid-cols-2 gap-x-6 gap-y-16">
              {[["tipo", "Só o título"], ["programacao", "O título e a informação"]].map(([id, legenda]) => (
                <figure key={id} className="min-w-0">
                  <VideoVisivel src={`/sistema/site/grid/texto-${id}.mp4`} cartaz={`/sistema/site/grid/texto-${id}.jpg`} className="block aspect-[4/5] h-auto w-full object-cover outline outline-1 outline-[rgba(10,10,10,0.1)]" />
                  <figcaption className="mt-6 font-univers text-[16px] font-light text-preto/80">{legenda}</figcaption>
                </figure>
              ))}
            </div>
          </Revela>
          </div>
          <Regras claro className="mt-16" itens={MOVIMENTO_TEXTO} />
        </div>
      </Tela>
    </>
  ),
};

/* o texto em movimento: onde se usa, o que se move, por onde e quando (o tempo é o de TXP em scripts/grid-novo/pagina.html:
   começa em 0,45 s, uma linha a cada 0,1 s, sai aos 6,15 s, ciclo de 8 s) */
const MOVIMENTO_TEXTO: Regra[] = [
  { nome: "Onde", medida: ["feed · stories · telas"], texto: "Em toda peça de tela. O impresso é o quadro parado em que todo o texto já entrou." },
  { nome: "Ordem", medida: ["0,1 s entre as linhas"], texto: "A da leitura, de cima para baixo: cada linha começa um décimo de segundo depois da anterior." },
  { nome: "Título", medida: ["Téra Voz", "palavra por palavra"], texto: "Cada palavra sobe dentro da faixa da sua linha." },
  { nome: "Informação", medida: ["Téra Texto", "campo por campo"], texto: "Aparece pelos campos do grid, da esquerda para a direita." },
  { nome: "Tempo", medida: ["ciclo de 8 s", "parado até os 6 s"], texto: "Entra em cerca de 2 s, fica parado para ser lido e sai em menos de 1 s. Depois recomeça, vazio. Vale para o texto; a logo tem os tempos dela (p. 10)." },
  { nome: "Saída", medida: ["mais rápida que a entrada"], texto: "O texto pequeno sai primeiro e o título depois. Cada linha sobe e some na sua faixa." },
  { nome: "Logo", medida: ["parada"], texto: "Não se move com o texto. Os movimentos dela são os da p. 10." },
];
/* p. 15 · as duas letras, no padrão das regras */
const VOZ_REGRAS: Regra[] = [
  { nome: "Fonte", medida: ["Téra Voz", "a Gantari"], texto: "A voz da marca: o que a peça anuncia, como o título e o nome do artista, do espetáculo ou da sala." },
  { nome: "Caixa", medida: ["caixa de frase"], texto: "Só a primeira letra maiúscula, como numa frase. Nomes próprios e siglas ficam como se escrevem." },
  { nome: "Tamanho", medida: ["2u a 9u", "⅓ a 1½ campo"], texto: "Medido na altura da maiúscula. Quanto mais a peça depende do título, maior ele fica." },
  { nome: "Peso", medida: ["Medium até 3u", "Regular acima"], texto: "Quanto maior, mais leve, para o peso que se vê ficar o mesmo." },
  { nome: "Entrelinha", medida: ["1½ × a maiúscula"], texto: "Uma vez e meia a altura da maiúscula, em todos os tamanhos." },
];
const TEXTO_REGRAS: Regra[] = [
  { nome: "Fonte", medida: ["Téra Texto", "a Wix Madefor Text"], texto: "O que o público precisa saber para ir: o serviço, as datas, os horários, os créditos e o texto longo." },
  { nome: "Texto", medida: ["Regular · 1u", "⅙ de campo"], texto: "Entrelinha de 1,5 vez o tamanho no serviço e de 2 vezes no texto longo." },
  { nome: "Rótulo", medida: ["Medium · ¾u"], texto: "Três quartos do tamanho do texto, em caixa de frase." },
  { nome: "Sem dois-pontos", medida: ["o rótulo em cima"], texto: "O rótulo em cima, em Medium; o texto embaixo, em Regular." },
];
