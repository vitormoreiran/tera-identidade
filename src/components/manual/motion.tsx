"use client";

/* O motion da logo: uma ferramenta só, junto da apresentação da logo, com o
   que desenvolvemos para o nome se mover, em três modos:

     Areia   os grãos caem e enchem a logo (public/areia, na placa de vídeo)
     Câmera  a logo no espaço 3D, vista por uma câmera: as seis entradas do
             laboratório (assinatura/espaco.js); arrastar muda o ponto de vista
     Vetor   a malha de módulos corre dentro das letras e cada filme é uma
             regra de passagem (motor-da-marca, sobre a logo oficial)

   Um palco cheio e uma barra só embaixo: o modo, a logo (vertical ou
   horizontal), o movimento do modo e o tempo; tela cheia. Tudo com a logo
   oficial, e todo movimento termina nela. A Câmera é desenhada aqui mesmo,
   com o código do laboratório; a Areia e o Vetor são as ferramentas no modo
   palco (sem a interface delas), comandadas por mensagens. */

import { useCallback, useEffect, useRef, useState } from "react";

type Modo = "areia" | "camera" | "vetor";
type Versao = "vertical" | "horizontal";
const MODOS: [Modo, string, string][] = [
  ["areia", "Areia", "Os grãos caem e enchem a logo."],
  ["camera", "Câmera", "A logo no espaço: arraste para mudar o ponto de vista."],
  ["vetor", "Vetor", "A malha corre dentro das letras; cada filme é uma regra de passagem."],
];
const CAMERA: [string, string][] = [["chapas", "Chapas"], ["materia", "Matéria"], ["aparecimento", "Aparecimento"], ["tipografica", "Tipográfica"], ["luz", "Luz"], ["camera", "Câmera"]];
const VETOR: [string, string][] = [["01-engrossa", "Engrossa"], ["02-linha", "Linha"], ["03-corte", "Corte"], ["04-respira", "Respira"], ["05-casa-a-casa", "Casa a casa"], ["06-preenchimento", "Preenchimento"], ["07-levanta", "Levanta"], ["08-perspectiva", "Perspectiva"]];
const AREIA: [string, string][] = [["plasma", "Plasma"], ["subsolo", "Subsolo"], ["cal", "Cal"]];

/* ------------------------------------------------------------ a câmera */
const PADRAO = { az: 30, el: 18, lente: 35 };
const TEMPO = { entrada: 2400, pausa: 1400 };
const CORES = { fundo: "#000000", tinta: "#ffffff", tintaB: () => null };
const novoCanvas = (w: number, h: number) => Object.assign(document.createElement("canvas"), { width: w, height: h });
const imp = (u: string) => import(/* webpackIgnore: true */ u);
type Cena = { total: number; entrada: number };
type Espaco = { criarCena: (lay: unknown, o: Record<string, unknown>) => Cena; quadro: (c: Cena, x: CanvasRenderingContext2D, ms: number, w: number, h: number, cores: unknown, novo: typeof novoCanvas, o: unknown) => void; layOficial: (v: string) => Promise<{ H: number; W: number }> };
let espaco: Promise<Espaco> | null = null;
const carregarEspaco = () => (espaco ??= Promise.all([imp("/assinatura/espaco.js"), imp("/comum/oficial.js")]).then(([e, o]) => ({ criarCena: e.criarCena, quadro: e.quadro, layOficial: o.layOficial })));

