"use client";

/* A tipografia: três letras, cada uma com um papel, e a hierarquia das
   mensagens medida no módulo (u = H/6, o traço do Téra). As regras são as do
   grid das peças (laboratório, comum/tipo.js):

     Tera-VF       o nome. A letra da logo e do movimento; não compõe texto
     Gantari       a voz: o que a peça diz (o título, o nome, a sala).
                   Caixa baixa, com a inicial maiúscula; de 2u a 6u, medidos
                   na altura da maiúscula; Medium até 3u, Regular acima;
                   entrelinha de 1½
     Wix Madefor Text   a informação: o serviço, as datas, os rótulos, os créditos.
                   Texto Regular de 1u, entrelinha 1½u (2u no texto longo);
                   rótulo Medium, ¾u, inicial maiúscula, sem dois-pontos

   Os exemplos usam um u que acompanha a janela; as proporções entre os
   papéis são as das peças. */

import { Revela, Tela } from "./leitura";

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
  { nome: "Tera-VF", papel: "O nome", uso: "A letra da logo e do movimento. Desenha só o nome Téra; não compõe títulos nem texto.",
    amostra: <span style={{ fontFamily: '"Tera VF"', fontVariationSettings: '"wght" 300', fontSize: "clamp(34px, 3.6vw, 56px)" }}>TÉRA</span> },
  { nome: "Gantari", papel: "A voz", uso: "O que a peça diz: o título, o nome do artista, do espetáculo, da sala. Em caixa baixa, com a inicial maiúscula.",
    amostra: <span style={{ fontFamily: VOZ, fontWeight: 500, fontSize: "clamp(22px, 2.3vw, 34px)" }}>Nome do espetáculo</span> },
  { nome: "Wix Madefor Text", papel: "A informação", uso: "Onde, quando, como: o serviço, as datas, os horários, os rótulos, os créditos.",
    amostra: <span style={{ fontFamily: INFO, fontWeight: 400, fontSize: "clamp(18px, 1.8vw, 26px)" }}>Seg, 14h às 20h</span> },
];

/* a hierarquia das mensagens, do maior para o menor */
const NIVEIS: { n: string; nome: string; medida: string; regra: string; amostra: React.ReactNode }[] = [
  { n: "1", nome: "A logo", medida: "Téra de 6u · 12u", regra: "Na peça com informação, o Téra tem 6u; quando a logo é a peça, 12u. Sempre com 3u livres em volta.",
    // eslint-disable-next-line @next/next/no-img-element
    amostra: <img loading="lazy" src={`${LOGO}horizontal_preto.svg`} alt="Téra Bradesco" style={{ height: "calc(6 * var(--u) * 386 / 283.08)" }} className="w-auto" /> },
  { n: "2", nome: "O título", medida: "Gantari · 2u a 6u", regra: "Caixa baixa, medida na altura da maiúscula: 2u na programação, 3u no evento, 4u sobre a imagem e no comunicado, 6u só com tipografia. A linha quebra na largura útil.",
    amostra: <p style={titulo(3)}>Nome do artista<br />Nome do espetáculo</p> },
  { n: "3", nome: "O peso", medida: "acima de 3u, Regular", regra: "Medium até 3u, Regular acima: quanto maior, mais leve, para o peso que se vê ficar o mesmo. Entrelinha de 1½ da altura da maiúscula.",
    amostra: <p style={titulo(4, 400)}>Nome do artista</p> },
  { n: "4", nome: "A data", medida: "Wix Madefor Text · 1u", regra: "Wix Madefor Text Regular, a 3u do título. Números com ponto: 20.12.2026 · 20h.",
    amostra: <p style={texto(1)}>20.12.2026 · 20h</p> },
  { n: "5", nome: "O serviço", medida: "rótulo ¾u · texto 1u", regra: "Em colunas: o rótulo é a pergunta (Wix Madefor Text Medium, com a inicial maiúscula), sem dois-pontos; o texto é a resposta (Wix Madefor Text Regular, entrelinha 1½u).",
    amostra: (
      <div className="flex gap-[calc(3*var(--u))]">
        {[["Local", "Casa Bradesco", "Rua Itapeva, 538"], ["Funcionamento", "Seg, 14h às 20h", "Ter a dom, 9h às 20h"]].map(([r, a, b]) => (
          <div key={r}><p style={rotulo()}>{r}</p><p style={texto(1)}>{a}<br />{b}</p></div>
        ))}
      </div>
    ) },
  { n: "6", nome: "A régua", medida: "marcas de 2u", regra: "Quando há realização e patrocínio: no pé, da esquerda para a direita, as marcas na mesma altura, os rótulos em ¾u.",
    amostra: (
      <div className="flex items-center gap-[calc(1*var(--u))]">
        <span style={rotulo()}>Realização</span>
        {[0, 1].map(i => <span key={i} className="inline-block border border-dashed border-preto/45" style={{ height: "calc(2 * var(--u))", width: "calc(4 * var(--u))" }} />)}
        <span className="ml-[calc(1*var(--u))]" style={rotulo()}>Patrocínio</span>
        {[0, 1, 2].map(i => <span key={i} className="inline-block border border-dashed border-preto/45" style={{ height: "calc(2 * var(--u))", width: "calc(4 * var(--u))" }} />)}
      </div>
    ) },
];


