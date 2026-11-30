"use client";

/* A tipografia: três letras, cada uma com um papel, e a hierarquia das
   mensagens medida no módulo (u = H/6, o traço do Téra). As regras são as do
   grid das peças (laboratório, comum/tipo.js):

     Tera-VF       o nome. A letra da logo e do movimento; não compõe texto
     Mundial       a voz: o que a peça diz (o título, o nome, a sala).
                   Caixa-alta, abertura +2%; Regular até 3u de caixa-alta,
                   Light acima; entrelinha de 1½ caixa-alta
     Indivisible   a informação: o serviço, as datas, os rótulos, os créditos.
                   Texto Regular de 1u, entrelinha 1½u; rótulo Medium,
                   caixa-alta, ¾u, +10%, sem dois-pontos

   Os exemplos usam um u que acompanha a janela; as proporções entre os
   papéis são as das peças. */

import { Revela, Tela } from "./leitura";
import { MANUAL_URL } from "@/components/deck/blocos";

const KIT = "https://use.typekit.net/zwi6dkh.css";   // Mundial e Indivisible, o kit do laboratório
const MUNDIAL = '"mundial", system-ui, sans-serif', INDIVISIBLE = '"indivisible", system-ui, sans-serif';
const CAIXA = { mundial: 0.672, indivisible: 0.703 };   // a altura de caixa-alta, em fração do corpo
const LOGO = "/brand/oficial/tera-bradesco_logo_";
const U = "clamp(9px, 1.05vw, 15px)";                    // o u dos exemplos
const U_HIERARQUIA = "clamp(7px, 0.72vw, 11px)";          // menor: as seis mensagens cabem numa tela

/* um papel num tamanho, pela caixa-alta em u */
const titulo = (c: number, peso = 400): React.CSSProperties => ({ fontFamily: MUNDIAL, fontWeight: peso, fontSize: `calc(${c} * var(--u) / ${CAIXA.mundial})`, letterSpacing: "0.02em", textTransform: "uppercase", lineHeight: 1.5 * CAIXA.mundial });
const texto = (c: number, peso = 400): React.CSSProperties => ({ fontFamily: INDIVISIBLE, fontWeight: peso, fontSize: `calc(${c} * var(--u) / ${CAIXA.indivisible})`, lineHeight: 1.5 * CAIXA.indivisible });
const rotulo = (c = 0.75): React.CSSProperties => ({ fontFamily: INDIVISIBLE, fontWeight: 500, fontSize: `calc(${c} * var(--u) / ${CAIXA.indivisible})`, letterSpacing: "0.1em", textTransform: "uppercase" });

const apoio = "font-univers text-[12px] uppercase tracking-[0.14em]";
const frase = "font-univers font-light tracking-[-0.022em] [text-wrap:balance]";
const Kit = () => <link rel="stylesheet" href={KIT} />;
const Abrir = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="font-univers text-[12px] uppercase tracking-[0.14em] text-branco/55 transition-colors hover:text-branco">{children} ↗</a>
);

/* os três papéis, lado a lado */
const PAPEIS: { nome: string; papel: string; uso: string; amostra: React.ReactNode }[] = [
  { nome: "Tera-VF", papel: "O nome", uso: "A letra da logo e do movimento. Desenha só o nome Téra; não compõe títulos nem texto.",
    amostra: <span style={{ fontFamily: '"Tera VF"', fontVariationSettings: '"wght" 300', fontSize: "clamp(34px, 3.6vw, 56px)" }}>TÉRA</span> },
  { nome: "Mundial", papel: "A voz", uso: "O que a peça diz: o título, o nome do artista, do espetáculo, da sala. Sempre em caixa-alta.",
    amostra: <span style={{ fontFamily: MUNDIAL, fontWeight: 400, letterSpacing: "0.02em", fontSize: "clamp(22px, 2.3vw, 34px)" }}>NOME DO ESPETÁCULO</span> },
  { nome: "Indivisible", papel: "A informação", uso: "Onde, quando, como: o serviço, as datas, os horários, os rótulos, os créditos.",
    amostra: <span style={{ fontFamily: INDIVISIBLE, fontWeight: 400, fontSize: "clamp(18px, 1.8vw, 26px)" }}>Seg, 14h às 20h</span> },
];

