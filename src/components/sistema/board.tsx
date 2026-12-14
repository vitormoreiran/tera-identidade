"use client";

/* O board (11/12): as peças lado a lado, cada uma inteira, na proporção do arquivo (sem corte), em fileiras da
   mesma altura. Com vídeo, toca; sem vídeo, a imagem. Usado nos mockups (p. 29) e na história dos posts (p. 35).
   Uma fileira ocupa a largura toda; com `base`, ocupa só a parte dela (soma das proporções / base) e fica na
   altura de uma fileira cheia com aquela soma, no centro. */

import { Revela } from "./leitura";
import { VideoVisivel } from "./linha";

export type PecaBoard = { src: string; r: number; video?: boolean; nome?: string };   // src sem extensão: .mp4 e .jpg
export type FileiraBoard = { itens: PecaBoard[]; base?: number };

export function Board({ fileiras }: { fileiras: FileiraBoard[] }) {
  return (
    <div className="flex w-full flex-col gap-6">
      {fileiras.map((f, i) => {
        const soma = f.itens.reduce((s, p) => s + p.r, 0);
        return (
          <div key={i} className="mx-auto grid grid-cols-2 gap-4 md:flex md:gap-6" style={{ width: `${(100 * soma) / (f.base ?? soma)}%` }}>
            {f.itens.map((p, k) => (
              <div key={p.src} className="min-w-0" style={{ flex: `${p.r} 1 0` }}>
                <Revela atraso={k * 90}>
                  <div className="outline outline-1 -outline-offset-1 outline-white/10" style={{ aspectRatio: String(p.r) }}>
                    {p.video
                      ? <VideoVisivel src={`${p.src}.mp4`} cartaz={`${p.src}.jpg`} className="block h-full w-full object-cover" />
                      // eslint-disable-next-line @next/next/no-img-element
                      : <img src={`${p.src}.jpg`} alt={p.nome ?? ""} loading="lazy" className="block h-full w-full object-cover" />}
                  </div>
                </Revela>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
