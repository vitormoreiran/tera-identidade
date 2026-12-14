"use client";

/* A logo oficial aplicada: as distâncias numa peça, a zona da interface nas
   telas 9:16, o contraste medido sobre a paleta, as circunstâncias (imagem,
   movimento, avatar, a Tela 1), os grafismos com a logo, o key visual e os
   mockups em tela (painel 32K, OOH digital, 9:16 e 4:5). Tudo é a logo
   oficial sem alteração: os desenhos põem o arquivo dentro de um SVG e
   cotam por cima; as composições saem de scripts/composicoes.mjs. */

import { Revela, Tela } from "./leitura";
import { VideoVisivel } from "./linha";
import { TelaHistoria } from "./telas-historia";
import { Board, type FileiraBoard } from "./board";
import { COTA, CotaH, CotaV } from "./telas-logo";
import { CabecaRegras, Regras, type Regra } from "./regras";
import { POSSIBILIDADE_PALETTE } from "@/components/deck/blocos";
import { CONDICOES, ESTADO_REGRA } from "@/lib/sistema/condicoes";
import COMPOSICOES from "@/lib/sistema/composicoes.json";
import { LAB } from "@/lib/sistema/itens";
import { APL_DIGITAL, APL_DIR, APL_INSTITUCIONAL, APL_MOV, APL_STORIES, APL_TELAS, LOGO_APL_MOV, OBJETOS, type PecaApl } from "@/lib/sistema/livro-dados";
import { APLICACAO_SITE as AS, KV_SITE } from "@/lib/sistema/acervo";

const LOGO = "/brand/oficial/tera-bradesco_logo_";
const PECAS = "/sistema/oficial/pecas/";
const COMP = "/sistema/oficial/composicoes/";
const MO = "/media/movimento-oficial/tera-bradesco_movimento_";
const SALA = "/sistema/oficial/sala.jpg";
const apoio = "font-univers text-[12px] uppercase tracking-[0.14em]";

type Comp = { id: string; nome: string; sobre: string; W: number; H: number; a: string; palco?: { x: number; y: number; w: number; h: number } };
const C = COMPOSICOES as Comp[];
const comp = (id: string) => C.find(c => c.id === id)!;

const Texto = ({ children, claro = false, className = "" }: { children: React.ReactNode; claro?: boolean; className?: string }) => (
  <p className={`mx-auto max-w-[720px] text-center font-univers text-[16px] font-light leading-relaxed [text-wrap:balance] md:text-[19px] ${claro ? "text-preto/60" : "text-branco/55"} ${className}`}>{children}</p>
);
/* o selo do estado de uma regra (aprovada, medida, proposta, pendente). É coisa da
   pauta do encontro: no livro, que é o brand book, não aparece. Só a TelaCondicoes,
   que fica na pauta, o mostra (naPauta). */
const Selo = ({ estado, naPauta = false }: { estado: keyof typeof ESTADO_REGRA; naPauta?: boolean }) => !naPauta ? null : (
  <span className="inline-flex items-center gap-2 whitespace-nowrap font-univers text-[11px] uppercase tracking-[0.14em]" style={{ color: ESTADO_REGRA[estado].cor }}>
    <span className="h-1.5 w-1.5 rounded-full" style={{ background: ESTADO_REGRA[estado].cor }} />{ESTADO_REGRA[estado].nome}
  </span>
);

/* ------------------------------------------------------------------ */
/* p. 11 · as distâncias numa peça                                      */
/* ------------------------------------------------------------------ */
/* uma peça 4:5 de evento (1080 × 1350, u = 20 px), montada de baixo para cima
   pelas regras do grid: o serviço na margem, a data a 6u (um campo), o título a
   3u da data, a logo a 3u do título, a imagem numa linha do grid, a 3u ou mais */
