"use client";

/* A logo oficial aplicada: as distâncias numa peça, a zona da interface nas
   telas 9:16, o contraste medido sobre a paleta, as circunstâncias (imagem,
   movimento, avatar, a Tela 1), os grafismos com a logo, o key visual e os
   mockups em tela (painel 32K, OOH digital, 9:16 e 4:5). Tudo é a logo
   oficial sem alteração: os desenhos põem o arquivo dentro de um SVG e
   cotam por cima; as composições saem de scripts/composicoes.mjs. */

import { Revela, Tela } from "./leitura";
import { VideoVisivel } from "./linha";
import { COTA, CotaH, CotaV } from "./telas-logo";
import { POSSIBILIDADE_PALETTE } from "@/components/deck/blocos";
import { CONDICOES, ESTADO_REGRA } from "@/lib/sistema/condicoes";
import COMPOSICOES from "@/lib/sistema/composicoes.json";
import { LAB } from "@/lib/sistema/itens";
import { ACERVO_QUADRO, ACERVO_VIDEO, APLICACAO_SITE as AS, cenaDe, KV_SITE, RECEITA_IMAGEM, REGRAS_APLICACAO_SITE, REGRAS_KV_SITE, videoDe } from "@/lib/sistema/acervo";

const LOGO = "/brand/oficial/tera-bradesco_logo_";
const PECAS = "/sistema/oficial/pecas/";
const COMP = "/sistema/oficial/composicoes/";
const MO = "/media/movimento-oficial/tera-bradesco_movimento_";
const ML = "/media/movimento-logo/tera-bradesco_logo-movimento_";
/* 07/12: os movimentos que atravessam a sala, na parede (p. 27): o nome, o que faz e o vídeo 16:9 */
const NA_SALA: [string, string, string][] = [
  ["Logo pelo espaço", "A logo pelo espaço da sala, de parede a parede. Para a sala e as telas em espera.", `${MO}logo-pelo-espaco_16x9.mp4`],
  ["Revelação pela luz", "A logo fica no fundo da sala; uma barra de luz dá a volta nas paredes e a revela.", `${ML}revelacao_16x9.mp4`],
];
const GRID = "/sistema/site/grid/";   // a cópia do site (07/12: refeita nas cores técnicas, o vermelho e o azul das cotas; o PDF segue em pdf/grid)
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
/* p. 10 · as distâncias numa peça                                      */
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
/* p. 10 · a zona da interface nas telas 9:16                           */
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
        <Texto className="mt-12">Nas telas 9:16, a logo, o título e a data ficam fora dos 14% de cima e dos 35% de baixo, onde a interface do Reels cobre (nos Stories, 20%); dos lados, a margem de 3u. A imagem pode passar por baixo da interface; a informação, não.</Texto>
      </div>
    </Tela>
  );
}