function PalcoCamera({ versao, mov, tocando, recomeco }: { versao: Versao; mov: string; tocando: boolean; recomeco: number }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    let vivo = true, q = 0, visivel = true;
    const limpar: (() => void)[] = [];
    (async () => {
      const E = await carregarEspaco();
      const lay = await E.layOficial(versao);
      if (!vivo) return;
      const ang = { ...PADRAO };
      let cena = E.criarCena(lay, { H: lay.H, W: lay.W, mov, novoCanvas, ...TEMPO, ...ang });
      const ctx = c.getContext("2d")!;
      const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let t0 = performance.now(), parado = 0;
      setPronto(true);
      const passo = () => {
        cancelAnimationFrame(q);
        if (!vivo || !visivel) return;
        const r = c.getBoundingClientRect(), d = Math.min(1.5, window.devicePixelRatio || 1);
        const w = Math.round(r.width * d), h = Math.round(r.height * d);
        if (w && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; }
        const ms = reduz ? cena.entrada : estado.tocando ? (performance.now() - t0) % cena.total : parado;
        if (estado.tocando) parado = ms;
        E.quadro(cena, ctx, ms, c.width, c.height, CORES, novoCanvas, {});
        q = requestAnimationFrame(passo);
      };
      const estado = { tocando: true };
      (c as unknown as { _ctl: unknown })._ctl = {
        tocar: (v: boolean) => { if (v && !estado.tocando) t0 = performance.now() - parado; estado.tocando = v; },
        recomecar: () => { t0 = performance.now(); parado = 0; },
      };
      passo();
      const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) passo(); });
      io.observe(c); limpar.push(() => io.disconnect());
      // arrastar gira a câmera em volta do nome; a cena se refaz com o ângulo novo
      let arrasto: { x: number; y: number } | null = null, pendente = 0;
      const refazer = () => { cancelAnimationFrame(pendente); pendente = requestAnimationFrame(() => { cena = E.criarCena(lay, { H: lay.H, W: lay.W, mov, novoCanvas, ...TEMPO, ...ang }); }); };
      const baixo = (e: PointerEvent) => { arrasto = { x: e.clientX, y: e.clientY }; c.setPointerCapture(e.pointerId); };
      const move = (e: PointerEvent) => {
        if (!arrasto) return;
        const r = c.getBoundingClientRect();
        ang.az = Math.max(-75, Math.min(75, ang.az - (e.clientX - arrasto.x) / r.width * 120));
        ang.el = Math.max(-40, Math.min(60, ang.el + (e.clientY - arrasto.y) / r.height * 80));
        arrasto = { x: e.clientX, y: e.clientY };
        refazer();
      };
      const solta = () => { arrasto = null; };
      const dois = () => { Object.assign(ang, PADRAO); refazer(); t0 = performance.now(); };
      c.addEventListener("pointerdown", baixo); c.addEventListener("pointermove", move);
      c.addEventListener("pointerup", solta); c.addEventListener("pointercancel", solta); c.addEventListener("dblclick", dois);
      limpar.push(() => { c.removeEventListener("pointerdown", baixo); c.removeEventListener("pointermove", move); c.removeEventListener("pointerup", solta); c.removeEventListener("pointercancel", solta); c.removeEventListener("dblclick", dois); });
    })();
    return () => { vivo = false; cancelAnimationFrame(q); limpar.forEach(f => f()); };
  }, [versao, mov]);
  // tocar, pausar e recomeçar, sem refazer a cena
  useEffect(() => { (cv.current as unknown as { _ctl?: { tocar: (v: boolean) => void } })?._ctl?.tocar(tocando); }, [tocando, pronto]);
  useEffect(() => { if (recomeco) (cv.current as unknown as { _ctl?: { recomecar: () => void } })?._ctl?.recomecar(); }, [recomeco]);
  return <canvas ref={cv} className="absolute inset-0 block h-full w-full cursor-grab touch-pan-y" role="img" aria-label={`A logo oficial em movimento: ${mov}`} />;
}

/* ------------------------------------- a areia e o vetor, em modo palco */
function PalcoQuadro({ src, msg }: { src: string; msg: Record<string, unknown> }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [inicial] = useState(src);              // o endereço só na primeira vez; depois, mensagens
  const chave = JSON.stringify(msg);           // a mensagem só sai quando muda de fato
  const mandar = useCallback(() => { ref.current?.contentWindow?.postMessage({ tipo: "tera-palco", ...JSON.parse(chave) }, window.location.origin); }, [chave]);
  useEffect(() => { mandar(); }, [mandar]);
  return <iframe ref={ref} src={inicial} onLoad={mandar} title="Motion da logo" className="absolute inset-0 block h-full w-full border-0" allow="fullscreen" />;
}