export function TelaDistancias({ num, pagina }: { num: string; pagina: string }) {
  const W = 1080, H = 1350, u = 20, m = 3 * u;
  const servico = H - m - 3.75 * u, data = servico - 6 * u, tituloBase = data - 4 * u, tituloTopo = tituloBase - 7.5 * u;
  const k = (6 * u) / (383.91 - 100.83), lw = 1920 * k, lh = 386 * k, logoBase = tituloTopo - 3 * u, logoTopo = logoBase - lh, teraTopo = logoTopo + 100.83 * k;
  const imagem = H - m - Math.ceil((H - m - logoTopo + 3 * u) / (6 * u)) * 6 * u;
  return (
    <Tela num={num} rotulo="As distâncias numa peça" pagina={pagina} claro>
      <div className="grid w-full max-w-[1200px] items-center gap-12 md:grid-cols-[1fr_1fr]">
        <Revela>
          <svg viewBox={`-150 -30 ${W + 330} ${H + 60}`} className="mx-auto block h-auto w-full max-w-[560px]" role="img" aria-label="Uma peça 4:5 com as distâncias cotadas">
            <rect x={0} y={0} width={W} height={H} fill="#fff" stroke="#000" strokeOpacity={0.2} strokeWidth={2} />
            <rect x={0} y={0} width={W} height={imagem} fill="#cfcdc8" />
            <text x={W / 2} y={imagem / 2} textAnchor="middle" fontSize={30} fill="#000" fillOpacity={0.4} style={{ fontFamily: "var(--font-univers)", letterSpacing: "0.2em" }}>IMAGEM</text>
            <rect x={m} y={m} width={W - 2 * m} height={H - 2 * m} fill="none" stroke={COTA} strokeWidth={2} strokeDasharray="10 8" />
            <image href={`${LOGO}horizontal_preto.svg`} x={m} y={logoTopo} width={lw} height={lh} />
            <rect x={m} y={tituloTopo} width={600} height={3 * u} fill="#0A0A0A" />
            <rect x={m} y={tituloTopo + 4.5 * u} width={780} height={3 * u} fill="#0A0A0A" />
            <rect x={m} y={data - u} width={240} height={u} fill="#0A0A0A" fillOpacity={0.55} />
            {[0, 1, 2].map(i => <rect key={i} x={m + i * 16 * u} y={servico} width={240} height={3.75 * u} fill="#0A0A0A" fillOpacity={0.35} />)}
            <CotaV x={W + 50} y1={imagem} y2={logoTopo} rotulo="3u ou mais" tam={26} />
            <CotaV x={W + 50} y1={logoBase} y2={tituloTopo} rotulo="3u" tam={26} />
            <CotaV x={W + 50} y1={tituloTopo} y2={tituloBase} rotulo="7½u" tam={26} />
            <CotaV x={W + 50} y1={tituloBase} y2={data - u} rotulo="3u" tam={26} />
            <CotaV x={W + 50} y1={data} y2={servico} rotulo="6u" tam={26} />
            <CotaV x={W + 50} y1={H - m} y2={H} rotulo="3u" tam={26} />
            <CotaV x={-40} y1={teraTopo} y2={teraTopo + 6 * u} rotulo="6u" lado="e" tam={26} />
            <CotaH y={H - 120} x1={0} x2={m} rotulo="3u" tam={22} acima />
          </svg>
        </Revela>
        <Revela atraso={250}>
          <dl className="border-b border-preto/10">
            {[["Margem", "3u em volta de tudo; só a imagem cheia passa dela"], ["Imagem → logo", "3u ou mais: a imagem para numa linha do grid"], ["Logo → título", "3u, da base da logo ao topo do título"],
              ["Título", "3u de altura, em caixa baixa, entrelinha de 4½u"], ["Título → data", "3u"], ["Data → serviço", "6u: um campo inteiro"], ["Logo", "5 × 1 campos nas peças com informação; 10 × 2 quando a logo é a peça"]].map(([a, b]) => (
              <div key={a} className="grid grid-cols-[140px_1fr] gap-4 border-t border-preto/10 py-3">
                <dt className={`${apoio} pt-1 text-preto/65`}>{a}</dt>
                <dd className="font-univers text-[15px] font-light leading-snug text-preto/75 md:text-[17px]">{b}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 font-univers text-[14px] font-light leading-relaxed text-preto/55">u = o lado menor da peça ÷ 54. Num post de 1080 px, u = 20 px: margem e vãos de 60 px, o Téra com 120 px.</p>
        </Revela>
      </div>
    </Tela>
  );
}

/* ------------------------------------------------------------------ */
/* p. 11 · a zona da interface nas telas 9:16                           */
/* ------------------------------------------------------------------ */
function Zonas() {
  return (
    <>
      <div className="absolute inset-x-0 top-0 h-[14%] border-b border-dashed bg-[#e5352b]/25" style={{ borderColor: COTA }} />
      <div className="absolute inset-x-0 bottom-0 h-[35%] border-t border-dashed bg-[#e5352b]/25" style={{ borderColor: COTA }} />
      <div className="absolute inset-x-0 bottom-[20%] border-t border-dashed" style={{ borderColor: COTA }} />
      <div className="absolute inset-y-0 left-0 w-[6%] bg-[#e5352b]/12" /><div className="absolute inset-y-0 right-0 w-[6%] bg-[#e5352b]/12" />
    </>
  );
}
export function TelaZonaSegura({ num, pagina }: { num: string; pagina: string }) {
  return (
    <Tela num={num} rotulo="A zona da interface · 9:16" pagina={pagina}>
      <div className="w-full max-w-[1200px]">
        <div className="flex flex-wrap items-start justify-center gap-10 md:gap-16">
          {[[`${PECAS}20-aplicacoes-digital-stories-2.jpg`, "A informação acima dos 35%", "O bloco termina a 65% da altura. A imagem sangra em cima, de ponta a ponta; o pé, onde a interface cobre, fica no branco.", "medida"],
            [`${PECAS}19-aplicacoes-digital-stories-1.jpg`, "Sobre a imagem", "A logo, o título e a data sobem juntos; o véu acompanha.", "medida"]].map(([src, nome, sobre, est], k) => (
            <Revela key={nome} atraso={k * 200} className="w-[min(28vw,260px)]">
              <div className="relative aspect-[9/16] w-full overflow-hidden bg-[#111]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={nome} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                <Zonas />
              </div>
              <p className="mt-4 font-univers text-[16px] font-light">{nome}</p>
              <p className="mt-1 font-univers text-[13px] font-light leading-snug text-branco/55">{sobre}</p>
              {est && <div className="mt-2"><Selo estado={est as "medida"} /></div>}
            </Revela>
          ))}
        </div>
        <Texto className="mt-16">Nas telas 9:16, a logo, o título e a data ficam fora dos 14% de cima e dos 35% de baixo, onde a interface do Reels cobre (nos Stories, 20%); dos lados, a margem de 3u. A imagem pode passar por baixo da interface; a informação, não.</Texto>
      </div>
    </Tela>
  );
}

/* ------------------------------------------------------------------ */
/* p. 14 · o contraste medido sobre a paleta                            */
/* ------------------------------------------------------------------ */
const lum = (h: string) => {
  const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contraste = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const fmt = (r: number) => r.toFixed(1).replace(".", ",") + ":1";

export function TelaContraste({ num, pagina }: { num: string; pagina: string }) {
  return (
    <Tela nome="Sobre a cor · o contraste medido" pagina={pagina} cheia>
      <p className="absolute left-6 top-7 z-10 flex items-center gap-4 font-univers text-branco mix-blend-difference md:left-12 md:top-10">
        <span className="text-[12px] opacity-60">{num}</span><span className="h-px w-10 bg-current opacity-40" /><span className="text-[12px] uppercase tracking-[0.14em] opacity-60">Sobre a cor · o contraste medido</span>
      </p>
      <div className="flex h-[calc(100vh-72px)] w-full flex-col">
        <div className="grid min-h-0 flex-1 grid-cols-2 md:grid-cols-6">
          {POSSIBILIDADE_PALETTE.map((c, k) => {
            const rp = contraste(c.hex, "#000000"), rb = contraste(c.hex, "#FFFFFF"), cor = rp >= rb ? "preto" : "branco", outra = cor === "preto" ? rb : rp;
            const claro = cor === "preto";
            return (
              <div key={c.name} className="relative flex flex-col items-center justify-center p-4" style={{ background: c.hex }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <Revela atraso={k * 100} className="flex w-full justify-center"><img src={`${LOGO}vertical_${cor}.svg`} alt={`Téra Bradesco, ${cor === "preto" ? "preta" : "branca"}, sobre ${c.name}`} className="w-[64%]" loading="lazy" /></Revela>
                <div className={`absolute inset-x-4 bottom-5 font-univers ${claro ? "text-preto" : "text-branco"}`}>
                  <p className="text-[14px] font-light leading-tight md:text-[16px]">{c.name}</p>
                  <p className="mt-1.5 text-[11px] uppercase tracking-[0.14em] opacity-70">{cor === "preto" ? "preta" : "branca"} {fmt(Math.max(rp, rb))} ✓</p>
                  <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] opacity-45">{cor === "preto" ? "branca" : "preta"} {fmt(outra)} ✕</p>
                </div>
              </div>
            );
          })}
        </div>
        <p className="bg-preto px-6 py-5 text-center font-univers text-[14px] font-light text-branco/60 md:text-[15px]">Sobre cada cor, só a versão com contraste de 4,5:1 ou mais, o critério WCAG para texto.</p>
      </div>
    </Tela>
  );
}

/* ------------------------------------------------------------------ */
/* p. 14 · as circunstâncias                                            */
/* ------------------------------------------------------------------ */
const VEU = "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.55) 75%, rgba(0,0,0,.8) 100%)";
const VEU_CLARO = "linear-gradient(180deg, rgba(247,247,245,0) 40%, rgba(247,247,245,.6) 72%, rgba(247,247,245,.85) 100%)";
const Logo = ({ cor, className = "" }: { cor: "preto" | "branco"; className?: string }) =>
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`${LOGO}vertical_${cor}.svg`} alt="" aria-hidden loading="lazy" className={className} />;

const CIRCUNSTANCIAS: { nome: string; regra: string; estado?: "proposta" | "pendente"; desenho: () => React.ReactNode }[] = [
  { nome: "Sobre o vídeo", regra: "A imagem se move; a logo, não. No pé, o véu do grid (0 → 55 → 80%), do primeiro ao último quadro.", desenho: () => (
    <>
      <VideoVisivel src="/media/sala/sala-03.mp4" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0" style={{ background: VEU }} />
      <Logo cor="branco" className="absolute bottom-[8%] left-[6%] w-[30%]" />
    </>
  ) },
  { nome: "Sobre a imagem clara", estado: "proposta", regra: "Na imagem clara, o véu é claro e a logo é preta. A branca sobre imagem clara não se usa.", desenho: () => (
    <>
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${SALA})`, filter: "brightness(1.9) contrast(.7)" }} />
      <div className="absolute inset-0" style={{ background: VEU_CLARO }} />
      <Logo cor="preto" className="absolute bottom-[8%] left-[6%] w-[30%]" />
    </>
  ) },
  { nome: "No avatar redondo", regra: "A vertical com 72% do diâmetro: o círculo faz a proteção. Exibido a 110 px, o Téra fica com 24 px, o mínimo. Os arquivos estão no pacote.", desenho: () => (
    <div className="flex h-full w-full items-center justify-center gap-[8%] bg-[#1a1a19]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${COMP}${comp("avatar-preto").a}.jpg`} alt="" loading="lazy" className="aspect-square h-[78%] rounded-full" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${COMP}${comp("avatar-branco").a}.jpg`} alt="" loading="lazy" className="aspect-square h-[22%] rounded-full" />
    </div>
  ) },
  { nome: "Na Tela 1", regra: "Na parede, o campo são dois quadrados de LED, 96 cm, e u = 16 cm: a logo de 10 × 2 campos tem 9,6 × 1,9 m. Os arquivos saem em 32:17, com o mestre em 7680 × 4080.", desenho: () => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`${COMP}${comp("tela1-grade-escuro").a}.jpg`} alt="" loading="lazy" className="absolute inset-0 h-full w-full bg-preto object-contain" />
  ) },
  { nome: "Na régua de créditos", regra: "Onde a altura é pouca, a horizontal. Na régua, as marcas com a mesma altura, de margem a margem.", desenho: () => (
    <div className="flex h-full w-full items-center bg-preto">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${PECAS}44-aplicacoes-institucional-regua-de-creditos.jpg`} alt="" loading="lazy" className="w-full" />
    </div>
  ) },
  { nome: "Em movimento", regra: "A logo só se move pelos movimentos da p. 10, e todo movimento termina nela, parada e inteira.", desenho: () => (
    <VideoVisivel src={`${MO}aparecimento-vertical_16x9.mp4`} className="absolute inset-0 h-full w-full bg-preto object-cover" />
  ) },
];