/* ------------------------------------------------------------------ */
/* p. 13 · o contraste medido sobre a paleta                            */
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
/* p. 13 · as circunstâncias                                            */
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
  { nome: "Em movimento", regra: "A logo só se move pelos movimentos da p. 9, e todo movimento termina nela, parada e inteira.", desenho: () => (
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
/* p. 14 · as condições, onde estamos                                 */
/* ------------------------------------------------------------------ */
/* p. 13 · o avatar e o contraste sobre as cores da paleta (as mesmas regras do PDF) */
export function TelaAvatarContraste({ num, pagina }: { num: string; pagina: string }) {
  return (
    <Tela num={num} rotulo="O avatar e o contraste" pagina={pagina}>
      <div className="grid w-full max-w-[1180px] items-center gap-14 md:grid-cols-[auto_1fr] md:gap-20">
        <Revela>
          <div className="flex gap-5">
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
              <p className="mt-2 font-univers text-[16px] font-light leading-relaxed text-branco/65">A logo vertical, ocupando quase três quartos do círculo. Num avatar de 110 px, o Téra chega ao tamanho mínimo.</p>
            </div>
            <div>
              <p className="font-univers text-[20px] font-light">Sobre as cores da paleta</p>
              <p className="mt-2 font-univers text-[16px] font-light leading-relaxed text-branco/65">Só onde a logo se lê bem: preta no Branco Cal, no Cimento e no Ocre; branca no Subsolo, na Terra e no Corten.</p>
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
/* uma pessoa de 1,75 m, na escala da parede */
const Pessoa = ({ x, base, h }: { x: number; base: number; h: number }) => {
  const k = h / 175;
  return (
    <g fill="#3a3935" transform={`translate(${x} ${base}) scale(${k})`}>
      <circle cx={0} cy={-162} r={12} />
      <rect x={-19} y={-148} width={38} height={72} rx={12} />
      <rect x={-17} y={-84} width={15} height={84} rx={6} /><rect x={2} y={-84} width={15} height={84} rx={6} />
    </g>
  );
};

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
export const REGRAS_GRAFISMO: [string, string][] = [
  ["O fio", "Fino e discreto na grade e na perspectiva; a diagonal, um pouco mais grossa."],
  ["A grade", "Os campos da peça, dentro da margem. Na Tela 1, os 32 × 17 quadrados da parede."],
  ["A proteção", "O grafismo nunca entra na área de proteção da logo: ali ele é cortado."],
  ["A perspectiva", "Quando há sala, a logo fica no ponto de fuga, na parede do fundo. Em movimento, pode andar pelas paredes, inteira e sem se deformar."],
  ["A cor", "A da logo: preta sobre o claro, branca sobre o escuro. A cor, quando houver, vem da luz da imagem, nunca do fio."],
];

/* as texturas (06/12): o grafismo que a marca usa vem da Matéria. São as do
   usuário, feitas lá em 04/12; o gerador faz outras perto delas, sem repetir */
export const TEXTURAS = ["/sistema/pdf/texturas/textura-1.jpg", "/sistema/pdf/texturas/textura-2.jpg", "/sistema/pdf/texturas/textura-3.jpg"];
export const GERADOR = `${LAB}/webapp/?gerador`;
/* 07/12: no site, as ferramentas da entrega (o PDF continua com o GERADOR acima) */
export const CENAS_SITE = `${LAB}/gerador-de-cenas/`;
export const TRANSICOES_SITE = `${LAB}/transicoes/`;
/* 07/12: as duas ferramentas da entrega num link só (6-ferramentas/gerar): Gerar imagens e Gerar transições, ligadas */
export const FERRAMENTAS_SITE = `${LAB}/gerar/`;
export const REGRAS_TEXTURA: [string, string, string][] = [
  ["O modelo", "uma cena guardada", "O gerador parte de um modelo: uma imagem com câmera, pontos e movimento já ajustados e guardados no Laboratório."],
  ["A variação", "pequena", "A cada vez, o gerador mexe um pouco na câmera, nos pontos e no brilho. Cada variação tem um número, e o mesmo número refaz a mesma textura."],
  ["Os formatos", "4:5 · 9:16 · 1:1 · 16:9", "Sai em PNG, no tamanho final da peça."],
  ["A cor", "a da paleta", "Os Acontecimentos só como detalhe, dentro da imagem."],
  ["Novos modelos", "Guardar cena", "Toda cena guardada no Laboratório vira um modelo novo no gerador."],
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

/* p. 30 · o conjunto, em fileiras de mesma altura: [quadro, proporção, nome, vídeo?] */
const CONJUNTO: [string, number, string, string?][][] = [
  [[`${AS["32x17"]}.jpg`, 32 / 17, "Painel 32K · 32:17", `${AS["32x17"]}.mp4`], [`${AS["9x16"]}.jpg`, 9 / 16, "Totem · 9:16", `${AS["9x16"]}.mp4`], [`${GRID}comp-tela.jpg`, 16 / 9, "Tela de rua · 16:9", `${GRID}video-tela.mp4`]],
  [[`${GRID}comp-sobre.jpg`, 0.8, "Sobre a imagem"], [`${GRID}comp-emcima.jpg`, 0.8, "Imagem em cima"], [`${GRID}comp-programacao.jpg`, 0.8, "Programação"], [`${GRID}comp-comunicado.jpg`, 0.8, "Comunicado"], [`${GRID}comp-tipo.jpg`, 0.8, "Tipografia"]],
  [[`${GRID}comp-carrossel.jpg`, 2.4, "Carrossel · 3 × 4:5"], [`${GRID}comp-story.jpg`, 9 / 16, "Story · 9:16", `${GRID}video-story.mp4`], [`${AS.posts[0]}.jpg`, 0.8, "Post · 4:5", `${AS.posts[0]}.mp4`]],
];
const FORMATOS: [string, string, string][] = [
  ["Painel 32K", "32:17 · 1920 × 1020", "o key visual; o mestre em 7680 × 4080 (p. 27)"],
  ["Totem", "9:16 · 1080 × 1920", "o key visual em 9:16 (p. 26 e 28)"],
  ["Tela de rua e tela", "16:9 · 1920 × 1080", "o key visual e a tela de evento do grid (p. 21 e 28)"],
  ["Reels e Stories", "9:16 · 1080 × 1920", "o story do grid, o texto e a cena do acervo (p. 22 e 29)"],
  ["Feed", "4:5 · 1080 × 1350", "as peças do grid e os carrosséis, parados e em movimento (p. 20 a 22 e 29)"],
  ["Movimento", "16:9 · 9:16", "o acervo: logo, texto, transição e cena (p. 23)"],
];
export const postSrc = (id: string, k: number) => `/sistema/pdf/posts/tera-bradesco_post-${id}_${k}.png`;

export const TELAS_APLICACAO: Record<string, () => React.ReactNode> = {
  /* 24 · os grafismos e as regras */
  "24": () => (
    <>
      <Tela num="01" rotulo="As texturas" pagina="24">
        <div className="w-full max-w-[1300px]">
          <div className="grid gap-4 md:grid-cols-3">
            {TEXTURAS.map((src, k) => (
              <Revela key={src} atraso={k * 150}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="Textura feita no Laboratório" loading="lazy" className="block aspect-[3/2] h-auto w-full object-cover" />
              </Revela>
            ))}
          </div>
          <Texto className="mt-10">O grafismo da marca: a matéria da sala em relevo, desfeita em pontos e luz. O gerador faz uma textura nova a cada vez, parecida com o modelo escolhido, sem repetir.</Texto>
          <p className="mt-6 text-center"><a href={CENAS_SITE} target="_blank" rel="noreferrer" className={`${apoio} inline-block border border-white/30 px-5 py-3 text-branco/80 hover:border-white hover:text-branco`}>Abrir o gerador de cenas</a></p>
          <div className="mx-auto mt-10 max-w-[1180px] border-b border-white/10">
            {REGRAS_TEXTURA.map(([o, m, r], k) => (
              <Revela key={o} atraso={k * 50}>
                <div className="grid grid-cols-[120px_1fr] gap-x-6 gap-y-1 border-t border-white/10 py-3.5 md:grid-cols-[150px_220px_1fr]">
                  <span className="font-univers text-[16px] font-light md:text-[18px]">{o}</span>
                  <span className="font-univers text-[12px] uppercase tracking-[0.14em] text-branco/65 md:pt-1.5">{m}</span>
                  <span className="col-span-2 font-univers text-[14px] font-light leading-snug text-branco/60 md:col-span-1 md:text-[15px]">{r}</span>
                </div>
              </Revela>
            ))}
          </div>
        </div>
      </Tela>
      <Tela num="02" rotulo="Os grafismos da matriz" pagina="24">
        <div className="grid w-full max-w-[1300px] items-end gap-8 md:grid-cols-[1.78fr_1fr_1.78fr]">
          {GRAFISMOS.map(([f, n, s], k) => (
            <Revela key={f} atraso={k * 150}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${GRAF}${f}_branco.svg`} alt={n} loading="lazy" className="block h-auto w-full opacity-70" />
              <p className="mt-4 font-univers text-[18px] font-light">{n}</p>
              <p className="mt-1 font-univers text-[15px] font-light leading-snug text-branco/60">{s}</p>
            </Revela>
          ))}
        </div>
      </Tela>
      <Tela num="03" rotulo="Os grafismos da matriz · as regras" pagina="24">
        <div className="w-full max-w-[1180px]">
          <div className="border-b border-white/10">
            {REGRAS_GRAFISMO.map(([o, r], k) => (
              <Revela key={o} atraso={k * 50}>
                <div className="grid grid-cols-[120px_1fr] gap-x-6 gap-y-1 border-t border-white/10 py-3.5 md:grid-cols-[180px_1fr]">
                  <span className="font-univers text-[16px] font-light md:text-[18px]">{o}</span>
                  <span className="font-univers text-[14px] font-light leading-snug text-branco/60 md:text-[16px]">{r}</span>
                </div>
              </Revela>
            ))}
          </div>
        </div>
      </Tela>
      <Tela num="04" rotulo="As texturas · no Cal" pagina="24" claro>
        <div className="w-full max-w-[1300px]">
          <div className="grid gap-4 md:grid-cols-3">
            {TEXTURAS_CAL.map((src, k) => (
              <Revela key={src} atraso={k * 100}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="Textura no Cal, feita no Laboratório" loading="lazy" className="block aspect-[3/2] h-auto w-full object-cover" />
              </Revela>
            ))}
          </div>
          <Texto claro className="mt-10">A mesma matéria, iluminada. No Cal, o preto vira cal e cada fio mantém o seu matiz: é o fundo das redes. O Subsolo, o escuro, é o fundo da sala e das telas.</Texto>
        </div>
      </Tela>
    </>
  ),

  /* 26 · o key visual (06/12): a peça-base, feita só com o acervo de movimento, em 16:9 e 9:16 */
  "26": () => (
    <>
      {/* 09/12: o KV com as duas expressões, a primeira entrega e a generativa, ligadas pela Luz */}
      <Tela rotulo="Key visual · as duas expressões · 16:9" pagina="26" cheia>
        <div className="relative mx-auto aspect-video max-h-[calc(100vh-72px)] w-full max-w-[calc((100vh-72px)*16/9)]">
          <VideoVisivel src={`${KV_SITE.video}16x9.mp4`} cartaz={`${KV_SITE.quadro}16x9.jpg`} className="block h-full w-full object-cover" />
        </div>
        <div className="absolute bottom-7 left-6 md:bottom-10 md:left-12"><Selo estado="proposta" /></div>
      </Tela>
      <Tela rotulo="Key visual · as duas expressões · 9:16" pagina="26">
        <div className="flex w-full max-w-[1700px] flex-col gap-12 md:flex-row md:items-end">
          <Revela className="mx-auto w-[min(100%,460px,calc((100vh-160px)*9/16))] shrink-0 md:mx-0">
            <VideoVisivel src={`${KV_SITE.video}9x16.mp4`} cartaz={`${KV_SITE.quadro}9x16.jpg`} className="block aspect-[9/16] h-auto w-full object-cover" />
          </Revela>
          <Revela className="w-full">
            <p className="tera-voz font-univers text-[30px] font-light leading-[1.12] tracking-[-0.022em] md:text-[44px]">As duas expressões, uma depois da outra.</p>
            <div className="mt-10 border-b border-white/10">
              {REGRAS_KV_SITE.map(([a, b]) => (
                <div key={a} className="grid grid-cols-[110px_1fr] gap-x-6 border-t border-white/10 py-3.5 md:grid-cols-[150px_1fr]">
                  <span className="font-univers text-[16px] font-light md:text-[18px]">{a}</span>
                  <span className="font-univers text-[14px] font-light leading-snug text-branco/60 md:text-[15px]">{b}</span>
                </div>
              ))}
            </div>
          </Revela>
        </div>
      </Tela>
      <Tela rotulo="A Assinatura · 16:9" pagina="26" cheia>
        <div className="relative mx-auto aspect-video max-h-[calc(100vh-72px)] w-full max-w-[calc((100vh-72px)*16/9)]">
          <VideoVisivel src={`${AS["16x9"]}.mp4`} cartaz={`${AS["16x9"]}.jpg`} className="block h-full w-full object-cover" />
        </div>
        <div className="absolute bottom-7 left-6 md:bottom-10 md:left-12"><Selo estado="proposta" /></div>
      </Tela>
      <Tela rotulo="A Assinatura · 9:16" pagina="26">
        <div className="flex w-full max-w-[1700px] flex-col gap-12 md:flex-row md:items-end">
          <Revela className="mx-auto w-[min(100%,460px,calc((100vh-160px)*9/16))] shrink-0 md:mx-0">
            <VideoVisivel src={`${AS["9x16"]}.mp4`} cartaz={`${AS["9x16"]}.jpg`} className="block aspect-[9/16] h-auto w-full object-cover" />
          </Revela>
          <Revela className="w-full">
            <p className="tera-voz font-univers text-[30px] font-light leading-[1.12] tracking-[-0.022em] md:text-[44px]">A logo é a peça; a matéria, o fundo.</p>
            <div className="mt-10 border-b border-white/10">
              {REGRAS_APLICACAO_SITE.map(([a, b]) => (
                <div key={a} className="grid grid-cols-[110px_1fr] gap-x-6 border-t border-white/10 py-3.5 md:grid-cols-[150px_1fr]">
                  <span className="font-univers text-[16px] font-light md:text-[18px]">{a}</span>
                  <span className="font-univers text-[14px] font-light leading-snug text-branco/60 md:text-[15px]">{b}</span>
                </div>
              ))}
            </div>
            <a href={TRANSICOES_SITE} target="_blank" rel="noreferrer" className="mt-8 inline-block font-univers text-[13px] uppercase tracking-[0.14em] text-branco/70 underline decoration-white/25 underline-offset-[10px] hover:text-branco">Abrir o gerador de transições ↗</a>
          </Revela>
        </div>
      </Tela>
      {/* 09/12: a mesma Assinatura, em branco, sobre as imagens aprovadas da primeira entrega */}
      <Tela rotulo="A logo sobre a primeira entrega" pagina="26">
        <div className="w-full max-w-[1700px]">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:gap-6">
            {AS.primeira.map(([src, prop, nome], k) => (
              <div key={src} className="min-w-0" style={{ flex: `${prop} 1 0` }}>
                <Revela atraso={k * 150}>
                  <div className="relative w-full" style={{ aspectRatio: prop }}>
                    <VideoVisivel src={`${src}.mp4`} cartaz={`${src}.jpg`} className="absolute inset-0 h-full w-full object-cover" />
                  </div>
                  <p className="mt-4 font-univers text-[16px] font-light">{nome}</p>
                </Revela>
              </div>
            ))}
          </div>
          <Texto className="mt-12">A logo atravessa a imagem num movimento só, em branco, sobre as fotos da primeira entrega. A imagem fica parada e a câmera desliza devagar sobre ela.</Texto>
        </div>
      </Tela>
    </>
  ),

  /* 27 · o painel 32K: a parede de frente, em escala, com o key visual em 32:17 */
  "27": () => {
    const W = 1600, H = 900, pw = 1280, ph = pw * 17 / 32, px = (W - pw) / 2, py = 70, base = py + ph, pessoa = ph * 1.75 / 8.16;
    return (
      <>
        <Tela rotulo="Painel 32K · a Tela 1, de frente" pagina="27" cheia>
          <div className="relative mx-auto aspect-[16/9] max-h-[calc(100vh-72px)] w-full max-w-[calc((100vh-72px)*16/9)] bg-[radial-gradient(ellipse_at_50%_100%,#1d1c1a,#000_70%)]">
            <div className="absolute overflow-hidden" style={{ left: `${px / W * 100}%`, top: `${py / H * 100}%`, width: `${pw / W * 100}%`, height: `${ph / H * 100}%` }}>
              <VideoVisivel src={`${AS["32x17"]}.mp4`} cartaz={`${AS["32x17"]}.jpg`} className="h-full w-full object-cover" />
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
              <line x1={0} y1={base} x2={W} y2={base} stroke="#fff" strokeOpacity={0.25} />
              {/* os 32 × 17 quadrados de 48 cm da parede, em fio */}
              <g stroke="#fff" strokeOpacity={0.09} strokeWidth={1}>
                {Array.from({ length: 31 }, (_, i) => <line key={`c${i}`} x1={px + (i + 1) * pw / 32} y1={py} x2={px + (i + 1) * pw / 32} y2={base} />)}
                {Array.from({ length: 16 }, (_, i) => <line key={`l${i}`} x1={px} y1={py + (i + 1) * ph / 17} x2={px + pw} y2={py + (i + 1) * ph / 17} />)}
              </g>
              <rect x={px} y={py} width={pw} height={ph} fill="none" stroke="#fff" strokeOpacity={0.3} />
              <Pessoa x={430} base={base} h={pessoa} /><Pessoa x={470} base={base} h={pessoa * 0.97} /><Pessoa x={1110} base={base} h={pessoa * 1.02} />
              <CotaH y={py - 26} x1={px} x2={px + pw} rotulo="15,36 m · 32 quadrados de 48 cm" tam={20} />
              <CotaV x={px - 24} y1={py} y2={base} rotulo="8,16 m · 17" lado="e" tam={20} />
            </svg>
          </div>
        </Tela>
        {/* 07/12: a sala em movimento: o texto e a logo atravessam as paredes */}
        <Tela nome="A sala em movimento · o Letreiro" cheia>
          {/* a peça inteira, sem corte: o 16:9 cabe na tela (a logo e o pé não saem da borda) */}
          <div className="mx-auto w-full max-w-[calc((100vh-160px)*16/9)]">
            <div className="relative aspect-video w-full bg-preto">
              <VideoVisivel src={`${ACERVO_VIDEO}texto-c-letreiro_16x9.mp4`} className="absolute inset-0 h-full w-full object-contain" />
            </div>
            <p className="mt-4 max-w-[640px] font-univers text-[15px] font-light leading-snug text-branco/75 md:text-[17px]"><b className="font-normal text-branco">O Letreiro.</b> A frase corre pelas paredes da sala, dobra as quinas e sai pelo outro lado; onde passa por baixo da logo, a logo vira o negativo.</p>
          </div>
        </Tela>
        <Tela num="02" rotulo="A sala em movimento · a logo" pagina="27">
          <div className="grid w-full max-w-[1840px] gap-10 md:grid-cols-2 md:gap-6">
            {NA_SALA.map(([nome, sobre, src], k) => (
              <Revela key={nome} atraso={k * 150}>
                <VideoVisivel src={src} className="block aspect-video h-auto w-full bg-preto object-cover" />
                <p className="mt-4 font-univers text-[20px] font-light md:text-[22px]">{nome}</p>
                <p className="mt-1 max-w-[560px] font-univers text-[14px] font-light leading-snug text-branco/60 md:text-[15px]">{sobre}</p>
              </Revela>
            ))}
          </div>
        </Tela>
        <Tela num="03" rotulo="Painel 32K · as medidas" pagina="27">
          <div className="w-full max-w-[1100px]">
            <Revela><p className="tera-voz font-univers text-[30px] font-light leading-[1.12] tracking-[-0.022em] md:text-[44px]">A parede é a maior tela da marca.</p></Revela>
            <dl className="mt-10 border-b border-white/10">
              {[["A parede", "15,36 × 8,16 m, feita de 32 × 17 quadrados de LED de 48 cm."],
                ["O grid", "O mesmo da tela horizontal. Cada campo junta dois quadrados de LED: 96 cm."],
                ["A logo", "Grande quando é a peça, com 9,6 m de largura; média quando há informação."],
                ["Movimento", "Em laço, sempre terminando na logo inteira."]].map(([a, b], k) => (
                <Revela key={a} atraso={k * 60}>
                  <div className="grid grid-cols-1 gap-1 border-t border-white/10 py-3.5 md:grid-cols-[200px_1fr] md:gap-6">
                    <dt className={`${apoio} text-branco/65 md:pt-1`}>{a}</dt>
                    <dd className="font-univers text-[16px] font-light leading-relaxed text-branco/80 md:text-[18px]">{b}</dd>
                  </div>
                </Revela>
              ))}
            </dl>
          </div>
        </Tela>
      </>
    );
  },

  /* 28 · OOH digital: o totem 9:16 e a tela de rua 16:9. A peça, sem aparelho nem moldura */
  "28": () => (
    <Tela rotulo="OOH digital" pagina="28">
      <div className="w-full max-w-[1800px]">
        <div className="flex flex-col items-center gap-12 md:flex-row md:items-end md:justify-center">
          <Revela className="w-[min(100%,400px,calc((100vh-200px)*9/16))] shrink-0">
            <VideoVisivel src={`${AS["9x16"]}.mp4`} cartaz={`${AS["9x16"]}.jpg`} className="block aspect-[9/16] h-auto w-full object-cover" />
            <Legenda nome="Totem" sobre="O movimento da logo, em laço, na tela vertical. Na rua, a logo fica no centro, longe das bordas." />
          </Revela>
          <Revela atraso={200} className="w-full md:max-w-[1200px]">
            <VideoVisivel src={`${GRID}video-tela.mp4`} cartaz={`${GRID}comp-tela.jpg`} className="block aspect-video h-auto w-full object-cover" />
            <Legenda nome="Tela de rua" sobre="Nas telas largas, a logo horizontal." />
          </Revela>
        </div>
        <Texto className="mt-14">Na rua, a peça é a mesma da sala e das redes: só muda o formato. A tela é a peça, sem moldura e sem aparelho. Os dois formatos da mídia digital de rua saem prontos; outros seguem o grid.</Texto>
      </div>
    </Tela>
  ),

  /* 29 · as redes: Reels e Stories em 9:16, os três primeiros posts 4:5, parados e em movimento */
  "29": () => (
    <>
    <Tela num="01" rotulo="Reels e Stories · 9:16" pagina="29">
      <div className="w-full max-w-[1500px]">
        <div className="grid grid-cols-3 gap-4 md:gap-10">
          {[[`${GRID}video-story.mp4`, `${GRID}comp-story.jpg`, "O story de evento", "A peça do grid em movimento: a cena até o meio, o título embaixo."],
            [`${ACERVO_VIDEO}texto-a-palavra_9x16.mp4`, `${ACERVO_QUADRO}texto-a-palavra_9x16.jpg`, "A frase", "Cada palavra sobe na faixa da sua linha."],
            [videoDe(RECEITA_IMAGEM[1], "9x16"), cenaDe(RECEITA_IMAGEM[1], "9x16"), "A cena", "O Saguão em fios e luz: o fundo de um Reels, sozinho ou sob o texto."]].map(([v, c, nome, sobre], k) => (
            <Revela key={nome} atraso={k * 150}>
              <VideoVisivel src={v} cartaz={c} className="block aspect-[9/16] h-auto w-full object-cover" />
              <Legenda nome={nome} sobre={sobre} />
            </Revela>
          ))}
        </div>
        <Texto className="mt-12">Os Reels são inteiros na versão clara, com o movimento da logo. Nos Stories, a informação fica longe do alto e do pé da tela, onde o aplicativo põe os botões.</Texto>
      </div>
    </Tela>
    <Tela num="02" rotulo="Os três primeiros posts · 4:5" pagina="29">
      <div className="w-full max-w-[1300px] space-y-14">
        {POSTS.map(([id, nome, sobre, n]) => (
          <Revela key={id}>
            <p className="font-univers text-[17px] font-light">{nome}<span className="ml-4 text-branco/50">{sobre}</span></p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {Array.from({ length: n }, (_, k) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={k} src={postSrc(id, k + 1)} alt={`${nome}, ${k + 1} de ${n}`} loading="lazy" className="block aspect-[4/5] h-auto w-full" />
              ))}
            </div>
          </Revela>
        ))}
        <Texto>O fundo é sempre imagem: as texturas ou as fotos da sala, com o véu só sob o texto. A logo em 5 × 1 campos no alto; o título empilhado de baixo para cima; no pé, o capítulo, o crédito e a página.</Texto>
      </div>
    </Tela>
    <Tela num="03" rotulo="Os posts em movimento · 4:5" pagina="29">
      <div className="w-full max-w-[1700px]">
        <div className="grid grid-cols-3 gap-4 md:gap-6">
          {POSTS.map(([id, nome], k) => (
            <Revela key={id} atraso={k * 150}>
              <VideoVisivel src={`${AS.posts[k]}.mp4`} cartaz={`${AS.posts[k]}.jpg`} className="block aspect-[4/5] h-auto w-full object-cover" />
              <p className="mt-4 font-univers text-[16px] font-light">{nome}</p>
            </Revela>
          ))}
        </div>
        <Texto className="mt-12">A cena clara e a logo preta, que atravessa a parede num movimento só: a Assinatura. A Escada no Cimento, a Sala de LED e a Escada no Cal; cada post é um vídeo 4:5.</Texto>
      </div>
    </Tela>
    {/* 09/12: o perfil, aprovado em 08/12: 15 posts com as duas expressões, sem preto, sobre os vídeos feitos na ferramenta
        (scripts/posts/montar_grid.py; os posts avulsos em ENTREGA/0-briefing-documentacao/passo-a-passo-2026-12-03/refeitas-08-12/posts-grid) */}
    <Tela num="04" rotulo="O perfil · 15 posts" pagina="29">
      <div className="flex w-full max-w-[1700px] flex-col gap-12 md:flex-row md:items-end">
        <Revela className="mx-auto w-[min(100%,520px,calc((100vh-160px)*1092/2274))] shrink-0 md:mx-0">
          <VideoVisivel src="/media/posts-grid/tera-bradesco_posts_grid-do-perfil.mp4" cartaz="/media/posts-grid/tera-bradesco_posts_grid-do-perfil.jpg" className="block h-auto w-full" />
        </Revela>
        <Revela className="w-full">
          <p className="tera-voz font-univers text-[30px] font-light leading-[1.12] tracking-[-0.022em] md:text-[44px]">As duas expressões no mesmo perfil.</p>
          <Texto className="mt-8">Os primeiros posts são carrosséis de imagem; depois, também posts só com título ou logo, sobre o fundo claro. Tudo se move. Nunca o fundo preto.</Texto>
        </Revela>
      </div>
    </Tela>
    </>
  ),

  /* 30 · o conjunto: as peças do sistema novo juntas, da parede ao post */
  "30": () => (
    <>
    <Tela num="01" rotulo="Aplicações · o conjunto" pagina="30">
      <div className="w-full max-w-[1500px]">
        <Revela><p className="tera-voz font-univers text-[30px] font-light leading-[1.12] tracking-[-0.022em] md:text-[44px]">Uma marca só, em todos os formatos.</p></Revela>
        <div className="mt-10 flex flex-col gap-3 md:gap-4">
          {CONJUNTO.map((fileira, i) => (
            <div key={i} className="flex items-start gap-3 md:gap-4">
              {fileira.map(([src, r, nome, video], k) => (
                <div key={src} className="min-w-0" style={{ flex: `${r} 1 0` }}>
                  <Revela atraso={k * 80}>
                    {video
                      ? <div style={{ aspectRatio: String(r) }}><VideoVisivel src={video} cartaz={src} className="block h-full w-full object-cover" /></div>
                      // eslint-disable-next-line @next/next/no-img-element
                      : <img src={src} alt={nome} loading="lazy" className="block h-auto w-full" style={{ aspectRatio: String(r) }} />}
                    <p className="mt-2 font-univers text-[11px] uppercase leading-snug tracking-[0.14em] text-branco/55">{nome}</p>
                  </Revela>
                </div>
              ))}
            </div>
          ))}
        </div>
        <Texto className="mt-12">A matéria no fundo, a logo e a informação no grid, a luz como acontecimento. Do painel de 15 metros ao post de 1080 px, a mesma construção.</Texto>
      </div>
    </Tela>
    <Tela num="02" rotulo="Aplicações · os formatos" pagina="30">
      <div className="w-full max-w-[1100px]">
        <dl className="border-b border-white/10">
          {FORMATOS.map(([a, b, c], k) => (
            <Revela key={a} atraso={k * 50}>
              <div className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-t border-white/10 py-3.5 md:grid-cols-[220px_200px_1fr]">
                <dt className="font-univers text-[16px] font-light md:text-[18px]">{a}</dt>
                <dd className={`${apoio} text-branco/65 md:pt-1.5`}>{b}</dd>
                <dd className="col-span-2 font-univers text-[14px] font-light leading-snug text-branco/60 md:col-span-1 md:text-[15px]">{c}</dd>
              </div>
            </Revela>
          ))}
        </dl>
      </div>
    </Tela>
    </>
  ),
};
