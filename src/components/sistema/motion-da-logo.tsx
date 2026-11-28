"use client";

/* O motion da logo: uma ferramenta só, estável, com uma barra só. O que
   desenvolvemos para o nome se mover vira três modos de um mesmo palco:

     Areia   os grãos caem e enchem a logo (public/areia, em modo palco)
     Câmera  a logo no espaço 3D, nas seis entradas (assinatura/espaco.js do
             laboratório, desenhada aqui mesmo); arrastar muda o ponto de vista
     Vetor   a malha corre dentro das letras e cada filme é uma regra de
             passagem (motor da marca, em modo palco)

   As escolhas são as mesmas em todos os modos, numa camada só:
   o movimento, a logo (vertical ou horizontal), o formato (16:9, 9:16, 1:1,
   4:5), recomeçar, gravar o vídeo de um ciclo inteiro e a tela cheia.
   Tudo com a logo oficial de 23/11, e todo movimento termina nela.
   A Areia e o Vetor são as ferramentas sem a interface delas, comandadas
   por mensagens do mesmo domínio; nada leva para fora. */

import { useCallback, useEffect, useRef, useState } from "react";

type Modo = "areia" | "camera" | "vetor";
type Versao = "vertical" | "horizontal";
const MODOS: { id: Modo; nome: string; faz: string; movs: [string, string][] }[] = [
  { id: "areia", nome: "Areia", faz: "Os grãos caem e enchem a logo. Arraste para girar.",
    movs: [["plasma", "Plasma"], ["subsolo", "Subsolo"], ["cal", "Cal"]] },
  { id: "camera", nome: "Câmera", faz: "A logo no espaço, vista por uma câmera. Arraste para mudar o ponto de vista; dois cliques voltam.",
    movs: [["chapas", "Chapas"], ["materia", "Matéria"], ["aparecimento", "Aparecimento"], ["tipografica", "Tipográfica"], ["luz", "Luz"], ["camera", "Câmera"]] },
  { id: "vetor", nome: "Vetor", faz: "A malha corre dentro das letras; cada filme é uma regra de passagem.",
    movs: [["01-engrossa", "Engrossa"], ["02-linha", "Linha"], ["03-corte", "Corte"], ["04-respira", "Respira"], ["05-casa-a-casa", "Casa a casa"], ["06-preenchimento", "Preenchimento"], ["07-levanta", "Levanta"], ["08-perspectiva", "Perspectiva"]] },
];
const FORMATOS: [string, number][] = [["16:9", 16 / 9], ["9:16", 9 / 16], ["1:1", 1], ["4:5", 4 / 5]];
// o tamanho do vídeo gravado, em pixels: o palco desenha nesse tamanho enquanto grava
const TAMANHO: Record<string, [number, number]> = { "16:9": [1920, 1080], "9:16": [1080, 1920], "1:1": [1080, 1080], "4:5": [1080, 1350] };
const AREIA_CICLO_MS = 14000; // encher, ficar cheia 6 s e recomeçar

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
type Controle = { recomecar: () => void; duracao: () => number };

function PalcoCamera({ versao, mov, recomeco, aoPronto }: { versao: Versao; mov: string; recomeco: number; aoPronto: (c: Controle) => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const ctl = useRef<Controle | null>(null);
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
      let t0 = performance.now();
      const passo = () => {
        cancelAnimationFrame(q);
        if (!vivo || !visivel) return;
        // o tamanho de layout (sem a escala da gravação): na gravação ele já é o do vídeo
        const d = c.clientWidth >= 1000 ? 1 : Math.min(2, window.devicePixelRatio || 1);
        const w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d);
        if (w && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; }
        const ms = reduz ? cena.entrada : (performance.now() - t0) % cena.total;
        E.quadro(cena, ctx, ms, c.width, c.height, CORES, novoCanvas, {});
        q = requestAnimationFrame(passo);
      };
      ctl.current = { recomecar: () => { t0 = performance.now(); }, duracao: () => cena.total };
      aoPronto(ctl.current);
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
  }, [versao, mov, aoPronto]);
  useEffect(() => { if (recomeco) ctl.current?.recomecar(); }, [recomeco]);
  return <canvas ref={cv} className="absolute inset-0 block h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" role="img" aria-label={`A logo oficial em movimento: ${mov}`} />;
}