export function TelaCircunstancias({ num, pagina }: { num: string; pagina: string }) {
  return (
    <Tela num={num} rotulo="Em cada circunstância" pagina={pagina}>
      <div className="grid w-full max-w-[1320px] grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 md:grid-cols-3">
        {CIRCUNSTANCIAS.map((c, k) => (
          <Revela key={c.nome} atraso={k * 80}>
            <div className="relative aspect-[16/10] overflow-hidden bg-[#111]">{c.desenho()}</div>
            <div className="mt-4 flex items-baseline justify-between gap-4">
              <p className="font-univers text-[17px] font-light">{c.nome}</p>
              {c.estado && <Selo estado={c.estado} />}
            </div>
            <p className="mt-1.5 font-univers text-[14px] font-light leading-snug text-branco/55">{c.regra}</p>
          </Revela>
        ))}
      </div>
    </Tela>
  );
}

/* ------------------------------------------------------------------ */
/* p. 15 · as condições, onde estamos                                 */
/* ------------------------------------------------------------------ */
/* p. 14 · o avatar e o contraste sobre as cores da paleta (as mesmas regras do PDF) */
export function TelaAvatarContraste({ num, pagina }: { num: string; pagina: string }) {
  return (
    <Tela num={num} rotulo="O avatar e o contraste" pagina={pagina}>
      <div className="grid w-full max-w-[1180px] items-center gap-12 md:grid-cols-[auto_1fr]">
        <Revela>
          <div className="flex gap-6">
            {["avatar-preto", "avatar-branco"].map(id => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={id} src={`${COMP}${comp(id).a}.jpg`} alt={comp(id).nome} loading="lazy" className="h-[150px] w-[150px] rounded-full md:h-[200px] md:w-[200px]" />
            ))}
          </div>
        </Revela>
        <Revela atraso={200}>
          <div className="grid gap-10">
            <div>
              <p className="font-univers text-[20px] font-light">No avatar redondo</p>
              <p className="mt-1 font-univers text-[16px] font-light leading-relaxed text-branco/65">A logo vertical, ocupando quase três quartos do círculo. Num avatar de 110 px, o Téra chega ao tamanho mínimo.</p>
            </div>
            <div>
              <p className="font-univers text-[20px] font-light">Sobre as cores da paleta</p>
              <p className="mt-1 font-univers text-[16px] font-light leading-relaxed text-branco/65">No fundo, só o Branco Cal e o Preto Subsolo: preta no Cal, branca no Subsolo. Cinza Cimento, Marrom Terra, Aço Corten e Ocre Iluminado são acento, nunca fundo.</p>
            </div>
          </div>
        </Revela>
      </div>
    </Tela>
  );
}

export function TelaCondicoes({ num, pagina }: { num?: string; pagina: string }) {
  return (
    <Tela num={num} rotulo="As condições de uso · onde estamos" pagina={pagina}>
      <div className="w-full max-w-[1240px]">
        <div className="mb-8 flex flex-wrap gap-x-8 gap-y-2">
          {(Object.keys(ESTADO_REGRA) as (keyof typeof ESTADO_REGRA)[]).map(e => (
            <span key={e} className="flex items-baseline gap-2">
              <Selo estado={e} naPauta /><span className="font-univers text-[12px] text-branco/40">{CONDICOES.filter(c => c.estado === e).length}</span>
            </span>
          ))}
        </div>
        <ol className="border-b border-white/10">
          {CONDICOES.map((c, k) => (
            <li key={c.regra}>
              <Revela atraso={k * 30}>
                <div className="grid grid-cols-[48px_1fr] gap-x-4 gap-y-1 border-t border-white/10 py-3 md:grid-cols-[64px_minmax(0,1fr)_minmax(0,1.1fr)_180px]">
                  <span className="font-univers text-[12px] text-branco/40">p. {c.p}</span>
                  <span className="font-univers text-[15px] font-light leading-snug text-branco/85 md:text-[16px]">{c.regra}</span>
                  <span className="col-start-2 font-univers text-[13px] font-light leading-snug text-branco/50 md:col-start-auto">{c.nota}</span>
                  <span className="col-start-2 md:col-start-auto md:text-right"><Selo estado={c.estado} naPauta /></span>
                </div>
              </Revela>
            </li>
          ))}
        </ol>
      </div>
    </Tela>
  );
}

/* ------------------------------------------------------------------ */
/* as aplicações: a parede, a rua e as redes, sem aparelho              */
/* ------------------------------------------------------------------ */
const Legenda = ({ nome, sobre, estado }: { nome: string; sobre: string; estado?: "proposta" | "pendente" }) => (
  <div className="mt-6 max-w-[270px]">
    <p className="font-univers text-[16px] font-light">{nome}</p>
    <p className="mt-1 font-univers text-[13px] font-light leading-snug text-branco/55">{sobre}</p>
    {estado && <div className="mt-2"><Selo estado={estado} /></div>}
  </div>
);

/* ------------------------------------------------------------------ */
/* as páginas: grafismos, key visual e os mockups                       */
/* ------------------------------------------------------------------ */

export const GRAF = "/sistema/oficial/grafismos/tera-bradesco_grafismo_";
/* os grafismos da matriz (devolvidos em 09/12): a figura, o nome e o que mostra */
export const GRAFISMOS: [string, string, string][] = [
  ["grade", "A grade", "A parede da sala, 32 × 17 quadrados, em fio fino."],
  ["diagonal-45", "A diagonal", "O ângulo de 45° da matriz quadrada."],
  ["sala", "A sala", "A sala em perspectiva, com a parede no fundo."],
];
/* 11/12: a diagonal não foi levada a nenhuma peça; sai do manual digital (o PDF segue com as três) */
const GRAFISMOS_SITE = GRAFISMOS.filter(([f]) => f !== "diagonal-45");
export const REGRAS_GRAFISMO: Regra[] = [
  { nome: "O fio", medida: ["fino"], texto: "Fino e discreto, na grade e na perspectiva." },
  { nome: "A grade", medida: ["os campos da peça", "32 × 17 na Tela 1"], texto: "Os campos da peça, dentro da margem. Na Tela 1, os quadrados da parede." },
  { nome: "A proteção", medida: ["fora da área da logo"], texto: "O grafismo nunca entra na área de proteção da logo: ali ele é cortado." },
  { nome: "A perspectiva", medida: ["a logo no ponto de fuga"], texto: "Quando há sala, a logo fica na parede do fundo. Em movimento, anda pelas paredes, inteira e sem se deformar." },
  { nome: "A cor", medida: ["a da logo"], texto: "Preta sobre o claro, branca sobre o escuro. A cor, quando houver, vem da luz da imagem, nunca do fio." },
];

/* as texturas (06/12): o grafismo que a marca usa vem da Matéria. São as do
   usuário, feitas lá em 04/12; o gerador faz outras perto delas, sem repetir */
export const TEXTURAS = ["/sistema/pdf/texturas/textura-1.jpg", "/sistema/pdf/texturas/textura-2.jpg", "/sistema/pdf/texturas/textura-3.jpg"];
export const GERADOR = `${LAB}/webapp/?gerador`;
/* 07/12: no site, as ferramentas da entrega (o PDF continua com o GERADOR acima) */
/* 07/12: as duas ferramentas da entrega num link só (6-ferramentas/gerar): Gerar imagens e Gerar transições, ligadas */
/* 12/12: o gerador numa ferramenta só (cenas, passagens e a cromática) passa a morar no próprio site, em /gerador/
   (public/gerador, copiado do laboratório por scripts/copiar-gerador.py). O endereço é absoluto porque o PDF também o leva. */
