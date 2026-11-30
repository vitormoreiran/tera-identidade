"use client";

/* A assinatura em pontos, acontecendo ao vivo, como no laboratório (a página
   de movimentos, comum/splats4d.js): a logo oficial vertical com um módulo de
   espessura, feita de milhões de grãos que convergem no nome, com o cinema do
   laboratório (o foco puxado, o rastro, a contraluz, o brilho, a película).
   É o mesmo código do laboratório, carregado dele (o site repassa /comum/),
   e não um vídeo: o nome acontece aqui, e depois fica para girar.

   Arrastar gira a câmera em volta do nome (no celular, só o arrasto
   horizontal: o vertical continua rolando a página); a roda rola a página;
   dois cliques fazem a entrada de novo. Sem WebGPU, entra o vídeo do mesmo
   movimento. Em screen: o preto some e fica só a luz do nome. */

import { useEffect, useRef, useState } from "react";

const VIDEO = "/media/movimento-oficial/tera-bradesco_movimento_pontos-fiadas-vertical_16x9.mp4";
/* as Fiadas, de frente: o nome se monta pelas fiadas do módulo do Téra (H/6), que
   chegam de profundidades diferentes e se fecham no plano, do centro para fora. A
   câmera só se aproxima, numa lente fechada (12°), para a logo não deformar; o
   cinema do laboratório, com a luz mais forte, porque em screen só a luz aparece */
const AJUSTES = {
  mov: "fiadas", ordem: "do-centro", forca: 0.5, entrada: 3.2, pausa: 1.4, tamanho: 1,
  luz: [-0.45, 0.55, 0.7], ambiente: 0.6 - 0.55 * 0.45, fundo: "preto", lente: 12, percurso: "aproxima", mao: false,
  abertura: 0.1, foco: "puxado", obturador: 2 / 30, contraluz: 1.2, brilho: 0.9, pelicula: 1,
};
const ANGULO = { az: 0, el: 0 };

type Palco = { P: Record<string, unknown> & { az: number; el: number; dist: number; mira: number[] }; carregar: (d: unknown) => void; desenhar: (t: number) => void };

export function AssinaturaViva({ className = "" }: { className?: string }) {
  const caixa = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const [modo, setModo] = useState<"preparando" | "vivo" | "video">("preparando");

  useEffect(() => {
    const el = caixa.current, cv = tela.current;
    if (!el || !cv) return;
    let vivo = true, quadro = 0, visivel = true;
    const limpar: (() => void)[] = [];

    (async () => {
      // o código do laboratório, como ele está publicado
      const imp = (u: string) => import(/* webpackIgnore: true */ u);
      const [{ palco, pontosDe }, { layOficial }] = await Promise.all([imp("/comum/splats4d.js"), imp("/comum/oficial.js")]);
      const S: Palco = await palco(cv);
      const lay = await layOficial("vertical");
      if (!vivo) return;
      // os grãos: 2 milhões (1 no celular), um módulo de espessura
      const n = Math.min(el.clientWidth, el.clientHeight) < 600 ? 1_000_000 : 2_000_000;
      S.carregar(pontosDe(lay, { n, H: lay.H, espessura: lay.H / 6 }));
      Object.assign(S.P, AJUSTES, { az: ANGULO.az, el: ANGULO.el, dist: 1, mira: [0, 0, 0] });
      if (!vivo) return;
      setModo("vivo");

      // o tamanho: o do palco na tela, até 2× a densidade
      const medir = () => {
        const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
        cv.width = Math.max(1, Math.round(r.width * d)); cv.height = Math.max(1, Math.round(r.height * d));
      };
      medir();
      const ro = new ResizeObserver(medir); ro.observe(cv); limpar.push(() => ro.disconnect());

      // a câmera segue um alvo, com suavidade (como no laboratório)
      const alvo = { ...ANGULO };
      const seguir = () => {
        const ir = (a: number, b: number) => (Math.abs(b - a) < 1e-3 ? b : a + (b - a) * 0.22);
        S.P.az = ir(S.P.az, alvo.az); S.P.el = ir(S.P.el, alvo.el);
      };

      // o tempo: a entrada uma vez; depois o nome fica, no meio da pausa
      const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const fim = AJUSTES.entrada + AJUSTES.pausa * 0.5;
      let t0 = performance.now();
      const desenhar = () => {
        cancelAnimationFrame(quadro);
        if (!vivo || !visivel) return;
        seguir();
        const t = reduz ? fim : Math.min(fim, (performance.now() - t0) / 1000);
        S.desenhar(t);
        quadro = requestAnimationFrame(desenhar);
      };
      desenhar();
      const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) desenhar(); });
      io.observe(el); limpar.push(() => io.disconnect());

      // arrastar gira (a largura do palco é meia volta); dois cliques, de novo
      let arrasto: { x: number; y: number } | null = null;
      const baixo = (e: PointerEvent) => { arrasto = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; };
      const move = (e: PointerEvent) => {
        if (!arrasto) return;
        const r = cv.getBoundingClientRect(), dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y;
        arrasto = { x: e.clientX, y: e.clientY };
        alvo.az -= dx / r.width * 180;
        alvo.el = Math.max(-80, Math.min(80, alvo.el + dy / r.height * 90));
      };
      const solta = () => { arrasto = null; cv.style.cursor = "grab"; };
      const deNovo = () => { t0 = performance.now(); alvo.az = ANGULO.az; alvo.el = ANGULO.el; };
      cv.addEventListener("pointerdown", baixo); cv.addEventListener("pointermove", move);
      cv.addEventListener("pointerup", solta); cv.addEventListener("pointercancel", solta);
      cv.addEventListener("dblclick", deNovo);
      limpar.push(() => {
        cv.removeEventListener("pointerdown", baixo); cv.removeEventListener("pointermove", move);
        cv.removeEventListener("pointerup", solta); cv.removeEventListener("pointercancel", solta);
        cv.removeEventListener("dblclick", deNovo);
      });
    })().catch(() => { if (vivo) setModo("video"); });

    return () => { vivo = false; cancelAnimationFrame(quadro); limpar.forEach(f => f()); };
  }, []);

  return (
    <div ref={caixa} className={`relative ${className}`}>
      <canvas ref={tela} aria-label="A assinatura Téra Bradesco em pontos, em 3D"
              className={`block h-full w-full touch-pan-y mix-blend-screen transition-opacity duration-700 ${modo === "vivo" ? "cursor-grab opacity-100" : "opacity-0"}`} />
      {modo === "video" && (
        <video src={VIDEO} autoPlay muted playsInline className="absolute inset-0 h-full w-full object-contain mix-blend-screen" />
      )}
    </div>
  );
}