/* ------------------------------------- a areia e o vetor, em modo palco */
function PalcoQuadro({ src, msg, quadro }: { src: string; msg: Record<string, unknown>; quadro: React.RefObject<HTMLIFrameElement | null> }) {
  const [inicial] = useState(src);              // o endereço só na primeira vez; depois, mensagens
  const chave = JSON.stringify(msg);           // a mensagem só sai quando muda de fato
  const mandar = useCallback(() => { quadro.current?.contentWindow?.postMessage({ tipo: "tera-palco", ...JSON.parse(chave) }, window.location.origin); }, [chave, quadro]);
  useEffect(() => { mandar(); }, [mandar]);
  return <iframe ref={quadro} src={inicial} onLoad={mandar} title="Motion da logo" className="absolute inset-0 block h-full w-full border-0" />;
}

/* ------------------------------------------------- gravar um ciclo inteiro */
const TIPOS = ["video/mp4;codecs=avc1.640028", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
async function gravarCanvas(c: HTMLCanvasElement, ms: number, nome: string, aoTempo: (s: number) => void) {
  const tipo = TIPOS.find(t => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t));
  if (!tipo) throw new Error("Este navegador não grava vídeo.");
  const rec = new MediaRecorder(c.captureStream(30), { mimeType: tipo, videoBitsPerSecond: 16_000_000 });
  const partes: Blob[] = [];
  rec.ondataavailable = e => { if (e.data.size) partes.push(e.data); };
  const fim = new Promise(r => { rec.onstop = r; });
  rec.start(250);
  const t0 = performance.now();
  await new Promise<void>(r => { const tique = () => { const s = performance.now() - t0; aoTempo(Math.max(0, Math.ceil((ms - s) / 1000))); if (s >= ms) r(); else setTimeout(tique, 200); }; tique(); });
  rec.stop(); await fim;
  const ext = tipo.startsWith("video/mp4") ? "mp4" : "webm";
  const url = URL.createObjectURL(new Blob(partes, { type: tipo.split(";")[0] }));
  Object.assign(document.createElement("a"), { href: url, download: `${nome}.${ext}` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
// o canvas que desenha dentro do quadro: o maior dele
const canvasDo = (f: HTMLIFrameElement | null) => {
  const cs = [...(f?.contentDocument?.querySelectorAll("canvas") ?? [])];
  return cs.sort((a, b) => b.width * b.height - a.width * a.height)[0] ?? null;
};

/* -------------------------------------------------------- a ferramenta */
export function FerramentaMotion() {
  const raiz = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const quadro = useRef<HTMLIFrameElement>(null);
  const camera = useRef<Controle | null>(null);
  const [modo, setModo] = useState<Modo>("camera");
  const [versao, setVersao] = useState<Versao>("vertical");
  const [movs, setMovs] = useState<Record<Modo, string>>({ areia: "plasma", camera: "chapas", vetor: "03-corte" });
  const [formato, setFormato] = useState("16:9");
  const [recomeco, setRecomeco] = useState(0);
  const [perto, setPerto] = useState(false);
  const [cheia, setCheia] = useState(false);
  const [caixa, setCaixa] = useState({ w: 0, h: 0 });
  const [gravando, setGravando] = useState<number | null>(null);
  const [aviso, setAviso] = useState("");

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
  // o formato: a maior caixa na proporção escolhida que cabe no palco
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const r = FORMATOS.find(f => f[0] === formato)![1];
    const medir = () => {
      const W = el.clientWidth - 32, H = el.clientHeight - 32;
      const w = Math.min(W, H * r);
      setCaixa({ w: Math.round(w), h: Math.round(w / r) });
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [formato, cheia]);

  const m = MODOS.find(x => x.id === modo)!;
  const mov = movs[modo];
  const ocupado = gravando !== null;
  const T = TAMANHO[formato];
  const recomecar = () => setRecomeco(r => r + 1);
  const aoPronto = useCallback((c: Controle) => { camera.current = c; }, []);
  const telaCheia = () => { const el = raiz.current; if (!el) return; if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen?.().catch(() => {}); };

  const gravar = async () => {
    setAviso("");
    const c = modo === "camera" ? raiz.current?.querySelector<HTMLCanvasElement>("canvas[data-palco]") ?? raiz.current?.querySelector("canvas") ?? null : canvasDo(quadro.current);
    const pal = quadro.current?.contentWindow as (Window & { PALCO?: { total: () => number } }) | null;
    const ms = modo === "camera" ? camera.current?.duracao() ?? 6000 : modo === "vetor" ? (pal?.PALCO?.total() ?? 150) * 40 : AREIA_CICLO_MS;
    if (!c) { setAviso("O palco ainda está carregando."); return; }
    setGravando(Math.ceil(ms / 1000));            // o palco passa para o tamanho do vídeo
    try {
      await new Promise(r => setTimeout(r, 700));   // as ferramentas se medem de novo
      recomecar();
      await new Promise(r => setTimeout(r, 150));   // o recomeço chega antes da primeira imagem
      const alvo = modo === "camera" ? c : canvasDo(quadro.current) ?? c;
      await gravarCanvas(alvo, ms, `tera-bradesco_motion_${modo}-${mov}_${versao}_${formato.replace(":", "x")}`, s => setGravando(s));
    } catch (e) { setAviso((e as Error).message); }
    setGravando(null);
  };

  const botao = (ativo: boolean) => `whitespace-nowrap px-1.5 py-1 transition-colors disabled:opacity-40 ${ativo ? "text-[#7fd3ff] underline decoration-[#7fd3ff]/70 underline-offset-[7px]" : "text-branco/55 hover:text-branco"}`;
  const grupo = (rotulo: string, filhos: React.ReactNode) => (
    <div className="flex flex-wrap items-center gap-x-1"><span className="mr-1.5 text-[10px] text-branco/30">{rotulo}</span>{filhos}</div>
  );

  return (
    <div ref={raiz} className={`relative flex flex-col border border-white/10 bg-[#0a0a0a] font-univers text-branco ${cheia ? "h-screen" : ""}`}>
      {/* o palco, no formato escolhido */}
      <div ref={area} className={`relative w-full overflow-hidden bg-[#050505] ${cheia ? "flex-1" : "aspect-video"}`}>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden bg-black outline outline-1 outline-white/10" style={{ width: caixa.w, height: caixa.h }}>
          <div className="absolute left-0 top-0" style={ocupado ? { width: T[0], height: T[1], transform: `scale(${caixa.w / T[0]})`, transformOrigin: "0 0" } : { width: "100%", height: "100%" }}>
          {perto && caixa.w > 0 && modo === "camera" && <PalcoCamera key={versao + mov} versao={versao} mov={mov} recomeco={recomeco} aoPronto={aoPronto} />}
          {perto && caixa.w > 0 && modo === "vetor" && <PalcoQuadro key="vetor" quadro={quadro} src={`/motor-da-marca/tera.html?palco&motion=${mov}&logo=${versao}`} msg={{ motion: mov, logo: versao, n: recomeco }} />}
          {perto && caixa.w > 0 && modo === "areia" && <PalcoQuadro key="areia" quadro={quadro} src={`/areia/index.html?palco&logo=${versao}&paleta=${mov}`} msg={{ logo: versao, paleta: mov, recomecar: recomeco ? true : undefined, n: recomeco }} />}
          </div>
        </div>
        {!perto && <p className="absolute inset-0 flex items-center justify-center text-[11px] uppercase tracking-[0.22em] text-branco/35">Motion da logo</p>}
        {ocupado && <p className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#ff6b6b]"><i className="inline-block size-2 rounded-full bg-[#ff6b6b]" />Gravando · {gravando}s</p>}
      </div>

      {/* uma barra só: as mesmas escolhas em todos os modos */}
      <div className="border-t border-white/10 px-3 py-3 text-[11px] uppercase tracking-[0.18em]">
        <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
          {grupo("Modo", MODOS.map(x => <button key={x.id} type="button" disabled={ocupado} onClick={() => setModo(x.id)} aria-pressed={modo === x.id} className={botao(modo === x.id)}>{x.nome}</button>))}
          {grupo("Movimento", m.movs.map(([id, nome]) => <button key={id} type="button" disabled={ocupado} onClick={() => { setMovs(v => ({ ...v, [modo]: id })); recomecar(); }} aria-pressed={mov === id} className={botao(mov === id)}>{nome}</button>))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-7 gap-y-2">
          {grupo("Logo", (["vertical", "horizontal"] as const).map(v => <button key={v} type="button" disabled={ocupado} onClick={() => setVersao(v)} aria-pressed={versao === v} className={botao(versao === v)}>{v}</button>))}
          {grupo("Formato", FORMATOS.map(([f]) => <button key={f} type="button" disabled={ocupado} onClick={() => setFormato(f)} aria-pressed={formato === f} className={botao(formato === f)}>{f}</button>))}
          <div className="ml-auto flex flex-wrap items-center">
            <button type="button" disabled={ocupado} onClick={recomecar} className={botao(false)}>Recomeçar</button>
            <button type="button" disabled={ocupado} onClick={gravar} className={botao(false)}>{ocupado ? `Gravando · ${gravando}s` : "Gravar vídeo"}</button>
            <button type="button" onClick={telaCheia} className={botao(false)}>{cheia ? "Sair da tela cheia" : "Tela cheia"}</button>
          </div>
        </div>
        <p className="mt-2.5 normal-case tracking-normal text-[12.5px] text-branco/40">{aviso || m.faz}</p>
      </div>
    </div>
  );
}