export const FERRAMENTAS_SITE = "https://tera-identidade-nine.vercel.app/gerador/";
export const MANUAL_GERADOR = `${FERRAMENTAS_SITE}como-usar/`;
/* os links antigos das duas ferramentas separadas levam agora ao gerador, que faz as duas coisas */
export const CENAS_SITE = FERRAMENTAS_SITE;
export const TRANSICOES_SITE = FERRAMENTAS_SITE;
export const REGRAS_TEXTURA: Regra[] = [
  { nome: "O modelo", medida: ["uma cena guardada"], texto: "O gerador parte de uma imagem com câmera, pontos e movimento já ajustados e guardados no Laboratório." },
  { nome: "A variação", medida: ["pequena, com número"], texto: "A cada vez, mexe um pouco na câmera, nos pontos e no brilho. O mesmo número refaz a mesma textura." },
  { nome: "Os formatos", medida: ["4:5 · 9:16 · 1:1 · 16:9", "PNG"], texto: "Sai no tamanho final da peça." },
  { nome: "A cor", medida: ["a da paleta"], texto: "Os Acontecimentos só como detalhe, dentro da imagem." },
  { nome: "Novos modelos", medida: ["Guardar cena"], texto: "Toda cena guardada no Laboratório vira um modelo novo no gerador." },
];
/* p. 28 · as regras do key visual e da Assinatura no site, no padrão das regras (o PDF segue com REGRAS_KV) */
const KV_REGRAS: Regra[] = [
  { nome: "A imagem", medida: ["duas imagens escuras", "só cortadas"], texto: "A escada no corredor laranja e os fios de uma textura da marca." },
  { nome: "A logo", medida: ["grande na horizontal", "⅔ da largura na vertical"], texto: "É a peça. Apoiada numa linha do grid." },
  { nome: "A informação", medida: ["Téra Texto"], texto: "Uma frase por imagem no alto, à direita; no pé, Sala Téra e o endereço." },
  { nome: "O movimento", medida: ["a faixa de luz", "laço sem emenda"], texto: "A logo se abre e se fecha letra a letra (p. 10); o texto entra palavra por palavra." },
];
const ASSINATURA_REGRAS: Regra[] = [
  { nome: "A imagem", medida: ["as cenas claras do gerador"], texto: "A Escada e a Sala de LED, feitas a partir das fotos da sala. Só cortadas, sem retoque." },
  { nome: "A logo", medida: ["preta, sobre a cena clara"], texto: "Atravessa a parede num movimento só (p. 10). Parada, está sempre inteira." },
  { nome: "A informação", medida: ["Téra Texto · no pé"], texto: "Sala Téra e o endereço." },
  { nome: "O movimento", medida: ["a câmera avança"], texto: "A câmera avança pela sala enquanto a logo atravessa. A cena não se desfaz." },
];

/* os três primeiros posts (direção do cliente, 05/12): carrosséis 4:5 no grid novo, sem fundo preto;
   saem de scripts/posts/exportar.mjs */
export const POSTS: [string, string, string, number][] = [
  ["1-por-que", "Por quê", "O propósito: o manifesto.", 2],
  ["2-o-que", "O quê", "A origem: o nome, a matéria e a luz.", 3],
  ["3-pra-onde", "Pra onde", "A sala: as telas e os números.", 3],
];
/* as texturas no Cal (06/12): as mesmas fios, com o preto virado cal; vêm de passo-a-passo-2026-12-03/fundo-cal */
/* 07/12: só as três distintas; 3 a 6 eram quadros quase iguais do mesmo vídeo de 4 s */
const TEXTURAS_CAL = [1, 2, 3].map(k => `/sistema/pdf/cal/textura-cal-${k}.jpg`);

const FORMATOS: Regra[] = [
  { nome: "A Tela 1", medida: ["32:17", "1920 × 1020 px"], texto: "O key visual. O mestre sai em 7680 × 4080 px (p. 21)." },
  { nome: "Totem", medida: ["9:16", "1080 × 1920 px"], texto: "O key visual em 9:16 (p. 29); no espaço, os totens (p. 32)." },
  { nome: "Tela de rua e tela", medida: ["16:9", "1920 × 1080 px"], texto: "O key visual e a tela de evento do grid (p. 23 e 29)." },
  { nome: "Stories", medida: ["9:16", "1080 × 1920 px"], texto: "O story do grid, o texto e a cena em movimento (p. 24, 25 e 28)." },
  { nome: "Feed", medida: ["4:5", "1080 × 1350 px"], texto: "As peças do grid e a história, paradas e em movimento (p. 22 a 24 e 33)." },
  { nome: "Quadrado", medida: ["1:1", "1080 × 1080 px"], texto: "O avatar (p. 12) e as cenas do gerador (p. 26)." },
  { nome: "Impressos", medida: ["formato A", "1:1,414"], texto: "O cartaz, o programa e as peças verticais da logo (p. 30 e 35). A mesma proporção do A4 ao A0." },
  { nome: "Movimento", medida: ["16:9 · 9:16", "e o formato de cada peça"], texto: "A logo (p. 10) e a imagem em movimento (p. 28). O feed, a Tela 1 e as peças verticais da logo também se movem, cada um no seu formato." },
];
export const postSrc = (id: string, k: number) => `/sistema/pdf/posts/tera-bradesco_post-${id}_${k}.png`;

/* uma fileira de peças na mesma altura: cada uma cresce na proporção dela; vídeo quando há, senão a imagem */
type ItemF = { src: string; r: number; nome?: string; sobre?: string; img?: boolean };
/* 11/12 (auditoria): legendas só do site, sem "frase do cliente" nem véu (o PDF segue com as de livro-dados.ts) */
const SOBRE_SITE: Record<string, string> = {
  "story-frase": "No Cal: a frase institucional e a imagem inteira em 6 × 4 campos.",
  "banner-site": "A imagem cheia e a frase institucional, à esquerda.",
  "totem-saguao": "O fragmento da escada girando sobre o Subsolo; a frase institucional no pé.",
  "primeira-v2-09": "A coluna e o título.",
  "tela1-evento": "A logo no alto, a frase grande no pé e, ao lado, a data e o endereço.",
  "tela1-repouso": "A logo grande, em 10 × 2 campos, no centro; no pé, a frase da marca e o nome da sala.",
  "story-dobras": "A tagline sobre a explosão de fios dourados; a logo no alto.",
};
/* 11/12: sem quebra no meio das medidas ("3 × 2 campos", "5 × 1") */
const inteira = (t?: string) => t?.replace(/(\d) × (\d)/g, "$1 × $2").replace(/(\d) (campos?|traços?|px|m)\b/g, "$1 $2");
const sobreDe = (p: PecaApl) => inteira(SOBRE_SITE[p.a] ?? p.sobre);
const pecaV = (p: PecaApl): ItemF => p.mov ? { src: `${APL_MOV}${p.a}`, r: p.r, nome: p.nome, sobre: sobreDe(p) } : { src: `${APL_DIR}${p.a}.jpg`, r: p.r, nome: p.nome, sobre: sobreDe(p), img: true };
/* 11/12: os mockups (8-mockups/saida, copiados para public/sistema/site/mockups): uma fileira, cada um na sua proporção;
   com vídeo, toca; sem vídeo, a imagem */
const MOCK = "/sistema/site/mockups/";
/* o board dos mockups (p. 29): cada mockup inteiro, na proporção do arquivo. Ficam de fora, até serem refeitos em 8-mockups:
   os quatro cartazes (08: o "Um lugar" em escada), as séries 10 e 11 ("Linguagens." menor que os pares) e as três telas (16, em produção) */
const m = (a: string, r: number, video = false) => ({ src: `${MOCK}${a}`, r, video });
/* 11/12: o saguão com as três telas abre o capítulo, logo depois do título, em tela cheia (e sai da p. 33) */
export function AberturaAplicacoes() {
  return (
    <Tela rotulo="As telas no saguão">
      <Revela className="w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${MOCK}16_tres-telas.jpg`} alt="O saguão com o totem, a tela da parede e a tela grande, com a logo e as frases da Téra" className="block h-auto max-h-[calc(100vh-264px)] w-full object-contain" />
      </Revela>
    </Tela>
  );
}