export const TELAS_TIPO: Record<string, () => React.ReactNode> = {
  /* 15 · as três letras e a Tera-VF */
  "13": () => (
    <>
      <Kit />
      <Tela num="01" rotulo="Três letras, três papéis" pagina="13">
        <div className="grid w-full max-w-[1280px] gap-12 md:grid-cols-3 md:gap-10">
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
  "14": () => (
    <>
      <Kit />
      <Tela num="02" rotulo="Gantari · a voz" pagina="14" claro>
        <div className="grid w-full max-w-[1200px] items-center gap-14 md:grid-cols-[1.3fr_1fr]" style={{ ["--u" as string]: U }}>
          <Revela>
            <p style={{ ...titulo(3.4, 400), lineHeight: 1.1 }}>Nome do artista</p>
            <p className="mt-[calc(1*var(--u))]" style={titulo(2)}>Nome do espetáculo</p>
            <p className="mt-10 text-preto/55" style={{ fontFamily: VOZ, fontWeight: 500, fontSize: "clamp(15px, 1.4vw, 20px)" }}>Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm<br />Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz<br />àáâãéêíóôõúç 0123456789</p>
          </Revela>
          <Revela atraso={300}>
            <dl className="font-univers text-[15px] font-light leading-relaxed text-preto/70">
              {[["Diz", "o que a peça é: o título, o nome do artista, do espetáculo, da sala"], ["Caixa", "baixa, com a inicial maiúscula"], ["Tamanho", "de 2u a 6u, medido na altura da maiúscula"], ["Peso", "Medium até 3u; acima disso, Regular"], ["Entrelinha", "1½ da altura da maiúscula"]].map(([a, b]) => (
                <div key={a} className="grid grid-cols-[100px_1fr] gap-4 border-t border-preto/10 py-3"><dt className="text-[12px] uppercase tracking-[0.14em] text-preto/65">{a}</dt><dd>{b}</dd></div>
              ))}
            </dl>
          </Revela>
        </div>
      </Tela>
      <Tela num="03" rotulo="Wix Madefor Text · a informação" pagina="14" claro>
        <div className="grid w-full max-w-[1200px] items-center gap-14 md:grid-cols-[1.3fr_1fr]" style={{ ["--u" as string]: "clamp(14px, 1.6vw, 22px)" }}>
          <Revela>
            <div className="flex flex-wrap gap-x-[calc(3*var(--u))] gap-y-6">
              {[["Local", "Casa Bradesco", "Rua Itapeva, 538"], ["Funcionamento", "Seg, 14h às 20h", "Ter a dom, 9h às 20h"], ["Entrada gratuita", "Programação em", "@terasaopaulo"]].map(([r, a, b]) => (
                <div key={r}><p style={rotulo()}>{r}</p><p style={texto(1)}>{a}<br />{b}</p></div>
              ))}
            </div>
            <p className="mt-10 text-preto/55" style={{ fontFamily: INFO, fontWeight: 400, fontSize: "clamp(15px, 1.4vw, 20px)" }}>Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm<br />0123456789 · 20.12.2026 · 20h</p>
          </Revela>
          <Revela atraso={300}>
            <dl className="font-univers text-[15px] font-light leading-relaxed text-preto/70">
              {[["Diz", "onde, quando e como: o serviço, as datas, os horários, os créditos"], ["Texto", "Regular, 1u; entrelinha de 1½u no serviço e de 2u no texto longo"], ["Rótulo", "Medium, ¾u, com a inicial maiúscula"], ["Regra", "o rótulo é a pergunta, o texto a resposta: sem dois-pontos"]].map(([a, b]) => (
                <div key={a} className="grid grid-cols-[100px_1fr] gap-4 border-t border-preto/10 py-3"><dt className="text-[12px] uppercase tracking-[0.14em] text-preto/65">{a}</dt><dd>{b}</dd></div>
              ))}
            </dl>
          </Revela>
        </div>
      </Tela>
    </>
  ),

  /* 17 · composição e hierarquia */
  "15": () => (
    <>
      <Kit />
      <Tela num="04" rotulo="A hierarquia das mensagens" pagina="15" claro>
        <div className="w-full max-w-[1240px] border-b border-preto/10" style={{ ["--u" as string]: U_HIERARQUIA }}>
          {NIVEIS.map((v, k) => (
            <Revela key={v.n} atraso={k * 90}>
              <div className="grid items-center gap-x-10 gap-y-3 border-t border-preto/10 py-3.5 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
                <div className="min-w-0 overflow-hidden text-preto">{v.amostra}</div>
                <div className="grid grid-cols-[28px_1fr] gap-x-3">
                  <span className="font-univers text-[12px] text-preto/35">{v.n}</span>
                  <div>
                    <p className="font-univers text-[17px] font-light text-preto">{v.nome}<span className="ml-3 text-[10.5px] uppercase tracking-[0.14em] text-preto/65">{v.medida}</span></p>
                    <p className="mt-1 font-univers text-[13.5px] font-light leading-relaxed text-preto/60 [text-wrap:pretty]">{v.regra}</p>
                  </div>
                </div>
              </div>
            </Revela>
          ))}
        </div>
      </Tela>
    </>
  ),
};
