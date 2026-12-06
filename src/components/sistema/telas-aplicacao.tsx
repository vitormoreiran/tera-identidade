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

const LOGO = "/brand/oficial/tera-bradesco_logo_";
const PECAS = "/sistema/oficial/pecas/";
const GRAF = "/sistema/oficial/grafismos/tera-bradesco_grafismo_";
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
              ["Título", "3u de altura, em caixa baixa, entrelinha de 4½u"], ["Título → data", "3u"], ["Data → serviço", "6u: um campo inteiro"], ["Logo", "Téra de 6u nas peças com informação; 12u quando a logo é a peça"]].map(([a, b]) => (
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
  { nome: "Na Tela 1", regra: "Na parede de 8,16 m, u = 15,1 cm: o Téra de 12u tem 1,81 m. Os arquivos saem em 32:17, com o mestre em 7680 × 4080.", desenho: () => (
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
              <p className="mt-2 font-univers text-[16px] font-light leading-relaxed text-branco/65">A vertical com 72% do diâmetro. A 110 px, o Téra fica com 24 px, o mínimo.</p>
            </div>
            <div>
              <p className="font-univers text-[20px] font-light">Sobre as cores da paleta</p>
              <p className="mt-2 font-univers text-[16px] font-light leading-relaxed text-branco/65">Só a versão com contraste de 4,5:1 ou mais: preta no Branco Cal, no Cimento e no Ocre; branca no Subsolo, na Terra e no Corten.</p>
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
/* os mockups: o celular, as telas de rua, a parede                     */
/* ------------------------------------------------------------------ */
function Celular({ children, altura = "min(64vh, 580px)" }: { children: React.ReactNode; altura?: string }) {
  return (
    <div className="relative aspect-[9/19.5] rounded-[clamp(22px,3.6vh,40px)] bg-[#1c1c1b] p-[clamp(6px,0.9vh,10px)] shadow-[0_40px_90px_rgba(0,0,0,.55)]" style={{ height: altura }}>
      <div className="relative h-full w-full overflow-hidden rounded-[clamp(16px,2.8vh,32px)] bg-black">{children}</div>
      <div className="absolute left-1/2 top-[2.2%] h-[2.4%] w-[26%] -translate-x-1/2 rounded-full bg-black" />
    </div>
  );
}
/* a interface dos stories, por cima do 9:16: as barras, o perfil, a caixa de resposta */
function InterfaceStories() {
  return (
    <>
      <div className="absolute inset-x-[3%] top-[6%] flex gap-1">{[1, 0.5, 0.3].map((o, i) => <div key={i} className="h-[2px] flex-1 rounded bg-white" style={{ opacity: o }} />)}</div>
      <div className="absolute left-[4%] top-[8%] flex items-center gap-2"><div className="h-[clamp(14px,2.4vh,24px)] w-[clamp(14px,2.4vh,24px)] rounded-full bg-white/80" /><div className="h-[6px] w-[60px] rounded bg-white/80" /></div>
      <div className="absolute inset-x-[4%] bottom-[3.5%] h-[5%] rounded-full border border-white/70" />
    </>
  );
}
function Feed({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col bg-black pt-[11%]">
      <div className="flex items-center gap-2 px-[4%] py-[3%]">
        <div className="flex aspect-square w-[9%] items-center justify-center rounded-full bg-preto ring-1 ring-white/30"><Logo cor="branco" className="w-[72%]" /></div>
        <div className="h-[6px] w-[34%] rounded bg-white/80" />
      </div>
      <div className="relative aspect-[4/5] w-full overflow-hidden">{children}</div>
      <div className="flex gap-3 px-[4%] py-[3%]">{[0, 1, 2].map(i => <div key={i} className="aspect-square w-[7%] rounded-full border-2 border-white/80" />)}</div>
      <div className="space-y-2 px-[4%]"><div className="h-[6px] w-[70%] rounded bg-white/50" /><div className="h-[6px] w-[50%] rounded bg-white/30" /></div>
    </div>
  );
}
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

export const REGRAS_GRAFISMO: [string, string, string][] = [
  ["O fio", "u/12", "a grade e a perspectiva em fio fino, de 20 a 35% de opacidade; a diagonal em u/5, inteira"],
  ["A grade", "campos de 6u", "por dentro da margem de 3u; na Tela 1, os 32 × 17 quadrados da parede"],
  ["A proteção", "3u", "o grafismo nunca entra na área de proteção: ali ele é recortado, em quadrados inteiros quando possível"],
  ["A perspectiva", "o ponto de fuga", "quando há sala, a logo fica no ponto de fuga, na parede do fundo; em movimento, pode andar pelas paredes, inteira e sem distorção"],
  ["A cor", "a da logo", "preto sobre claro, branco sobre escuro; a cor, quando houver, é a luz da imagem, nunca o fio"],
];

/* as texturas (06/12): o grafismo que a marca usa vem da Matéria. São as do
   usuário, feitas lá em 04/12; o gerador faz outras perto delas, sem repetir */
export const TEXTURAS = ["/sistema/pdf/texturas/textura-1.jpg", "/sistema/pdf/texturas/textura-2.jpg", "/sistema/pdf/texturas/textura-3.jpg"];
export const GERADOR = `${LAB}/webapp/?gerador`;
export const REGRAS_TEXTURA: [string, string, string][] = [
  ["A base", "uma cena da Matéria", "a imagem, a câmera, os pontos e o movimento, guardados juntos com Guardar cena"],
  ["A variação", "poucos ajustes", "o gerador sorteia câmera, pontos e brilho perto da base; cada número dá sempre a mesma textura"],
  ["Os formatos", "4:5 · 9:16 · 1:1 · 16:9", "em PNG, na resolução de saída"],
  ["A cor", "a terrosa", "a matéria domina; verde, rosa e azul só como acontecimento, dentro da imagem"],
  ["Novas bases", "Guardar cena", "toda textura guardada na Matéria entra no gerador"],
];

/* os três primeiros posts (direção do cliente, 05/12): carrosséis 4:5 no grid novo, sem fundo preto;
   saem de scripts/posts/exportar.mjs */
export const POSTS: [string, string, string, number][] = [
  ["1-por-que", "Por quê", "O propósito: o manifesto.", 2],
  ["2-o-que", "O quê", "A origem: o nome, a matéria e a luz.", 3],
  ["3-pra-onde", "Pra onde", "A sala: as telas e os números.", 3],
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
                <img src={src} alt="Textura feita na Matéria" loading="lazy" className="block aspect-[3/2] h-auto w-full object-cover" />
              </Revela>
            ))}
          </div>
          <Texto className="mt-10">O grafismo da marca é a matéria da sala em textura: a imagem em relevo, desfeita em pontos e luz, feita na Matéria. Para não repetir a mesma, o gerador faz outra a cada vez, perto de uma base.</Texto>
          <p className="mt-6 text-center"><a href={GERADOR} target="_blank" rel="noreferrer" className={`${apoio} inline-block border border-white/30 px-5 py-3 text-branco/80 hover:border-white hover:text-branco`}>Abrir o gerador de texturas</a></p>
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
          {[["grade", "A grade", "a parede de 32 × 17 quadrados, 1920 × 1020"], ["diagonal-45", "A diagonal", "o 45° na matriz 1:1, 8 × 8"], ["sala", "A sala", "a perspectiva de um ponto, a parede no fundo"]].map(([f, n, s], k) => (
            <Revela key={f} atraso={k * 150}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${GRAF}${f}_branco.svg`} alt={n} loading="lazy" className="block h-auto w-full opacity-70" />
              <p className="mt-4 font-univers text-[17px] font-light">{n}</p>
              <p className="mt-1 font-univers text-[13px] font-light text-branco/50">{s}</p>
            </Revela>
          ))}
        </div>
      </Tela>
      <Tela num="03" rotulo="Os grafismos da matriz · as regras" pagina="24">
        <div className="w-full max-w-[1180px]">
          <div className="border-b border-white/10">
            {REGRAS_GRAFISMO.map(([o, m, r], k) => (
              <Revela key={o} atraso={k * 50}>
                <div className="grid grid-cols-[120px_1fr] gap-x-6 gap-y-1 border-t border-white/10 py-3.5 md:grid-cols-[150px_180px_1fr]">
                  <span className="font-univers text-[16px] font-light md:text-[18px]">{o}</span>
                  <span className="font-univers text-[12px] uppercase tracking-[0.14em] text-branco/65 md:pt-1.5">{m}</span>
                  <span className="col-span-2 font-univers text-[14px] font-light leading-snug text-branco/60 md:col-span-1 md:text-[15px]">{r}</span>
                </div>
              </Revela>
            ))}
          </div>
        </div>
      </Tela>
    </>
  ),

  /* 26 · o key visual, em imagem e animado */
  "26": () => {
    const palco = comp("sala-palco-16x9");
    const p = palco.palco!;
    return (
      <>
        <Tela rotulo="Key visual" pagina="26" cheia>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${COMP}${comp("kv-16x9").a}.jpg`} alt="Key visual: a logo acesa na parede da sala" loading="lazy" className="h-[calc(100vh-72px)] w-full bg-preto object-contain" />
          <div className="absolute bottom-7 left-6 md:bottom-10 md:left-12"><Selo estado="proposta" /></div>
        </Tela>
        <Tela rotulo="Key visual · animado" pagina="26" cheia>
          <div className="relative mx-auto aspect-video max-h-[calc(100vh-72px)] w-full max-w-[calc((100vh-72px)*16/9)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${COMP}${palco.a}.jpg`} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full" />
            <div className="absolute overflow-hidden shadow-[0_0_120px_rgba(255,255,255,.12)]" style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w}%`, height: `${p.h}%` }}>
              <VideoVisivel src={`${MO}aparecimento-horizontal_16x9.mp4`} className="h-full w-full object-cover" />
            </div>
          </div>
          <div className="absolute bottom-7 left-6 md:bottom-10 md:left-12"><Selo estado="proposta" /></div>
        </Tela>
        <Tela pagina="26">
          <Revela><Texto>A sala vista de um ponto só e a Tela 1 acesa no fundo, onde as arestas se encontram. Na imagem, a parede leva a luz da paleta e a logo branca; animado, a parede recebe o movimento da logo. A cor está na imagem, nunca na logo.</Texto></Revela>
        </Tela>
      </>
    );
  },

  /* 27 · o painel 32K: a parede de frente, em escala */
  "27": () => {
    const W = 1600, H = 900, pw = 1280, ph = pw * 17 / 32, px = (W - pw) / 2, py = 70, base = py + ph, pessoa = ph * 1.75 / 8.16;
    return (
      <>
        <Tela rotulo="Painel 32K · a Tela 1, de frente" pagina="27" cheia>
          <div className="relative mx-auto aspect-[16/9] max-h-[calc(100vh-72px)] w-full max-w-[calc((100vh-72px)*16/9)] bg-[radial-gradient(ellipse_at_50%_100%,#1d1c1a,#000_70%)]">
            <div className="absolute overflow-hidden" style={{ left: `${px / W * 100}%`, top: `${py / H * 100}%`, width: `${pw / W * 100}%`, height: `${ph / H * 100}%` }}>
              <VideoVisivel src={`${MO}aparecimento-horizontal_16x9.mp4`} className="h-full w-full object-cover" />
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
        <Tela num="02" rotulo="Painel 32K · as medidas" pagina="27">
          <div className="w-full max-w-[1100px]">
            <dl className="border-b border-white/10">
              {[["Proporção", "32:17, a da parede: 32 × 17 quadrados de 48 cm, 15,36 × 8,16 m"],
                ["A logo", "o Téra de 12u (1,81 m) quando ela é a peça; 6u (91 cm) com informação"],
                ["O grid", "u = 15,1 cm; as peças da Tela 1 seguem o grid, em 32:17"],
                ["Movimento", "em laço; termina sempre na logo inteira"]].map(([a, b], k) => (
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

  /* 28 · OOH digital: o totem 9:16 e a tela de rua 16:9 */
  "28": () => (
    <Tela rotulo="OOH digital" pagina="28" cheia>
      <div className="relative flex h-[calc(100vh-72px)] w-full items-end justify-center gap-[6vw] bg-[linear-gradient(180deg,#000_0%,#0d0d0c_70%,#1a1917_100%)] px-6 pb-[9vh]">
        <Revela className="flex flex-col items-center">
          <div className="rounded-[6px] bg-[#1c1c1b] p-[10px] shadow-[0_30px_80px_rgba(0,0,0,.6)]" style={{ height: "min(54vh, 540px)" }}>
            <div className="aspect-[9/16] h-full overflow-hidden bg-black"><VideoVisivel src={`${MO}logo-pelo-espaco_9x16.mp4`} className="h-full w-full object-cover" /></div>
          </div>
          <div className="h-[4vh] w-[22%] bg-[#1c1c1b]" /><div className="h-[8px] w-[60%] bg-[#1c1c1b]" />
          <Legenda nome="Totem · 1080 × 1920" sobre="A Logo pelo espaço em 9:16, em ciclo. Nas telas de rua, a logo fica no centro, longe da borda." />
        </Revela>
        <Revela atraso={200} className="hidden flex-col items-center md:flex">
          <div className="rounded-[6px] bg-[#1c1c1b] p-[10px] shadow-[0_30px_80px_rgba(0,0,0,.6)]" style={{ width: "min(46vw, 760px)" }}>
            <div className="aspect-video w-full overflow-hidden bg-black"><VideoVisivel src={`${MO}aparecimento-horizontal_16x9.mp4`} className="h-full w-full object-cover" /></div>
          </div>
          <div className="flex w-[70%] justify-between"><div className="h-[18vh] w-[10px] bg-[#1c1c1b]" /><div className="h-[18vh] w-[10px] bg-[#1c1c1b]" /></div>
          <Legenda nome="Tela de rua · 1920 × 1080" sobre="A horizontal onde a tela é larga. Os dois formatos da mídia digital de rua, 9:16 e 16:9, saem prontos; outros seguem o grid." />
        </Revela>
      </div>
    </Tela>
  ),

  /* 29 · Reels, Stories e o post 4:5 */
  "29": () => (
    <>
    <Tela num="01" rotulo="Reels e Stories · 9:16" pagina="29">
      <div className="flex w-full max-w-[1300px] flex-wrap items-start justify-center gap-10 md:gap-14">
        <Revela>
          <Celular><div className="absolute inset-x-0 top-1/2 aspect-[9/16] -translate-y-1/2"><VideoVisivel src={`${MO}aparecimento-vertical_9x16.mp4`} className="h-full w-full object-cover" /><InterfaceStories /></div></Celular>
          <Legenda nome="O movimento da logo" sobre="Aparecimento, em 9:16: abre ou fecha uma sequência de stories." />
        </Revela>
        <Revela atraso={150}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <Celular><div className="absolute inset-x-0 top-1/2 aspect-[9/16] -translate-y-1/2"><img src={`${PECAS}20-aplicacoes-digital-stories-2.jpg`} alt="Story de evento" loading="lazy" className="h-full w-full object-cover" /><InterfaceStories /></div></Celular>
          <Legenda nome="O story de evento" sobre="A peça do grid: a imagem em cima e a informação acima da caixa de resposta." />
        </Revela>
        <Revela atraso={300}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <Celular><div className="absolute inset-x-0 top-1/2 aspect-[9/16] -translate-y-1/2"><img src={`${PECAS}19-aplicacoes-digital-stories-1.jpg`} alt="Story sobre a imagem, com as faixas da interface" loading="lazy" className="h-full w-full object-cover" /><Zonas /></div></Celular>
          <Legenda nome="A zona da interface" sobre="As faixas que a interface cobre: a logo, o título e a data ficam entre elas." />
        </Revela>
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
        <Texto>O fundo é sempre imagem: as texturas da Matéria ou as fotos da sala, com o véu só sob o texto. A logo em 5 × 1 campos no alto; o título empilhado de baixo para cima; no pé, o capítulo, o crédito e a página.</Texto>
      </div>
    </Tela>
    <Tela num="03" rotulo="Post 4:5 · estático e animado" pagina="29">
      <div className="flex w-full max-w-[1100px] flex-wrap items-start justify-center gap-10 md:gap-16">
        <Revela>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <Celular><Feed><img src={`${PECAS}22-aplicacoes-digital-carrossel-1.jpg`} alt="Post 4:5 de evento" loading="lazy" className="h-full w-full object-cover" /></Feed></Celular>
          <Legenda nome="Estático · carrossel" sobre="A peça 4:5 do grid no carrossel: imagem, logo, título e serviço." />
        </Revela>
        <Revela atraso={200}>
          <Celular><Feed><VideoVisivel src={`${MO}acento-abre_4x5.mp4`} className="h-full w-full object-cover" /></Feed></Celular>
          <Legenda nome="Animado · o movimento da logo" sobre="Acento · Abre em 4:5, 1080 × 1350: passa de um conteúdo a outro." />
        </Revela>
      </div>
    </Tela>
    </>
  ),
};
