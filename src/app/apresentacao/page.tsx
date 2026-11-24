"use client";

import { Fragment, useState } from "react";
import { ReactLenis, type LenisRef } from "lenis/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { LABEL } from "@/lib/deck";
import { SECOES, ORDEM_APRESENTACAO } from "@/components/deck/secoes";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* ================================================================
   TÉRA  -  APRESENTAÇÃO DE IDENTIDADE VISUAL (Entregas 1 e 2)
   As seções moram em src/components/deck/secoes.tsx e os blocos de layout
   em src/components/deck/blocos.tsx; as áreas do sistema da marca usam as
   mesmas peças. Aqui ficam só o deck inteiro, o empilhamento e o atalho.
================================================================ */

export default function Page() {
  const lenisRef = useRef<LenisRef>(null);
  const mainRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // Sincroniza o smooth-scroll do Lenis com o ScrollTrigger do GSAP.
      const lenis = lenisRef.current?.lenis;
      if (lenis) lenis.on("scroll", ScrollTrigger.update);

      // Empilhamento (stacking): cada seção prende quando seu fim chega ao
      // fim da tela e a próxima sobe por cima. Só desktop + sem reduced-motion.
      //
      // O `pin` embrulha cada seção num `pin-spacer`, ou seja, mexe no DOM que
      // o React montou. Isso só é seguro porque o StrictMode está desligado
      // (next.config.ts): com ele ligado, o duplo-mount de desenvolvimento
      // remontava a árvore por cima dos spacers e a página caía inteira em
      // `insertBefore: node is no longer a child`. Vale para dev  -  em
      // produção o React nunca monta duas vezes.
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const sections = gsap.utils.toArray<HTMLElement>(
            mainRef.current?.querySelectorAll(":scope > section") ?? [],
          );
          sections.forEach((section, i) => {
            gsap.set(section, { zIndex: i + 1 });
            if (i < sections.length - 1) {
              ScrollTrigger.create({
                trigger: section,
                start: "bottom bottom",
                end: "bottom top",
                pin: true,
                pinSpacing: false,
              });
            }
          });
          ScrollTrigger.refresh();
        },
      );

      return () => {
        if (lenis) lenis.off("scroll", ScrollTrigger.update);
        mm.revert();
      };
    },
    { scope: mainRef },
  );

  return (
    <ReactLenis root ref={lenisRef}>
      <main
        ref={mainRef}
        className="slides bg-preto px-2 py-2 text-branco selection:bg-branco selection:text-preto md:px-4 md:py-3"
      >
        {ORDEM_APRESENTACAO.map((id) => (
          <Fragment key={id}>{SECOES[id]()}</Fragment>
        ))}
      </main>

      <JumpButton lenisRef={lenisRef} />
    </ReactLenis>
  );
}

// Atalho de abertura: leva direto à capa da Entrega 02. Mora na borda direita
// (o rodapé direito é do editor) e usa o par fio/rótulo do deck em vez de virar
// um botão de produto. Some quando a primeira tela sai  -  é gesto de abertura,
// não barra de navegação.
//
// Estado e ScrollTriggers vivem aqui dentro de propósito. Subir o `useState`
// para o Page re-renderiza o `<main>`, e aí o React tenta reconciliar nós que o
// GSAP moveu ao prender as seções: dá `removeChild` e a árvore inteira cai. O
// botão é folha, então re-renderizar ele não toca em nenhuma seção.
function JumpButton({
  lenisRef,
}: {
  lenisRef: React.RefObject<LenisRef | null>;
}) {
  const [visivel, setVisivel] = useState(true);

  useGSAP(() => {
    ScrollTrigger.create({
      trigger: "main.slides",
      start: "top top",
      end: () => `+=${window.innerHeight * 0.6}`,
      onLeave: () => setVisivel(false),
      onEnterBack: () => setVisivel(true),
    });
  }, []);

  function saltar() {
    // Onde a capa começa no documento. Somar as alturas das seções anteriores
    // em vez de ler `getBoundingClientRect` ou o `start` do ScrollTrigger: as
    // duas leituras mudam conforme o empilhamento prende e solta seção, e o
    // salto errava telas inteiras. `offsetHeight` não é afetado por pin.
    const main = document.querySelector("main.slides");
    const capa = document.getElementById("entrega-02");
    if (!main || !capa) return;
    const secoes = Array.from(main.querySelectorAll("section"));
    const ate = secoes.indexOf(capa);
    if (ate < 0) return;
    let alvo = parseFloat(getComputedStyle(main).paddingTop) || 0;
    for (let i = 0; i < ate; i++) alvo += (secoes[i] as HTMLElement).offsetHeight;

    // Salto seco, sem animação: percorrer 40 mil px suavemente não é transição
    // que alguém leia, e durante o trajeto os pins entram e saem  -  era isso
    // que deslocava a chegada. Instantâneo, o layout nunca fica no meio.
    const lenis = lenisRef.current?.lenis;
    const ir = (y: number) => {
      if (lenis) lenis.scrollTo(y, { immediate: true });
      else window.scrollTo({ top: y, behavior: "auto" });
    };
    ir(alvo);

    // Chegando, o empilhamento se reorganiza e a capa sai do lugar por até uma
    // tela. Duas passadas de acerto no frame seguinte encostam ela no topo.
    let sobrou = 2;
    const acertar = () => {
      const desvio = capa.getBoundingClientRect().top;
      if (Math.abs(desvio) > 2) ir(window.scrollY + desvio);
      if (--sobrou > 0) requestAnimationFrame(acertar);
    };
    requestAnimationFrame(acertar);
  }

  return (
    <button
      type="button"
      onClick={saltar}
      aria-label="Ir direto para a capa da Entrega 02"
      className={`fixed bottom-24 right-0 z-50 md:bottom-auto md:top-1/2 md:-translate-y-1/2 border-y border-l border-white/15 bg-preto/85 py-5 pl-5 pr-6 transition duration-500 hover:bg-preto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none ${
        visivel ? "opacity-100" : "pointer-events-none translate-x-4 opacity-0"
      }`}
    >
      <span className="flex items-center gap-4">
        <span className="h-px w-8 bg-white/40" />
        <span className={`${LABEL} text-[11px] text-branco/80`}>Entrega 02</span>
      </span>
    </button>
  );
}