/* 11/12: a sala cheia de gente, com as quatro superfícies acesas, fecha o capítulo, em tela cheia, depois do board */
export function FechoAplicacoes() {
  return (
    <Tela rotulo="A sala em uso">
      <Revela className="w-full">
        {/* 11/12: a nova imagem do usuário fecha o capítulo (a anterior, 19_sala-imersiva, fica no arquivo) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${MOCK}21_sala-em-uso.jpg`} alt="O público na sala, entre as paredes curvas de LED acesas com a escada e a terra da Téra" className="block h-auto max-h-[calc(100vh-264px)] w-full object-contain" />
      </Revela>
    </Tela>
  );
}

/* 11/12: os cartazes da logo (p. 32), na ordem da p. 10: o arquivo, o nome e a cena */
const CARTAZES_LOGO: [string, string, string][] = [
  ["assinatura", "Assinatura", "A logo atravessa a sala, preta, sobre o Saguão no Cal."],
  ["aparecimento", "Aparecimento", "As letras se abrem no lugar, sobre a Escada no Cal."],
  ["desdobra", "Desdobra", "O Téra se monta e o Bradesco se desdobra, sobre a Sala de LED no Subsolo."],
  ["acento", "Acento", "O acento abre a passagem do Saguão para a Escada, os dois no Subsolo."],
  ["luz", "Luz", "A faixa de luz deixa a logo, sobre o Saguão no Subsolo."],
  ["espaco", "Logo pelo espaço", "A logo anda pelo espaço, branca, sobre a Escada no Subsolo."],
  ["revelacao", "Revelação pela luz", "A logo só aparece onde a luz passa, sobre a Sala de LED no Subsolo."],
];

const BOARD_MOCKUPS: FileiraBoard[] = [
  /* 11/12: cada mockup aparece uma vez só. O espaço (p. 34), os impressos (p. 37) e o site (p. 38) ficam nos seus capítulos;
     o board fica com o que não tem página própria */
  { itens: [m("05_sala", 2664 / 972, true), m("16b_sala-evento", 1672 / 941)] },
  { itens: [m("06_nome", 1920 / 1080, true), m("08_cartazes", 2670 / 1047)] },
  { itens: [m("11_serie-cartazes", 1728 / 1095), m("10_serie-cartoes", 1755 / 711), m("12_credencial", 564 / 711)] },
];
type Mock = { a: string; r: number; video?: boolean };
function Mockups({ itens, className = "" }: { itens: Mock[]; className?: string }) {
  return (
    <div className={`grid grid-cols-1 items-start gap-4 md:flex md:gap-6 ${className}`}>
      {itens.map((m, k) => (
        <div key={m.a} className="min-w-0" style={{ flex: `${m.r} 1 0` }}>
          <Revela atraso={k * 120}>
            <div style={{ aspectRatio: String(m.r) }}>
              {m.video
                ? <VideoVisivel src={`${MOCK}${m.a}.mp4`} cartaz={`${MOCK}${m.a}.jpg`} className="block h-full w-full object-cover" />
                // eslint-disable-next-line @next/next/no-img-element
                : <img src={`${MOCK}${m.a}.jpg`} alt="" loading="lazy" className="block h-full w-full object-cover" />}
            </div>
          </Revela>
        </div>
      ))}
    </div>
  );
}

function Plano({ a, r, nome, sobre }: { a: string; r: number; nome: string; sobre: string }) {
  return (
    <Revela>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${APL_DIR}${a}.jpg`} alt={nome} loading="lazy" className="block h-auto w-full outline outline-1 outline-white/15" style={{ aspectRatio: String(r) }} />
      <Legenda nome={nome} sobre={sobre} />
    </Revela>
  );
}

function Fileira({ pecas, claro = false }: { pecas: ItemF[]; claro?: boolean }) {
  return (
    <div className="grid grid-cols-2 items-start gap-4 md:flex md:gap-6">
      {pecas.map((p, k) => (
        <div key={p.src} className="min-w-0" style={{ flex: `${p.r} 1 0` }}>
          <Revela atraso={k * 100}>
            {p.img
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={p.src} alt={p.nome ?? ""} loading="lazy" className={`block h-auto w-full ${claro ? "mix-blend-multiply" : ""}`} style={{ aspectRatio: String(p.r) }} />
              : <div style={{ aspectRatio: String(p.r) }}><VideoVisivel src={`${p.src}.mp4`} cartaz={`${p.src}.jpg`} className="block h-full w-full object-cover" /></div>}
            {p.nome && (claro ? <div className="mt-6 font-univers text-[15px] font-light leading-snug"><p>{p.nome}</p>{p.sobre && <p className="mt-1 opacity-70">{p.sobre}</p>}</div> : <Legenda nome={p.nome} sobre={p.sobre ?? ""} />)}
          </Revela>
        </div>
      ))}
    </div>
  );
}

/* 11/12: as regras da Tela 1, no padrão de regras.tsx. Os números saem do motor (tela1-evento e tela1-repouso em
   scripts/grid-novo/aplicacoes.js: 1920 × 1020, campo de 120 px) e de condicoes.ts (240 px por módulo, pitch de 2 mm) */
const TELA1_REGRAS: Regra[] = [
  { nome: "A parede", medida: ["15,36 × 8,16 m", "32 × 17 módulos · 32:17"], texto: "A parede de LED ao fundo da sala, em módulos de 48 cm. Mais larga que o 16:9 das outras telas; por isso tem arquivo próprio." },
  { nome: "O campo", medida: ["96 cm · 2 × 2 módulos", "16 × 8½ campos · u = 16 cm"], texto: "Cada campo junta quatro módulos, dois por lado. Na largura cabem 16; na altura, 8½, e a meia fileira fica no pé." },
  { nome: "O arquivo", medida: ["7680 × 4080 px", "prévia em 1920 × 1020 px"], texto: "240 px por módulo, 480 por campo. É a escala do arquivo, não a resolução do painel. A prévia é a mesma peça, a um quarto, para ver e aprovar." },
  { nome: "A margem", medida: ["48 cm · ½ campo"], texto: "Em volta da parede inteira. Só a imagem passa dela e vai até a borda do LED." },
  { nome: "A logo", medida: ["10 × 2 campos · 9,6 m", "5 × 1 campos · 4,8 m"], texto: "Grande e no meio quando é a própria peça; média, no alto à esquerda, quando a parede tem informação." },
  { nome: "O texto", medida: ["¾u · 12 cm", "6u · 96 cm"], texto: "Altura de maiúscula na parede: a informação tem 12 cm; a frase de 6u, como em Linguagens, 96 cm." },
  { nome: "O movimento", medida: ["em laço"], texto: "Sem corte seco. A logo se move pelas animações da p. 10; o texto, como na p. 16." },
];

/* a parede no grid: módulos de 48 cm, campos de 96 cm (16 × 8½), a margem, a meia fileira e a logo de 10 × 2 campos */
function ParedeNoGrid() {
  const F = 95, x0 = 250, y0 = 110, W = 16 * F, H = 8.5 * F, lw = 10 * F, lh = lw * 386 / 1920, lx = x0 + 3 * F, ly = y0 + 3.25 * F;
  return (
    <svg viewBox="0 0 1900 1060" className="block h-auto w-full" role="img" aria-label="A Tela 1 no grid, com as medidas">
      <rect x={x0} y={y0} width={W} height={H} fill="#0A0A0A" />
      {/* a margem, meio campo em volta, e a meia fileira do pé */}
      <path d={`M${x0} ${y0}h${W}v${H}h${-W}Z M${x0 + F / 2} ${y0 + F / 2}v${H - F}h${W - F}v${-(H - F)}Z`} fill="#fff" fillOpacity={0.06} fillRule="evenodd" />
      <rect x={x0 + F / 2} y={y0 + 7.5 * F} width={W - F} height={F / 2} fill="#fff" fillOpacity={0.1} />
      <g stroke="#fff" strokeOpacity={0.07} strokeWidth={1}>
        {Array.from({ length: 31 }, (_, i) => <line key={`mc${i}`} x1={x0 + (i + 1) * F / 2} y1={y0} x2={x0 + (i + 1) * F / 2} y2={y0 + H} />)}
        {Array.from({ length: 16 }, (_, i) => <line key={`ml${i}`} x1={x0} y1={y0 + (i + 1) * F / 2} x2={x0 + W} y2={y0 + (i + 1) * F / 2} />)}
      </g>
      <g stroke="#fff" strokeOpacity={0.28} strokeWidth={1.5}>
        {/* as linhas do grid, como no motor: X(i) = m + i·F e Y(j) = m + j·F, com m = meio campo */}
        {Array.from({ length: 16 }, (_, i) => <line key={`fc${i}`} x1={x0 + F / 2 + i * F} y1={y0} x2={x0 + F / 2 + i * F} y2={y0 + H} />)}
        {Array.from({ length: 9 }, (_, j) => <line key={`fl${j}`} x1={x0} y1={y0 + F / 2 + Math.min(j, 7.5) * F} x2={x0 + W} y2={y0 + F / 2 + Math.min(j, 7.5) * F} />)}
      </g>
      <rect x={x0} y={y0} width={W} height={H} fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={2} />
      <image href={`${LOGO}horizontal_branco.svg`} x={lx} y={ly} width={lw} height={lh} />
      <text x={x0 + W - F / 2 - 10} y={y0 + 7.75 * F + 9} fontSize={24} textAnchor="end" fill="#fff" fillOpacity={0.7} style={{ fontFamily: "var(--font-univers), Helvetica, Arial, sans-serif" }}>meia fileira</text>
      <CotaH y={y0 - 30} x1={x0} x2={x0 + W} rotulo="15,36 m · 16 campos" tam={26} />
      <CotaV x={x0 - 30} y1={y0} y2={y0 + H} rotulo="8,16 m · 8½" lado="e" tam={26} />
      <CotaH y={ly + lh + 40} x1={lx} x2={lx + lw} rotulo="9,6 m · 10 campos" acima={false} tam={26} />
      <CotaH y={y0 + H + 40} x1={x0} x2={x0 + F / 2} rotulo="48 cm" acima={false} tam={24} />
      <CotaH y={y0 + H + 40} x1={x0 + 14.5 * F} x2={x0 + 15.5 * F} rotulo="96 cm" acima={false} tam={24} />
    </svg>
  );
}


export const TELAS_APLICACAO: Record<string, () => React.ReactNode> = {
  /* 24 · os grafismos e as regras */
  "26": () => (
    <>
      {/* 11/12: as seis texturas numa prancha só (no Subsolo e no Cal); os grafismos e as regras numa prancha só */}
      <Tela num="01" rotulo="As texturas" pagina="26">
        <div className="w-full max-w-[1300px]">
          {/* 11/12: a quarta de cada fileira volta da versão anterior (pedido do cliente: as texturas antigas ampliam o repertório) */}
          {([["No Subsolo", [...TEXTURAS, "/sistema/pdf/texturas/textura-4.jpg"], "Textura feita no Laboratório"], ["No Cal", [...TEXTURAS_CAL, "/sistema/pdf/cal/textura-cal-4.jpg"], "Textura no Cal, feita no Laboratório"]] as [string, string[], string][]).map(([rot, lista, alt], r) => (
            <div key={rot} className={r ? "mt-16" : ""}>
              <p className={`${apoio} mb-6 text-branco/55`}>{rot}</p>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
                {lista.map((src, k) => (
                  <Revela key={src} atraso={k * 120}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={alt} loading="lazy" className="block aspect-[3/2] h-auto w-full object-cover" />
                  </Revela>
                ))}
              </div>
            </div>
          ))}
          {/* 14/12: as imagens da primeira entrega (aprovadas em 03/09) também entram aqui, pedido do cliente: as duas expressões juntas.
              Os originais limpos de 08_assets/imagens/primeira-entrega, no enquadramento aprovado, sem corte; a v2-02 e a v2-06 não têm original limpo no pacote. */}
          <div className="mt-16">
            <p className={`${apoio} mb-6 text-branco/55`}>Da primeira entrega</p>
            {[["v2-01", "v2-03", "v2-04", "v2-05"], ["v2-07", "v2-08", "v2-09", "v2-10"]].map((fila, r) => (
              <div key={fila[0]} className={`grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6 ${r ? "mt-4 md:mt-6" : ""}`}>
                {fila.map((v, k) => (
                  <Revela key={v} atraso={k * 120}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/sistema/site/primeira-entrega/${v}.jpg`} alt={`Imagem ${v} da primeira entrega`} loading="lazy" className="block h-auto w-full" />
                  </Revela>
                ))}
              </div>
            ))}
          </div>
          <Texto className="mt-16">A textura da marca: a matéria da sala em relevo, desfeita em pontos e luz. No Subsolo, é o fundo da sala e das telas; no Cal, o preto vira cal, cada fio mantém o seu matiz, e é o fundo das redes. A quarta de cada fileira vem da versão anterior da identidade e segue no repertório, com as imagens da primeira entrega, aprovadas em 03/09, no enquadramento aprovado.</Texto>
          <p className="mt-6 text-center"><a href={CENAS_SITE} target="_blank" rel="noreferrer" className={`${apoio} inline-block border border-white/30 px-5 py-3 text-branco/80 hover:border-white hover:text-branco`}>Abrir o gerador de cenas</a></p>
          <Regras className="mx-auto mt-16 max-w-[1240px]" itens={REGRAS_TEXTURA} />
        </div>
      </Tela>
      <Tela num="02" rotulo="Os grafismos da matriz" pagina="26">
        <div className="w-full max-w-[1300px]">
          <div className="grid w-full items-end gap-16 md:grid-cols-2 md:gap-x-6">
            {GRAFISMOS_SITE.map(([f, n, s], k) => (
              <Revela key={f} atraso={k * 150}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${GRAF}${f}_branco.svg`} alt={n} loading="lazy" className="block h-auto w-full opacity-70" />
                <p className="mt-6 font-univers text-[18px] font-light">{n}</p>
                <p className="mt-1 font-univers text-[15px] font-light leading-snug text-branco/60">{s}</p>
              </Revela>
            ))}
          </div>
          <Regras className="mx-auto mt-16 max-w-[1240px]" itens={REGRAS_GRAFISMO} />
        </div>
      </Tela>
    </>
  ),

  /* 26 · o key visual (06/12): a peça-base, feita só com o acervo de movimento, em 16:9 e 9:16 */
  "28": () => (
    <>
      {/* 09/12: o KV com as duas expressões, a primeira entrega e a generativa, ligadas pela Luz */}
      <Tela rotulo="Key visual · as duas expressões · 16:9" pagina="28">
        <div className="relative mx-auto aspect-video max-h-[calc(100vh-264px)] w-full max-w-[calc((100vh-264px)*16/9)]">
          <VideoVisivel src={`${KV_SITE.video}16x9.mp4`} cartaz={`${KV_SITE.quadro}16x9.jpg`} className="block h-full w-full object-cover" />
        </div>
        <div className="absolute bottom-7 left-6 md:bottom-10 md:left-12"><Selo estado="proposta" /></div>
      </Tela>
      <Tela rotulo="Key visual · as duas expressões · 9:16" pagina="28">
        <div className="flex w-full max-w-[1700px] flex-col gap-12 md:flex-row md:items-end">
          <Revela className="mx-auto w-[min(100%,460px,calc((100vh-160px)*9/16))] shrink-0 md:mx-0">
            <VideoVisivel src={`${KV_SITE.video}9x16.mp4`} cartaz={`${KV_SITE.quadro}9x16.jpg`} className="block aspect-[9/16] h-auto w-full object-cover" />
          </Revela>
          <Revela className="w-full">
            <p className="tera-voz font-univers text-[30px] font-light leading-[1.12] tracking-[-0.022em] md:text-[44px]">As duas expressões, uma depois da outra.</p>
            <Regras className="mt-10" itens={KV_REGRAS} />
          </Revela>
        </div>
      </Tela>
      <Tela rotulo="A Assinatura · 16:9" pagina="28">
        <div className="relative mx-auto aspect-video max-h-[calc(100vh-264px)] w-full max-w-[calc((100vh-264px)*16/9)]">
          <VideoVisivel src={`${AS["16x9"]}.mp4`} cartaz={`${AS["16x9"]}.jpg`} className="block h-full w-full object-cover" />
        </div>
        <div className="absolute bottom-7 left-6 md:bottom-10 md:left-12"><Selo estado="proposta" /></div>
      </Tela>
      <Tela rotulo="A Assinatura · 9:16" pagina="28">
        <div className="flex w-full max-w-[1700px] flex-col gap-12 md:flex-row md:items-end">
          <Revela className="mx-auto w-[min(100%,460px,calc((100vh-160px)*9/16))] shrink-0 md:mx-0">
            <VideoVisivel src={`${AS["9x16"]}.mp4`} cartaz={`${AS["9x16"]}.jpg`} className="block aspect-[9/16] h-auto w-full object-cover" />
          </Revela>
          <Revela className="w-full">
            <p className="tera-voz font-univers text-[30px] font-light leading-[1.12] tracking-[-0.022em] md:text-[44px]">A logo é a peça; a matéria, o fundo.</p>
            <Regras className="mt-10" itens={ASSINATURA_REGRAS} />
            <a href={TRANSICOES_SITE} target="_blank" rel="noreferrer" className="mt-8 inline-block font-univers text-[13px] uppercase tracking-[0.14em] text-branco/70 underline decoration-white/25 underline-offset-[10px] hover:text-branco">Abrir o gerador de transições ↗</a>
          </Revela>
        </div>
      </Tela>
    </>
  ),

  /* 27 · o painel 32K: a parede de frente, em escala, com o key visual em 32:17 */
  "30": () => {
    return (
      <>
        {/* 11/12: a Tela 1 sai de Aplicações e vai para o Grid, depois das regras (p. 20): só as medidas, as regras e os dois estados.
           A sala em uso fica no board dos mockups (p. 29) */}
        <Tela num="01" rotulo="A Tela 1 · as medidas" pagina="30">
          <div className="w-full max-w-[1240px]">
            <CabecaRegras frase="A parede é a maior tela da marca." intro="A Tela 1 é a parede de LED ao fundo da sala. Três medidas se sobrepõem: os módulos de LED, os campos do grid e os pixels do arquivo. O grid é o mesmo das outras telas, só que medido em metros: cada campo tem 96 cm." />
            <Revela atraso={120}><figure className="mt-10"><ParedeNoGrid /><figcaption className="mt-6 font-univers text-[14px] font-light leading-relaxed text-branco/60 md:text-[15px]">A parede em escala: os 32 × 17 módulos de LED, em fio fino; os 16 × 8½ campos, em fio mais forte; a margem de meio campo em volta e a meia fileira no pé. No meio, a logo em 10 × 2 campos, como na Tela 1 em repouso.</figcaption></figure></Revela>
          </div>
        </Tela>
        <Tela num="02" rotulo="A Tela 1 · as regras" pagina="30">
          <div className="w-full max-w-[1240px]"><Regras itens={TELA1_REGRAS} /></div>
        </Tela>
        {/* 11/12: o evento e o repouso da Tela 1 vêm da p. 33 para cá */}
        <Tela num="03" rotulo="A Tela 1 · evento e repouso" pagina="30">
          <div className="w-full max-w-[1700px]"><Fileira pecas={APL_TELAS.slice(2).map(pecaV)} /></div>
        </Tela>
      </>
    );
  },

  /* 28 · OOH digital: o totem 9:16 e a tela de rua 16:9. A peça, sem aparelho nem moldura */
  "31": () => (
    <>
    {/* 11/12: a sinalização abre com a placa e o direcional no corredor (imagem do usuário) */}
    <Tela rotulo="A sinalização no lugar" pagina="31">
      <Revela className="w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${MOCK}20_sinalizacao.jpg`} alt="A placa da Sala Téra na parede de concreto e o direcional suspenso no corredor do Subsolo" className="block h-auto max-h-[calc(100vh-264px)] w-full object-contain" />
      </Revela>
    </Tela>
    <Tela rotulo="Sinalização" pagina="31">
      {/* 11/12: a fachada em cima; a placa e o direcional numa coluna, o backdrop na outra; o texto embaixo, como nas outras páginas */}
      <div className="w-full max-w-[1500px]">
        <Plano a="fachada" r={1620 / 405} nome="Fachada" sobre="A logo em 5 × 1 e o endereço na linha de base dela." />
        <div className="mt-16 grid items-start gap-16 md:grid-cols-2 md:gap-6">
          <div className="grid gap-16">
            <Plano a="placa" r={1620 / 540} nome="Placa" sobre="O Subsolo, o nome da sala e a seta." />
            <Plano a="direcional" r={1620 / 540} nome="Direcional" sobre="Uma linha de um campo por destino; a seta à direita." />
          </div>
          <Plano a="backdrop" r={1620 / 1080} nome="Backdrop" sobre="A logo pequena repetida, em fileiras alternadas, sempre inteira." />
        </div>
        <Texto className="mt-16">Na sinalização, a logo e o texto ficam no grid da peça, no Subsolo ou no Cal; a imagem fica de fora. A seta fica à direita, alinhada à margem.</Texto>
      </div>
    </Tela>
    </>
  ),

  /* 29 · as redes: Reels e Stories em 9:16, os três primeiros posts 4:5, parados e em movimento */
  "36": () => (
    <>
    {/* 11/12: sai a tela dos três vídeos 9:16, repetidos das p. 23, 25 e 27 */}
    <Tela rotulo="Stories · evento, tagline e frase" pagina="36">
      <div className="w-full max-w-[1300px]">
        <Fileira pecas={APL_STORIES.map(pecaV)} />
        <Texto className="mt-16">A logo e o texto ficam entre as faixas do aplicativo: fora dos 14% de cima e dos 35% de baixo. A logo segue a imagem: branca no escuro, preta no claro.</Texto>
      </div>
    </Tela>
    {/* 11/12: sai o mockup do celular (pedido do usuário) */}
    </>
  ),

  /* 24 · o texto em movimento: o modelo da programação do dia (11/12; a Semana com régua saiu) */
  "24": () => (
    <>
    <Tela num="01" rotulo="O texto em movimento" pagina="24">
      {/* 11/12: sai a Semana 1:1 (o mesmo carrossel, duplicado) e a legenda interna; a frase de baixo fica (pedido do usuário) */}
      <div className="w-full">
        <div className="mx-auto w-full max-w-[520px]">
          {/* 11/12: a Semana com a régua do horário sai (não aprovada; guardada em _arquivo/2026-12-11_semana-com-regua); entra o modelo da programação do dia, do grid da marca */}
          <Revela>
            <div className="outline outline-1 outline-white/15" style={{ aspectRatio: "0.8" }}><VideoVisivel src="/sistema/site/grid/texto-emcima.mp4" cartaz="/sistema/site/grid/texto-emcima.jpg" className="block h-full w-full object-cover" /></div>
            <Legenda nome="Programação do dia · 4:5" sobre="" />
          </Revela>
        </div>
        <Texto className="mt-16">O texto anda; a logo e a imagem ficam paradas. O título entra palavra por palavra; a informação, campo por campo. Nada vai e volta.</Texto>
      </div>
    </Tela>
    </>
  ),
  /* 29 · os mockups (11/12): o board inteiro, em movimento, no lugar da primeira entrega (as imagens dela estão nos mockups).
     O board é do usuário (8-mockups/saida/board), só reduzido para a web em public/sistema/site/mockups */
  "29": () => (
    <>
    <Tela rotulo="Os mockups" pagina="29" cheia faixa>
      {/* 11/12: o board fecha Aplicações, montado aqui com os mockups inteiros (o vídeo do board inteiro saiu) */}
      <Board fileiras={BOARD_MOCKUPS} />
    </Tela>
    </>
  ),
  /* 32 · a logo em movimento nas peças: as animações da p. 10, cada uma no seu uso (11/12: sem os Pontos) */
  "32": () => (
    <>
    {/* 11/12: um cartaz por animação da p. 10 (pedido do usuário), no formato A, sobre uma cena do gerador de cenas, sem transição.
       Substitui as cinco peças de antes e o mockup a fazer. Os vídeos: scripts/logo-aplicada (camadas.mjs, compor.js, pecas.mjs) */}
    <Tela rotulo="A logo em movimento nas peças" pagina="32">
      <div className="w-full max-w-[1500px]">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {CARTAZES_LOGO.map(([a, nome, sobre], k) => (
            <Revela key={a} atraso={(k % 4) * 100}>
              <div className="outline outline-1 outline-white/15" style={{ aspectRatio: String(1080 / 1526) }}><VideoVisivel src={`${LOGO_APL_MOV}cartaz_${a}.mp4`} cartaz={`${LOGO_APL_MOV}cartaz_${a}.jpg`} className="block h-full w-full object-cover" /></div>
              <Legenda nome={nome} sobre={sobre} />
            </Revela>
          ))}
        </div>
        <Texto className="mt-16">Uma peça vertical para cada animação, sobre uma cena da sala: a logo, a data no alto e o serviço no pé. Na cena clara, a logo é preta; na escura, branca. O movimento é o da p. 10.</Texto>
      </div>
    </Tela>
    </>
  ),
  /* 33 · as telas */
  "33": () => (
    <>
    {/* 11/12: a rua vem antes das telas (pedido do usuário) */}
    <Tela rotulo="As telas no lugar · a rua" pagina="33">
      <div className="w-full max-w-[1700px]">
        <Mockups itens={[{ a: "17_tela-rua", r: 1672 / 940, video: true }]} />
      </div>
    </Tela>
    <Tela rotulo="As telas" pagina="33">
      <div className="w-full max-w-[1700px]">
        {/* 11/12: o evento e o repouso da Tela 1 foram para a p. 30 */}
        <Fileira pecas={APL_TELAS.slice(0, 2).map(p => p.a === "tela-escada" ? { ...p, sobre: "A cena em fios cinza e luz quente, cheia; a logo em 5 × 1 no centro e a informação nos quatro cantos." } : p).map(pecaV)} />
        <Texto className="mt-16">Nas telas, a peça se monta com a logo oficial, a Téra Voz, a Téra Texto, o grid de campos e as imagens da Matéria. A imagem pode se mover; o texto entra como na p. 16, e a logo, pelas animações da p. 10.</Texto>
      </div>
    </Tela>
    </>
  ),
  /* 34 · o espaço */
  "34": () => (
    <>
    {/* 11/12: o espaço em mockups (8-mockups/saida); a sinalização foi para a p. 31, depois dos impressos */}
    <Tela num="01" rotulo="O espaço · a escada e o saguão" pagina="34">
      <div className="w-full max-w-[1700px]">
        <Mockups itens={[{ a: "01_escada", r: 1722 / 1047 }, { a: "02_painel-engenhosidade", r: 984 / 972 }]} />
        <Texto className="mt-16">No espaço, a peça é a mesma da sala e das redes: só muda o formato. Na parede, a frase cresce e a logo fica abaixo dela; o texto, quando há, é pequeno.</Texto>
      </div>
    </Tela>
    <Tela num="02" rotulo="O espaço · os totens e a programação" pagina="34">
      <div className="w-full max-w-[1700px]">
        {/* 11/12: os totens novos (8-mockups/saida 17 a 23); os cinco painéis antes dos outros, como o usuário pediu; o painel da programação fica */}
        <Mockups itens={[{ a: "22_cinco-paineis", r: 3344 / 1882, video: true }]} />
        <Mockups className="mt-4 md:mt-6" itens={[{ a: "17_cubo", r: 2896 / 2172 }, { a: "19_totem-fios", r: 2172 / 2896 }, { a: "20_totem-laranja", r: 2172 / 2896 }]} />
        <Mockups className="mt-4 md:mt-6" itens={[{ a: "21_fachada", r: 2136 / 2946, video: true }, { a: "23_totem-rua", r: 2048 / 3072, video: true }, { a: "07_painel-programacao", r: 734 / 1094, video: true }]} />
      </div>
    </Tela>
    </>
  ),
  /* 35 · os posts e o carrossel */
  "35": () => (
    <>
    {/* 11/12: a história num board só (pedido do usuário): os posts e os carrosséis, em movimento */}
    <TelaHistoria pagina="35" />
    </>
  ),
  /* 37 · os impressos (11/12): em mockup (8-mockups/saida); a série da programação sai */
  "37": () => (
    <>
    {/* 11/12: sem os quatro cartazes (08), por causa do "Um lugar" em escada; voltam quando forem refeitos */}
    <Tela rotulo="Os impressos · o cartaz, o ingresso e a credencial" pagina="37">
      <div className="w-full max-w-[1700px]">
        <Mockups itens={[{ a: "09_cartaz-arquitetura", r: 960 / 972 }, { a: "13_ingresso", r: 1338 / 711 }, { a: "14_ingresso-e-credencial", r: 873 / 1095 }]} />
      </div>
    </Tela>
    {/* 11/12: o cartaz de rua e o programa nos dois estudos do usuário (tera_composicoes_prova 08 e 09), com as composições do sistema:
       o cartaz-quebra no papel colado; a capa do programa em DL e o programa aberto (aplicacoes.js). Montagem: scratchpad rua.py e programa.py */}
    <Tela rotulo="Os impressos · o cartaz de rua e o programa" pagina="37">
      <div className="w-full max-w-[1700px]">
        {/* 11/12: o programa no mockup que o usuário mandou (programa-dobrado.jpg); o 23_programa fica guardado */}
        {/* 11/12: o cartaz de rua novo, do usuário (Downloads, "Cartaz Téra_ Escada para o Inédito"); o 22_cartaz-rua fica guardado */}
        <Mockups itens={[{ a: "cartaz-rua-escada", r: 1122 / 1402 }, { a: "programa-dobrado", r: 1448 / 1086 }]} />
      </div>
    </Tela>
    </>
  ),
  /* 38 · o digital */
  "38": () => (
    <>
    <Tela num="01" rotulo="O digital · o site" pagina="38">
      <div className="w-full max-w-[1300px]"><Mockups itens={[{ a: "15_site", r: 1334 / 710, video: true }]} /></div>
    </Tela>
    <Tela num="02" rotulo="O digital · as peças" pagina="38">
      <div className="flex w-full max-w-[1600px] flex-col gap-16">
        <Fileira pecas={[APL_DIGITAL[1], APL_DIGITAL[0]].map(pecaV)} />
        <Fileira pecas={APL_DIGITAL.slice(2).map(pecaV)} />
      </div>
    </Tela>
    </>
  ),
  /* 39 · o institucional */
  "39": () => (
    <Tela rotulo="O institucional" pagina="39">
      <div className="flex w-full max-w-[1600px] flex-col gap-16">
        <Fileira pecas={APL_INSTITUCIONAL.slice(0, 3).map(pecaV)} />
        <Fileira pecas={APL_INSTITUCIONAL.slice(3).map(pecaV)} />
      </div>
    </Tela>
  ),
  /* 40 · os objetos, em desenho técnico */
  "40": () => (
    <Tela rotulo="Os objetos" pagina="40">
      <div className="w-full max-w-[1700px]">
        <div className="bg-branco p-6 text-preto md:p-10">
          <Fileira claro pecas={OBJETOS.map(([id, r, nome, sobre]) => ({ src: `/sistema/pdf/objetos/${id}.png`, r, nome, sobre, img: true }))} />
        </div>
        <Texto className="mt-16">Os mockups da segunda entrega, refeitos com a logo oficial em desenho técnico: o objeto em linha, a logo no tamanho e no lugar medidos, a área de proteção da p. 9 em volta. As fotos de antes não voltam.</Texto>
      </div>
    </Tela>
  ),

  /* 41 · os formatos (11/12: o mosaico do conjunto saiu; as peças estão nas p. 21–23, 28, 30 e 35) */
  "41": () => (
    <>
    <Tela rotulo="Os formatos" pagina="41">
      <div className="w-full max-w-[1240px]">
        <Revela><p className="tera-voz font-univers text-[30px] font-light leading-[1.12] tracking-[-0.022em] md:text-[44px]">Uma marca só, em todos os formatos.</p></Revela>
        <Regras className="mt-10" colunas={["Formato", "Medida", "O que vai nele"]} itens={FORMATOS} />
        <Texto className="mt-16">A matéria no fundo, a logo e a informação no grid, a luz como acontecimento. Do painel de 15 metros ao post de 1080 px, a mesma construção.</Texto>
      </div>
    </Tela>
    </>
  ),
};