/* a hierarquia das mensagens, do maior para o menor */
const NIVEIS: { n: string; nome: string; medida: string; regra: string; amostra: React.ReactNode }[] = [
  { n: "1", nome: "A logo", medida: "Téra de 6u · 12u", regra: "Na peça com informação, o Téra tem 6u; quando a logo é a peça, 12u. Sempre com 3u livres em volta.",
    // eslint-disable-next-line @next/next/no-img-element
    amostra: <img loading="lazy" src={`${LOGO}vertical_preto.svg`} alt="Téra Bradesco" style={{ height: "calc(6 * var(--u) * 666 / 330.52)" }} className="w-auto" /> },
  { n: "2", nome: "O título", medida: "Mundial · caixa-alta de 2u", regra: "Mundial Regular, caixa-alta, abertura +2%, entrelinha de 3u. A linha mais longa não passa da largura útil: encolhe para caber.",
    amostra: <p style={titulo(2)}>Nome do artista<br />Nome do espetáculo</p> },
  { n: "3", nome: "O título grande", medida: "Mundial · 3u, Light", regra: "Nas peças só de tipografia, o título cresce para 3u e passa ao Light: quanto maior, mais leve, para o peso que se vê ficar o mesmo.",
    amostra: <p style={titulo(3, 300)}>Nome do artista</p> },
  { n: "4", nome: "A data", medida: "Indivisible · 1u", regra: "Indivisible Regular, logo abaixo do título (1½u nas peças de tipografia). Números com ponto: 20.12.2026 · 20h.",
    amostra: <p style={texto(1)}>20.12.2026 · 20h</p> },
  { n: "5", nome: "O serviço", medida: "rótulo ¾u · texto 1u", regra: "Em colunas: o rótulo é a pergunta (Indivisible Medium, caixa-alta, +10%), sem dois-pontos; o texto é a resposta (Indivisible Regular, entrelinha 1½u).",
    amostra: (
      <div className="flex gap-[calc(3*var(--u))]">
        {[["Local", "Casa Bradesco", "Rua Itapeva, 538"], ["Funcionamento", "Seg, 14h às 20h", "Ter a dom, 9h às 20h"]].map(([r, a, b]) => (
          <div key={r}><p style={rotulo()}>{r}</p><p style={texto(1)}>{a}<br />{b}</p></div>
        ))}
      </div>
    ) },
  { n: "6", nome: "A régua", medida: "marcas de 2u", regra: "Realização e patrocínio no pé, de margem a margem: as marcas na mesma altura, os rótulos em ¾u.",
    amostra: (
      <div className="flex items-center gap-[calc(1*var(--u))]">
        <span style={rotulo()}>Realização</span>
        {[0, 1].map(i => <span key={i} className="inline-block border border-dashed border-preto/45" style={{ height: "calc(2 * var(--u))", width: "calc(4 * var(--u))" }} />)}
        <span className="ml-[calc(1*var(--u))]" style={rotulo()}>Patrocínio</span>
        {[0, 1, 2].map(i => <span key={i} className="inline-block border border-dashed border-preto/45" style={{ height: "calc(2 * var(--u))", width: "calc(4 * var(--u))" }} />)}
      </div>
    ) },
];

const NAO = [
  "Usar a Tera-VF em títulos ou em texto: ela é só o nome.",
  "Pôr o título em caixa-baixa, ou mais de duas fontes na peça.",
  "Deixar o rótulo mais pesado que o título.",
  "Usar dois-pontos no rótulo: ele já é a pergunta.",
  "Pôr texto sobre a imagem sem o véu.",
  "Medir a olho: todo tamanho e todo vão é um múltiplo de u.",
];