/* -------------------------------------------------------- a ferramenta */
export function FerramentaMotion() {
  const raiz = useRef<HTMLDivElement>(null);
  const [modo, setModo] = useState<Modo>("camera");
  const [versao, setVersao] = useState<Versao>("vertical");
  const [cam, setCam] = useState("chapas");
  const [vet, setVet] = useState("03-corte");
  const [paleta, setPaleta] = useState("plasma");
  const [tocando, setTocando] = useState(true);
  const [recomeco, setRecomeco] = useState(0);
  const [perto, setPerto] = useState(false);
  const [cheia, setCheia] = useState(false);
  useEffect(() => {
    const f = () => setCheia(document.fullscreenElement === raiz.current);
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);

  // a ferramenta só acorda quando chega perto: dois dos modos usam a placa de vídeo
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPerto(true); io.disconnect(); } }, { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const lista = modo === "camera" ? CAMERA : modo === "vetor" ? VETOR : AREIA;
  const atual = modo === "camera" ? cam : modo === "vetor" ? vet : paleta;
  const escolher = (id: string) => (modo === "camera" ? setCam(id) : modo === "vetor" ? setVet(id) : setPaleta(id));
  const telaCheia = () => { const el = raiz.current; if (!el) return; if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen?.().catch(() => {}); };
  const recomecar = () => setRecomeco(r => r + 1);

  const vetorMsg = { motion: vet, logo: versao };
  const areiaMsg = { logo: versao, paleta };
  const botao = (ativo: boolean) => `whitespace-nowrap px-1.5 py-1 transition-colors ${ativo ? "text-[#7fd3ff] underline decoration-[#7fd3ff]/70 underline-offset-[7px]" : "text-branco/50 hover:text-branco"}`;

  return (
    <div ref={raiz} className={`relative bg-[#0a0a0a] font-univers text-branco ${cheia ? "flex h-screen flex-col" : ""}`}>
      {/* a linha de cima: o nome da ferramenta, os modos e o que está tocando */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-white/10 px-4 py-3 text-[11px] uppercase tracking-[0.2em]">
        <span className="text-branco/90">Motion da logo</span>
        <nav aria-label="Os modos" className="flex gap-3 md:mx-auto">
          {MODOS.map(([id, nome]) => <button key={id} type="button" onClick={() => setModo(id)} aria-pressed={modo === id} className={botao(modo === id)}>{nome}</button>)}
        </nav>
        <span className="hidden text-branco/40 md:inline">{MODOS.find(m => m[0] === modo)![2]}</span>
      </div>

      {/* o palco */}
      <div className={`relative w-full overflow-hidden bg-black ${cheia ? "flex-1" : "aspect-video"}`}>
        {perto && modo === "camera" && <PalcoCamera key={versao + cam} versao={versao} mov={cam} tocando={tocando} recomeco={recomeco} />}
        {perto && modo === "vetor" && <PalcoQuadro key="vetor" src={`/motor-da-marca/tera.html?palco&motion=${vet}&logo=${versao}`} msg={{ ...vetorMsg, recomecar: recomeco || undefined }} />}
        {perto && modo === "areia" && <PalcoQuadro key="areia" src={`/areia/index.html?palco&logo=${versao}&paleta=${paleta}`} msg={{ ...areiaMsg, recomecar: recomeco ? true : undefined }} />}
        {!perto && <p className="absolute inset-0 flex items-center justify-center text-[11px] uppercase tracking-[0.22em] text-branco/35">Motion da logo</p>}
      </div>

      {/* a barra de baixo: a logo, o movimento do modo, o tempo e a tela cheia */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 px-3 py-3 text-[11px] uppercase tracking-[0.18em]">
        <div className="flex">{(["vertical", "horizontal"] as const).map(v => <button key={v} type="button" onClick={() => setVersao(v)} aria-pressed={versao === v} className={botao(versao === v)}>{v}</button>)}</div>
        <div className="flex flex-wrap">{lista.map(([id, nome]) => <button key={id} type="button" onClick={() => { escolher(id); recomecar(); }} aria-pressed={atual === id} className={botao(atual === id)}>{nome}</button>)}</div>
        <div className="ml-auto flex">
          {modo === "camera" && <button type="button" onClick={() => setTocando(t => !t)} className={botao(false)}>{tocando ? "Pausa" : "Tocar"}</button>}
          <button type="button" onClick={recomecar} className={botao(false)}>Recomeçar</button>
          <button type="button" onClick={telaCheia} className={botao(false)}>{cheia ? "Sair da tela cheia" : "Tela cheia"}</button>
        </div>
      </div>
    </div>
  );
}
