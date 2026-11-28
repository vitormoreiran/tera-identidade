"use client";

/* O motion da logo: uma ferramenta só, com o que desenvolvemos para o nome
   se mover, em três modos, cada um com todas as funções da ferramenta dele:

     Areia   os grãos caem e enchem a logo (public/areia): a versão, a paleta,
             2D, 3D ou placa de vídeo, a câmera e a gravação
     Câmera  a logo no espaço 3D, nas seis entradas (assinatura do
             laboratório): o campo, a câmera, a luz, os tempos e o MP4
     Vetor   a malha corre dentro das letras e cada filme é uma regra de
             passagem (motor da marca): os oito filmes, a malha e o MP4

   As ferramentas abrem aqui dentro, pelo próprio site (o repasse do
   next.config); dentro de um quadro elas escondem a barra do laboratório,
   então nada leva para fora. Todas com a logo oficial. */

import { useEffect, useRef, useState } from "react";

type Modo = "areia" | "camera" | "vetor";
const MODOS: { id: Modo; nome: string; faz: string; src: string }[] = [
  { id: "areia", nome: "Areia", faz: "Os grãos caem e enchem a logo. Embaixo: a versão, a paleta, 2D, 3D ou placa de vídeo. Arrastar gira; a roda aproxima.",
    src: "/areia/index.html?paleta=plasma" },
  { id: "camera", nome: "Câmera", faz: "A logo no espaço, nas seis entradas. Ao lado: o campo, a câmera (ângulo, lente, recuo, giro), a luz, os tempos e o MP4.",
    src: "/assinatura/?modo=movimento&entrada=chapas" },
  { id: "vetor", nome: "Vetor", faz: "A malha corre dentro das letras; cada filme é uma regra de passagem. Ao lado: os oito filmes, a malha, os tempos e o MP4.",
    src: "/motor-da-marca/tera.html" },
];

export function FerramentaMotion() {
  const raiz = useRef<HTMLDivElement>(null);
  const [modo, setModo] = useState<Modo>("camera");
  const [perto, setPerto] = useState(false);
  const [cheia, setCheia] = useState(false);
  useEffect(() => {
    const f = () => setCheia(document.fullscreenElement === raiz.current);
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);

  // a ferramenta só acorda quando chega perto: os modos usam a placa de vídeo
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPerto(true); io.disconnect(); } }, { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const m = MODOS.find(x => x.id === modo)!;
  const telaCheia = () => { const el = raiz.current; if (!el) return; if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen?.().catch(() => {}); };
  const botao = (ativo: boolean) => `whitespace-nowrap px-1.5 py-1 transition-colors ${ativo ? "text-[#7fd3ff] underline decoration-[#7fd3ff]/70 underline-offset-[7px]" : "text-branco/50 hover:text-branco"}`;

  return (
    <div ref={raiz} className={`relative flex flex-col border border-white/10 bg-[#0a0a0a] font-univers text-branco ${cheia ? "h-screen" : "h-[max(640px,min(88vh,980px))]"}`}>
      {/* a linha de cima: o nome da ferramenta, os modos, o que o modo faz e a tela cheia */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-white/10 px-4 py-3 text-[11px] uppercase tracking-[0.2em]">
        <span className="text-branco/90">Motion da logo</span>
        <nav aria-label="Os modos" className="flex gap-3">
          {MODOS.map(x => <button key={x.id} type="button" onClick={() => setModo(x.id)} aria-pressed={modo === x.id} className={botao(modo === x.id)}>{x.nome}</button>)}
        </nav>
        <span className="hidden flex-1 normal-case tracking-normal text-[12.5px] text-branco/45 lg:inline">{m.faz}</span>
        <button type="button" onClick={telaCheia} className={`ml-auto ${botao(false)}`}>{cheia ? "Sair da tela cheia" : "Tela cheia"}</button>
      </div>

      {/* o palco: a ferramenta do modo, inteira */}
      <div className="relative flex-1 overflow-hidden bg-black">
        {perto
          ? <iframe key={modo} src={m.src} title={`Motion da logo · ${m.nome}`} className="absolute inset-0 block h-full w-full border-0" allow="fullscreen; clipboard-write" />
          : <p className="absolute inset-0 flex items-center justify-center text-[11px] uppercase tracking-[0.22em] text-branco/35">Motion da logo</p>}
      </div>
    </div>
  );
}