export const TELAS_TIPO: Record<string, () => React.ReactNode> = {
  /* 15 · as três letras e a Tera-VF */
  "15": () => (
    <>
      <Kit />
      <Tela num="01" rotulo="Três letras, três papéis" pagina="15">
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
      <Tela num="02" rotulo="A Tera-VF · o nome" pagina="15">
        <div className="w-full max-w-[1100px]">
          <Revela><p className={`${frase} text-center text-[30px] leading-[1.15] md:text-[48px]`}>A Tera-VF desenha só o nome.<br className="hidden md:block" /> É a letra da logo e do movimento.</p></Revela>
          <Revela atraso={350}>
            <div className="mx-auto mt-16 grid max-w-[900px] grid-cols-5 items-end gap-4">
              {[100, 200, 300, 400, 900].map(w => (
                <div key={w} className="text-center">
                  <p style={{ fontFamily: '"Tera VF"', fontVariationSettings: `"wght" ${w}`, fontSize: "clamp(22px, 3vw, 44px)" }} className="leading-none">TÉRA</p>
                  <p className="mt-3 font-univers text-[11px] tracking-[0.2em] text-branco/35">{w}</p>
                </div>
              ))}
            </div>
          </Revela>
          <Revela atraso={600}>
            <p className="mx-auto mt-14 max-w-[640px] text-center font-univers text-[16px] font-light leading-relaxed text-branco/55 [text-wrap:balance]">
              Uma fonte variável, de peso 100 a 900, com o acento ajustável: as versões do nome e os movimentos saem dela. Não entra em títulos nem em texto. No pacote, em 06_tipografia, com o termo de uso. A Mundial e a Indivisible não vão no pacote: vêm do Adobe Fonts, e a lista diz a licença de cada uma.
            </p>
          </Revela>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-10">
            <Abrir href={MANUAL_URL}>O manual da Tera-VF</Abrir>
            <Abrir href="/manual/lab/index.html">Poster Lab</Abrir>
          </div>
        </div>
      </Tela>
    </>
  ),

  /* 16 · a Mundial e a Indivisible: o papel de cada uma */
  "16": () => (
    <>
      <Kit />
      <Tela num="03" rotulo="Mundial · a voz" pagina="16" claro>
        <div className="grid w-full max-w-[1200px] items-center gap-14 md:grid-cols-[1.3fr_1fr]" style={{ ["--u" as string]: U }}>
          <Revela>
            <p style={{ ...titulo(3.4, 300), lineHeight: 1.1 }}>Nome do artista</p>
            <p className="mt-[calc(1*var(--u))]" style={titulo(2)}>Nome do espetáculo</p>
            <p className="mt-10 text-preto/55" style={{ fontFamily: MUNDIAL, fontWeight: 400, fontSize: "clamp(15px, 1.4vw, 20px)", letterSpacing: "0.02em" }}>ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />ÀÁÂÃÉÊÍÓÔÕÚÇ 0123456789</p>
          </Revela>
          <Revela atraso={300}>
            <dl className="font-univers text-[15px] font-light leading-relaxed text-preto/70">
              {[["Diz", "o que a peça é: o título, o nome do artista, do espetáculo, da sala"], ["Caixa", "sempre alta, aberta em 2%"], ["Peso", "Regular até 3u de caixa-alta; acima disso, Light"], ["Entrelinha", "1½ da caixa-alta"]].map(([a, b]) => (
                <div key={a} className="grid grid-cols-[100px_1fr] gap-4 border-t border-preto/10 py-3"><dt className="text-[12px] uppercase tracking-[0.14em] text-preto/65">{a}</dt><dd>{b}</dd></div>
              ))}
            </dl>
          </Revela>
        </div>
      </Tela>
      <Tela num="04" rotulo="Indivisible · a informação" pagina="16" claro>
        <div className="grid w-full max-w-[1200px] items-center gap-14 md:grid-cols-[1.3fr_1fr]" style={{ ["--u" as string]: "clamp(14px, 1.6vw, 22px)" }}>
          <Revela>
            <div className="flex flex-wrap gap-x-[calc(3*var(--u))] gap-y-6">
              {[["Local", "Casa Bradesco", "Rua Itapeva, 538"], ["Funcionamento", "Seg, 14h às 20h", "Ter a dom, 9h às 20h"], ["Entrada gratuita", "Programação em", "@terasaopaulo"]].map(([r, a, b]) => (
                <div key={r}><p style={rotulo()}>{r}</p><p style={texto(1)}>{a}<br />{b}</p></div>
              ))}
            </div>
            <p className="mt-10 text-preto/55" style={{ fontFamily: INDIVISIBLE, fontWeight: 400, fontSize: "clamp(15px, 1.4vw, 20px)" }}>Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm<br />0123456789 · 20.12.2026 · 20h</p>
          </Revela>
          <Revela atraso={300}>
            <dl className="font-univers text-[15px] font-light leading-relaxed text-preto/70">
              {[["Diz", "onde, quando e como: o serviço, as datas, os horários, os créditos"], ["Texto", "Regular, caixa alta e baixa, 1u; entrelinha 1½u"], ["Rótulo", "Medium, caixa-alta, ¾u, aberto em 10%"], ["Regra", "o rótulo é a pergunta, o texto a resposta: sem dois-pontos"]].map(([a, b]) => (
                <div key={a} className="grid grid-cols-[100px_1fr] gap-4 border-t border-preto/10 py-3"><dt className="text-[12px] uppercase tracking-[0.14em] text-preto/65">{a}</dt><dd>{b}</dd></div>
              ))}
            </dl>
          </Revela>
        </div>
      </Tela>
    </>
  ),

  /* 17 · composição e hierarquia */
  "17": () => (
    <>
      <Kit />
      <Tela num="05" rotulo="A hierarquia das mensagens" pagina="17" claro>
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
      <Tela num="06" rotulo="Formas de composição" pagina="17">
        <div className="w-full max-w-[1240px]">
          <div className="grid gap-12 md:grid-cols-2">
            {[["Centrada", "08-possibilidades-evento-1080-1080.jpg", "Nas peças de evento, como no manual da Casa: a logo, o título e o serviço no eixo, montados de baixo para cima em vãos de 3u."],
              ["À esquerda", "14-possibilidades-tipografia-1080-1080.jpg", "Sobre a imagem e nas peças de tipografia: tudo apoiado na margem esquerda e nos campos do grid."]].map(([nome, img, s], k) => (
              <Revela key={nome} atraso={k * 200}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img loading="lazy" src={`/sistema/oficial/pecas/${img}`} alt={`Composição ${nome.toLowerCase()}`} className="mx-auto block w-full max-w-[460px]" />
                <p className="mx-auto mt-6 max-w-[460px] font-univers text-[12px] uppercase tracking-[0.14em] text-branco/70">{nome}</p>
                <p className="mx-auto mt-2 max-w-[460px] font-univers text-[15px] font-light leading-relaxed text-branco/55">{s}</p>
              </Revela>
            ))}
          </div>
          <Revela atraso={450}>
            <p className="mx-auto mt-14 max-w-[760px] text-center font-univers text-[15px] font-light leading-relaxed text-branco/50 [text-wrap:balance]">
              Os vãos também são do módulo: 3u entre a imagem, a logo, o título e o serviço; 6u entre o título e o pé, para a informação se separar do que a peça diz.
            </p>
          </Revela>
        </div>
      </Tela>
      <Tela num="07" rotulo="O que não se faz" pagina="17">
        <ol className="w-full max-w-[1000px] border-b border-white/10">
          {NAO.map((x, k) => (
            <Revela key={x} atraso={k * 80}>
              <li className="flex gap-5 border-t border-white/10 py-4 font-univers text-[17px] font-light leading-snug text-branco/80 md:text-[20px]">
                <span className="text-[#e5352b]">✕</span>{x}
              </li>
            </Revela>
          ))}
        </ol>
      </Tela>
    </>
  ),
};
