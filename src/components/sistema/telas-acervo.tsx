"use client";

/* O acervo de movimento no site (p. 23) e a cena da Matéria com as configurações (p. 25).
   Os dados são os mesmos do livro (lib/sistema/acervo.ts); aqui os vídeos tocam: as versões
   leves de public/media/acervo, em 16:9 e 9:16 lado a lado. */

import { Revela, Tela } from "./leitura";
import { VideoVisivel } from "./linha";
import { ACERVO_CONFIGS, ACERVO_QUADRO, ACERVO_VIDEO, CENA_BASE, CONFIGS_CENA, PRANCHAS, REGRAS_CENA, REGRAS_MOVIMENTO } from "@/lib/sistema/acervo";

const frase = "tera-voz font-univers font-light tracking-[-0.022em] [text-wrap:balance]";
const rotulo = "font-univers text-[12px] uppercase tracking-[0.14em] text-branco/65 md:text-[13px]";

function Linhas({ linhas }: { linhas: string[][] }) {
  return (
    <div className="border-b border-white/10">
      {linhas.map((l, k) => (
        <Revela key={l[0]} atraso={k * 50}>
          <div className={`grid gap-x-6 gap-y-1 border-t border-white/10 py-3.5 ${l.length > 2 ? "grid-cols-[110px_1fr] md:grid-cols-[150px_200px_1fr]" : "grid-cols-[110px_1fr] md:grid-cols-[150px_1fr]"}`}>
            <span className="font-univers text-[16px] font-light text-branco md:text-[18px]">{l[0]}</span>
            {l.length > 2 && <span className={`${rotulo} md:pt-1.5`}>{l[1]}</span>}
            <span className={`font-univers text-[14px] font-light leading-snug text-branco/60 md:text-[15px] ${l.length > 2 ? "col-span-2 md:col-span-1" : ""}`}>{l[l.length - 1]}</span>
          </div>
        </Revela>
      ))}
    </div>
  );
}

/* p. 23 · as regras e uma tela por prancha, com as três variantes tocando */
function Acervo() {
  return (
    <>
      <Tela num="01" rotulo="O acervo de movimento" pagina="23">
        <div className="flex w-full max-w-[1400px] flex-col gap-12 md:flex-row md:items-end md:justify-between">
          <Revela className="max-w-[460px]">
            <p className={`${frase} text-[30px] leading-[1.12] md:text-[44px]`}>Um movimento só, contínuo, sobre a matéria.</p>
            <p className="mt-8 font-univers text-[15px] font-light leading-relaxed text-branco/60">Quatro pranchas, três variantes em cada: a logo, o texto (com entrada, transição e saída), a transição de cena e a cena. Todas no fundo escuro, em 16:9 e 9:16.</p>
          </Revela>
          <div className="w-full md:max-w-[760px]"><Linhas linhas={REGRAS_MOVIMENTO} /></div>
        </div>
      </Tela>
      {PRANCHAS.map(P => (
        <Tela key={P.id} num={String(P.n + 1).padStart(2, "0")} rotulo={`O acervo · ${P.nome}`} pagina="23">
          <div className="w-full max-w-[1500px]">
            <Revela><p className="max-w-[760px] font-univers text-[15px] font-light leading-relaxed text-branco/60 md:text-[17px]">{P.sobre}</p></Revela>
            <div className="mt-8 grid gap-8 md:grid-cols-3 md:gap-6">
              {P.vars.map((V, k) => (
                <Revela key={V.id} atraso={k * 120}>
                  <div className="grid grid-cols-[16fr_5.06fr] items-start gap-2">
                    <VideoVisivel src={`${ACERVO_VIDEO}${V.id}_16x9.mp4`} cartaz={`${ACERVO_QUADRO}${V.id}_16x9.jpg`} className="block h-auto w-full" />
                    <VideoVisivel src={`${ACERVO_VIDEO}${V.id}_9x16.mp4`} cartaz={`${ACERVO_QUADRO}${V.id}_9x16.jpg`} className="block h-auto w-full" />
                  </div>
                  <p className="mt-4 font-univers text-[18px] font-light"><span className="text-branco/50">{P.n}{V.letra} · </span>{V.nome} <span className="text-[14px] text-branco/45">· {V.dur}</span></p>
                  <p className="mt-1 font-univers text-[14px] font-light leading-snug text-branco/60 md:text-[15px]">{V.sobre}</p>
                </Revela>
              ))}
            </div>
          </div>
        </Tela>
      ))}
    </>
  );
}

/* p. 25 · a cena da Matéria: as três câmeras, as regras de geração e as configurações */
export function TelaCenaMateria() {
  const cenas = PRANCHAS.find(P => P.id === "cena")!.vars;
  return (
    <>
      <Tela rotulo="Direção de imagem · a cena da Matéria" pagina="25">
        <div className="w-full max-w-[1500px]">
          <div className="grid gap-6 md:grid-cols-3">
            {cenas.map((V, k) => (
              <Revela key={V.id} atraso={k * 120}>
                <VideoVisivel src={`${ACERVO_VIDEO}${V.id}_16x9.mp4`} cartaz={`${ACERVO_QUADRO}${V.id}_16x9.jpg`} className="block h-auto w-full" />
                <p className="mt-4 font-univers text-[18px] font-light">{V.nome}</p>
                <p className="mt-1 font-univers text-[14px] font-light leading-snug text-branco/60 md:text-[15px]">{V.sobre}</p>
              </Revela>
            ))}
          </div>
          <div className="mt-12"><Linhas linhas={REGRAS_CENA} /></div>
        </div>
      </Tela>
      <Tela rotulo="Direção de imagem · gerar a cena" pagina="25">
        <div className="flex w-full max-w-[1400px] flex-col gap-12 md:flex-row md:justify-between">
          <Revela className="max-w-[460px]">
            <p className={`${frase} text-[30px] leading-[1.12] md:text-[40px]`}>Cada cena guarda a base, a variação, a câmera e o movimento.</p>
            <p className="mt-8 font-univers text-[15px] font-light leading-relaxed text-branco/60">Os arquivos reabrem a cena na Matéria, quadro-chave por quadro-chave. Para uma cena nova, parta da base e mude só a câmera: a lente, o giro e a altura.</p>
            <a href={CENA_BASE.abrir} target="_blank" rel="noreferrer" className="mt-8 inline-block font-univers text-[13px] uppercase tracking-[0.14em] text-branco/70 underline decoration-white/25 underline-offset-[10px] hover:text-branco">Abrir a base na Matéria ↗</a>
          </Revela>
          <div className="w-full border-b border-white/10 md:max-w-[760px]">
            {CONFIGS_CENA.map(([arq, sobre], k) => (
              <Revela key={arq} atraso={k * 40}>
                <a href={`${ACERVO_CONFIGS}${arq}`} download className="grid grid-cols-1 gap-1 border-t border-white/10 py-3 md:grid-cols-[300px_1fr] md:gap-6">
                  <span className="font-univers text-[15px] text-branco underline decoration-white/20 underline-offset-4">{arq}</span>
                  <span className="font-univers text-[14px] font-light leading-snug text-branco/60">{sobre}</span>
                </a>
              </Revela>
            ))}
          </div>
        </div>
      </Tela>
    </>
  );
}

export const TELAS_ACERVO: Record<string, () => React.ReactNode> = {
  "23": () => <Acervo />,
};
