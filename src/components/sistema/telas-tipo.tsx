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
  { nome: "Téra Voz", papel: "A voz", uso: "É a Gantari. Para o que a peça anuncia: o título, o nome do artista, do espetáculo, da sala. Sempre como uma frase, só com a primeira letra maiúscula.",
    amostra: <span style={{ fontFamily: VOZ, fontWeight: 500, fontSize: "clamp(22px, 2.3vw, 34px)" }}>Nome do espetáculo</span> },
  { nome: "Téra Texto", papel: "A informação", uso: "É a Wix Madefor Text. Para o que o público precisa saber para ir: datas, horários, endereço, rótulos, créditos e textos longos.",
    amostra: <span style={{ fontFamily: INFO, fontWeight: 400, fontSize: "clamp(18px, 1.8vw, 26px)" }}>Seg, 14h às 20h</span> },
];

/* a hierarquia das mensagens, do maior para o menor */
const NIVEIS: { n: string; nome: string; medida: string; regra: string; amostra: React.ReactNode }[] = [
  { n: "1", nome: "A logo", medida: "2½ × ½ · 5 × 1 · 10 × 2 campos", regra: "Pequena no cabeçalho, média quando a peça tem informação, grande quando a logo é a própria peça. Sempre com a área de proteção livre em volta.",
    // eslint-disable-next-line @next/next/no-img-element
    amostra: <img loading="lazy" src={`${LOGO}horizontal_preto.svg`} alt="Téra Bradesco" style={{ height: "calc(6 * var(--u) * 386 / 283.08)" }} className="w-auto" /> },
  { n: "2", nome: "O título", medida: "Téra Voz", regra: "Quanto mais a peça depende do título, maior ele fica: um terço de campo na programação, meio campo no evento, dois terços sobre a imagem e no comunicado, de um campo a um e meio quando a peça é só tipografia.",
    amostra: <p style={titulo(3)}>Nome do artista<br />Nome do espetáculo</p> },
  { n: "3", nome: "O peso", medida: "Medium · Regular", regra: "Medium nos títulos de até meio campo, Regular nos maiores: quanto maior o título, mais leve, para o peso que se vê ficar o mesmo.",
    amostra: <p style={titulo(4, 400)}>Nome do artista</p> },
  { n: "4", nome: "A data", medida: "Téra Texto", regra: "Meio campo abaixo do título. Escrita com pontos, e a hora depois de um ponto médio: 20.12.2026 · 20h.",
    amostra: <p style={texto(1)}>20.12.2026 · 20h</p> },
  { n: "5", nome: "O serviço", medida: "rótulo e texto", regra: "Em colunas: o rótulo, menor e em Medium, faz a pergunta e o texto embaixo responde. Por isso o rótulo não leva dois-pontos.",
    amostra: (
      <div className="flex gap-[calc(3*var(--u))]">
        {[["Local", "Casa Bradesco", "Rua Itapeva, 538"], ["Funcionamento", "Seg, 14h às 20h", "Ter a dom, 9h às 20h"]].map(([r, a, b]) => (
          <div key={r}><p style={rotulo()}>{r}</p><p style={texto(1)}>{a}<br />{b}</p></div>
        ))}
      </div>
    ) },
  { n: "6", nome: "A régua de marcas", medida: "no pé", regra: "Quando há realização e patrocínio, as marcas ficam no pé da peça, em fila da esquerda para a direita, todas com um terço de campo de altura.",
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
      <Tela num="01" rotulo="Três fontes, três papéis" pagina="13">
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
      <Tela num="02" rotulo="Téra Voz · a voz" pagina="14" claro>
        <div className="grid w-full max-w-[1200px] items-center gap-14 md:grid-cols-[1.3fr_1fr]" style={{ ["--u" as string]: U }}>
          <Revela>
            <p style={{ ...titulo(3.4, 400), lineHeight: 1.1 }}>Nome do artista</p>
            <p className="mt-[calc(1*var(--u))]" style={titulo(2)}>Nome do espetáculo</p>
            <p className="mt-10 text-preto/55" style={{ fontFamily: VOZ, fontWeight: 500, fontSize: "clamp(15px, 1.4vw, 20px)" }}>Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm<br />Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz<br />àáâãéêíóôõúç 0123456789</p>
          </Revela>
          <Revela atraso={300}>
            <dl className="font-univers text-[15px] font-light leading-relaxed text-preto/70">
              {[["Fonte", "Téra Voz, que é a Gantari"], ["Diz", "o que a peça anuncia: o título, o nome do artista, do espetáculo, da sala"], ["Caixa", "só a primeira letra maiúscula, como numa frase"], ["Tamanho", "de um terço de campo a um campo e meio, medido na maiúscula"], ["Peso", "Medium nos títulos de até meio campo; Regular nos maiores"], ["Entrelinha", "1,5 vez a altura da maiúscula"]].map(([a, b]) => (
                <div key={a} className="grid grid-cols-[100px_1fr] gap-4 border-t border-preto/10 py-3"><dt className="text-[12px] uppercase tracking-[0.14em] text-preto/65">{a}</dt><dd>{b}</dd></div>
              ))}
            </dl>
          </Revela>
        </div>
      </Tela>
      <Tela num="03" rotulo="Téra Texto · a informação" pagina="14" claro>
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
              {[["Fonte", "Téra Texto, que é a Wix Madefor Text"], ["Diz", "o que o público precisa saber para ir: o serviço, as datas, os horários, os créditos e o texto longo"], ["Texto", "Regular, com um sexto de campo; entrelinha de 1,5 vez o tamanho no serviço e de 2 vezes no texto longo"], ["Rótulo", "Medium, com três quartos do tamanho do texto e só a inicial maiúscula"], ["Sem dois-pontos", "o rótulo faz a pergunta e o texto embaixo responde"]].map(([a, b]) => (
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
