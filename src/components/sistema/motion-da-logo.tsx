"use client";

/* O motion da logo: a ferramenta inteira, fechada, com todas as funções que
   desenvolvemos para o nome se mover, num desenho só e num painel só.

     Areia   os grãos caem e enchem a logo (public/areia)
     Pontos  a assinatura em milhões de grãos, com espessura e cinema
             (os movimentos em pontos do laboratório, estudos/2/movimentos)
     Câmera  a logo no espaço 3D, nas seis entradas (a assinatura do laboratório)
     Vetor   a malha corre dentro das letras (o motor da marca)

   Cada modo roda o motor de verdade da ferramenta dele, aqui dentro, pelo
   próprio site; a interface de cada ferramenta sai de vista e o painel daqui
   é montado a partir dos controles reais dela: o que se toca aqui toca o
   motor, então nenhuma função fica de fora e nenhuma é refeita. O painel tem
   a mesma ordem nos quatro modos: a logo (versão, movimento, formato, cor), os
   ajustes do modo, em grupos, e a saída. Embaixo do palco, o tempo (tocar,
   voltar, a linha do tempo) e gravar. A Câmera se navega arrastando (ângulo)
   e com a roda (recuo); a Areia, arrastando e com a roda. Só a logo oficial:
   o que desenha outra logo (a matriz antiga, a forma anterior, a logo
   estudada, o acento antigo) não entra no painel. */

import { useCallback, useEffect, useRef, useState } from "react";

type Modo = "areia" | "pontos" | "camera" | "vetor";
type Item = { rot: string; sel: string; esconder?: string[]; so?: string[] };
type Desc = {
  id: Modo; nome: string; faz: string; src: string;
  css: string;                                    // a interface da ferramenta sai de vista (mas segue funcionando)
  canvas: string;                                 // o canvas que desenha (o que se grava)
  topo: Item[];                                   // a logo: versão, movimento, formato, cor
  formatoProprio?: string;                        // a ferramenta tem formato próprio (data-v = "1920x1080")
  grupos: { titulo: string; sels: (string | Item)[]; esconder?: string[] }[];
  gruposAuto?: { sel: string; legenda: string; excluir?: string };  // grupos montados da própria ferramenta (a Areia, os Pontos)
  tempo: { tocar?: string; inicio?: string; linha?: string; antes?: string; depois?: string; tocando?: (rot: string) => boolean };
  saida: Item[];
  cicloMs?: number;                               // sem linha do tempo, quanto dura um ciclo para gravar
};

const FORA = "position:fixed!important;left:-14000px!important;top:0!important;";
const PALCO_CHEIO = "position:fixed!important;inset:0!important;margin:0!important;padding:0!important;border:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;display:flex!important;align-items:center!important;justify-content:center!important;background:#000!important;z-index:50!important;transform:none!important;";

const MODOS: Desc[] = [
  {
    id: "areia", nome: "Areia", faz: "Os grãos caem e enchem a logo. Arraste para girar; a roda aproxima.",
    src: "/areia/index.html?logo=vertical&paleta=plasma",
    css: `html,body{background:#000!important;overflow:hidden!important}
      .bar,.hint,.descritor,.erro{${FORA}}
      #hud{display:none!important}
      #painel{${FORA}display:block!important;width:320px!important;height:auto!important;max-height:none!important;overflow:visible!important}`,
    canvas: "canvas",
    topo: [
      { rot: "Logo", sel: "[data-forma]", esconder: ["anterior", "cliente", "evoluido", "versal"] },
      { rot: "Movimento", sel: "[data-preset]" },
      { rot: "Cor", sel: "[data-palette]" },
    ],
    grupos: [{ titulo: "Motor", sels: [{ rot: "Desenho", sel: ".versoes a" }, { rot: "Grãos", sel: "[data-perfil]" }, { rot: "Fluxo perpétuo", sel: "#rodar" }] }],
    gruposAuto: { sel: "#painel .painel__grupo", legenda: ".painel__legenda" },
    tempo: { tocar: "#pausa", inicio: "#limpar" },
    saida: [{ rot: "Imagem", sel: "#png" }],
    cicloMs: 14000,
  },
  {
    id: "pontos", nome: "Pontos", faz: "A assinatura feita de milhões de grãos, com espessura; cada grão tem um caminho no tempo. Arraste para girar; botão direito move o enquadramento; a roda aproxima.",
    src: "/estudos/2/movimentos/index.html",
    css: `html,body{background:#000!important;overflow:hidden!important}
      .t-barra,.t-abertura,.t-rodape{display:none!important}
      #painel{${FORA}width:340px!important;height:auto!important;max-height:none!important;overflow:visible!important}
      .lado-palco>*:not(#palco){${FORA}}
      #palco{${PALCO_CHEIO}aspect-ratio:auto!important}
      #palco canvas{max-width:100%!important;max-height:100%!important}`,
    canvas: "#tela",
    topo: [
      { rot: "Logo", sel: 'select[data-k="assin"]', so: ["oficial-v", "oficial-h"] },
      { rot: "Movimento", sel: '[data-ctl="mov"] .t-seg' },
      { rot: "Formato", sel: '[data-ctl="fmt"] .t-seg' },
    ],
    formatoProprio: '[data-ctl="fmt"] .t-seg',
    grupos: [],
    gruposAuto: { sel: "#painel details.grupo", legenda: "summary", excluir: '[data-ctl="assin"], [data-ctl="mov"], [data-ctl="fmt"]' },
    tempo: { tocar: "#tocar", linha: "#linha", tocando: r => /parar/i.test(r) },
    saida: [{ rot: "MP4 da ferramenta", sel: "#gravar" }],
  },
  {
    id: "camera", nome: "Câmera", faz: "A logo no espaço, vista por uma câmera. Arraste para mudar o ângulo; a roda aproxima; dois cliques voltam.",
    src: "/assinatura/?modo=movimento&entrada=chapas",
    css: `html,body{background:#000!important;overflow:hidden!important}
      .t-barra{display:none!important}
      .painel{${FORA}width:340px!important;height:auto!important;max-height:none!important;overflow:visible!important}
      .topoPalco,#v-movimento>h2,#v-movimento>.lead,#v-movimento .transporte,#v-movimento details.tecnico{${FORA}}
      #v-movimento .tela{${PALCO_CHEIO}}
      #v-movimento .tela canvas{cursor:grab}`,
    canvas: "#cv",
    topo: [
      { rot: "Logo", sel: "#versao" },
      { rot: "Movimento", sel: "#entrada" },
      { rot: "Formato", sel: "#formato" },
      { rot: "Fundo", sel: "#fundo" },
    ],
    formatoProprio: "#formato",
    grupos: [
      { titulo: "O movimento", sels: ["#ctlVariacoes", "#ctlMateria", "#ctlChapas", "#ctlTipografica", "#ctlLuzMov"] },
      { titulo: "A câmera", sels: ["#lente", "#az", "#el", "#giro", "#recuo", "#prof"] },
      { titulo: "A luz", sels: ["#luzAng", "#luzSombra", "#luzSuave"] },
      { titulo: "O tempo", sels: ["#duracao", "#pausa", "#curva", "#campo", "#densidade"] },
      { titulo: "O acabamento", sels: ["#acabamento", "#corB"] },
    ],
    tempo: { tocar: "#tocar", linha: "#tempo", tocando: r => !r.includes("▶") },
    saida: [{ rot: "Vídeo da ferramenta", sel: "#gravar" }, { rot: "Vetor do quadro", sel: "#svgBt2" }],
  },
  {
    id: "vetor", nome: "Vetor", faz: "A malha corre dentro das letras; cada filme é uma regra de passagem, que termina na logo exata.",
    src: "/motor-da-marca/tera.html?logo=vertical",
    css: `html,body{background:#000!important;overflow:hidden!important}
      .t-barra{display:none!important}
      body aside{${FORA}width:340px!important;height:auto!important;max-height:none!important;overflow:visible!important}
      .topoPalco,.cotas,.folhaSec,#previa .transporte{${FORA}}
      #previa .tela{${PALCO_CHEIO}}
      #previa .tela canvas{max-width:90%!important;max-height:84%!important;width:auto!important;height:auto!important}`,
    canvas: "#palco",
    topo: [
      { rot: "Logo", sel: "#marca", esconder: ["matriz"] },
      { rot: "Movimento", sel: "#motion" },
      { rot: "Tinta", sel: "#invertido" },
    ],
    grupos: [
      { titulo: "A passagem", sels: ["#malhaOficial", "#para", "#sub", "#prof", "#sortear", "#zerar"] },
      { titulo: "O tempo", sels: ["#de", "#campo", "#gesto", "#granularidade", "#porBatida", "#laco"] },
      { titulo: "A peça, por dentro", sels: ["#espessura", "#escala", "#giro", "#ancoragem", "#disposicao"] },
      { titulo: "O preenchimento", sels: ["#corteDe", "#cortePara"] },
      { titulo: "A fuga", sels: ["#fugaSentido", "#fugaRazao", "#fugaAte", "#relevo", "#sol", "#fugaTrama", "#fugaPasso", "#fugaDegrau"] },
      { titulo: "A luz", sels: ["#luz", "#angulo", "#abertura", "#alcance"] },
      { titulo: "A folha", sels: ["#construcao", "#moduloSaida"] },
    ],
    tempo: { tocar: "#tocar", inicio: "#inicio", linha: "#linha", antes: "#anterior", depois: "#proximo", tocando: r => !/^tocar/i.test(r) },
    saida: [{ rot: "Sequência PNG", sel: "#baixarPNG" }, { rot: "Quadros SVG", sel: "#baixarQuadros" }, { rot: "SVG do quadro", sel: "#baixarSVG" }, { rot: "Ficha para o .mov", sel: "#baixarVideo" }],
  },
];
const FORMATOS: [string, number][] = [["16:9", 16 / 9], ["9:16", 9 / 16], ["1:1", 1], ["4:5", 4 / 5]];
const TAMANHO: Record<string, [number, number]> = { "16:9": [1920, 1080], "9:16": [1080, 1920], "1:1": [1080, 1080], "4:5": [1080, 1350] };

/* ----------------------------------------------------- ler a ferramenta */
type Op = { el: HTMLElement; rot: string; dica: string; on: boolean; v: string };
type Ctl =
  | { k: "seg"; rot: string; ops: Op[] }
  | { k: "range"; rot: string; el: HTMLInputElement; valor: string }
  | { k: "select"; rot: string; el: HTMLSelectElement; ops: { v: string; rot: string; dis: boolean }[] }
  | { k: "check"; rot: string; el: HTMLInputElement }
  | { k: "acao"; rot: string; el: HTMLElement };

const txt = (x?: Element | null) => (x?.textContent ?? "").replace(/\s+/g, " ").trim();
const visivel = (el: Element) => el.getClientRects().length > 0;
const ehBotao = (e: Element) => e.tagName === "BUTTON" || e.tagName === "A";

function rotuloDe(el: Element): string {
  const doc = el.ownerDocument;
  const al = el.getAttribute("aria-label");
  if (al) return al;
  if (el.id) { const l = doc.querySelector(`label[for="${el.id}"]`); if (l) return txt(l); }
  const lb = el.getAttribute("aria-labelledby");
  if (lb) { const l = doc.getElementById(lb.split(" ")[0]); if (l) return txt(l); }
  const ctl = el.closest(".ctl, .sub");
  if (ctl) { const l = ctl.querySelector(".cab label, label, .ctl__nome, h4"); if (l && !l.contains(el)) return txt(l); }
  const p = el.previousElementSibling;
  if (p && !p.matches("input, select, button")) return txt(p.querySelector("label, span") ?? p);
  return "";
}
function valorDe(el: HTMLElement): string {
  const doc = el.ownerDocument;
  const o = (el.id && doc.querySelector(`output[for~="${el.id}"]`)) || el.closest(".ctl")?.querySelector("output, [data-val]") || el.previousElementSibling?.querySelector("output");
  return o ? txt(o) : (el as HTMLInputElement).value;
}
function opDe(b: HTMLElement): Op {
  const forte = b.querySelector("b");
  const peq = b.querySelector("small");
  let rot = forte ? txt(forte) : [...b.childNodes].filter(n => n.nodeType === 3 || (n as Element).tagName !== "SMALL").map(n => n.textContent).join("").replace(/\s+/g, " ").trim();
  if (!rot) rot = b.getAttribute("aria-label") ?? b.getAttribute("title") ?? "";
  const d = b.dataset;
  return {
    el: b, rot, dica: txt(peq) || (b.getAttribute("title") ?? ""),
    on: b.getAttribute("aria-pressed") === "true" || b.getAttribute("aria-current") === "page" || b.classList.contains("on") || b.classList.contains("ativo"),
    v: d.v ?? d.forma ?? d.palette ?? d.preset ?? d.perfil ?? b.getAttribute("href") ?? rot,
  };
}
function lerUm(el: HTMLElement, esconder: string[], rot?: string): Ctl[] {
  if (!visivel(el)) return [];
  const tag = el.tagName, tipo = (el as HTMLInputElement).type;
  if (tag === "INPUT" && tipo === "range") return [{ k: "range", rot: rot ?? rotuloDe(el), el: el as HTMLInputElement, valor: valorDe(el) }];
  if (tag === "INPUT" && tipo === "checkbox") return [{ k: "check", rot: rot ?? (txt(el.closest("label")) || rotuloDe(el)), el: el as HTMLInputElement }];
  if (tag === "SELECT") {
    const s = el as HTMLSelectElement;
    return [{ k: "select", rot: rot ?? rotuloDe(el), el: s, ops: [...s.options].filter(o => !esconder.includes(o.value)).map(o => ({ v: o.value, rot: o.text, dis: o.disabled })) }];
  }
  if (ehBotao(el)) return [{ k: "acao", rot: rot ?? (txt(el) || el.getAttribute("title") || ""), el }];
  const filhos = [...el.children].filter(c => ehBotao(c) && visivel(c)) as HTMLElement[];
  if (filhos.length >= 2 && filhos.length === [...el.children].filter(c => visivel(c) && !c.matches("i, output")).length) {
    const ops = filhos.map(opDe).filter(o => !esconder.includes(o.v));
    return ops.length ? [{ k: "seg", rot: rot ?? rotuloDe(el), ops }] : [];
  }
  // um grupo: os controles dentro dele, na ordem
  const out: Ctl[] = [];
  const pular = new Set<Element>();
  for (const d of el.querySelectorAll<HTMLElement>("*")) {
    if ([...pular].some(p => p.contains(d))) continue;
    const t = (d as HTMLInputElement).type;
    if ((d.tagName === "INPUT" && (t === "range" || t === "checkbox")) || d.tagName === "SELECT") { out.push(...lerUm(d, esconder)); continue; }
    const bs = [...d.children].filter(ehBotao);
    if (bs.length >= 2) { out.push(...lerUm(d, esconder)); pular.add(d); }
  }
  return out;
}
function ler(doc: Document, it: Item | string, esconder: string[] = []): Ctl[] {
  const sel = typeof it === "string" ? it : it.sel, rot = typeof it === "string" ? undefined : it.rot;
  const esc = [...esconder, ...(typeof it === "string" ? [] : it.esconder ?? [])];
  const so = typeof it === "string" ? undefined : it.so;
  const els = [...doc.querySelectorAll<HTMLElement>(sel)];
  if (!els.length) return [];
  if (els.length > 1 && els.every(ehBotao)) {
    const ops = els.filter(visivel).map(opDe).filter(o => !esc.includes(o.v));
    return ops.length ? [{ k: "seg", rot: rot ?? rotuloDe(els[0].parentElement!), ops }] : [];
  }
  const ctls = els.flatMap(e => lerUm(e, esc, els.length === 1 ? rot : undefined));
  return so ? ctls.map(c => c.k === "select" ? { ...c, ops: c.ops.filter(o => so.includes(o.v)) } : c.k === "seg" ? { ...c, ops: c.ops.filter(o => so.includes(o.v)) } : c) : ctls;
}

/* tocar a ferramenta: o controle de verdade, com os eventos que ela escuta */
function mudar(el: HTMLInputElement | HTMLSelectElement, v: string) {
  const W = el.ownerDocument.defaultView as (Window & typeof globalThis) | null;
  el.value = v;
  for (const t of ["input", "change"]) el.dispatchEvent(new (W?.Event ?? Event)(t, { bubbles: true }));
}

/* ------------------------------------------------- gravar um ciclo inteiro */
const TIPOS = ["video/mp4;codecs=avc1.640028", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
/* o vídeo sai sempre no tamanho do formato: o canvas que já tem esse tamanho
   (a Areia, a Câmera) se grava direto; o que não tem (o Vetor desenha no
   tamanho da passagem) entra centrado num quadro do tamanho do vídeo, sobre
   a cor do fundo dele, com a mesma folga do palco */
function quadroDoVideo(c: HTMLCanvasElement, [W, H]: [number, number]) {
  if (Math.abs(c.width - W) <= 2 && Math.abs(c.height - H) <= 2) return { fonte: c, parar: () => {} };
  const q = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const x = q.getContext("2d")!;
  x.imageSmoothingQuality = "high";
  let vivo = true;
  const passo = () => {
    if (!vivo) return;
    let fundo = "#000";
    try { const p = c.getContext("2d")?.getImageData(1, 1, 1, 1).data; if (p) fundo = `rgb(${p[0]},${p[1]},${p[2]})`; } catch {}
    x.fillStyle = fundo; x.fillRect(0, 0, W, H);
    const k = Math.min(W * 0.9 / c.width, H * 0.84 / c.height);
    const w = c.width * k, h = c.height * k;
    x.drawImage(c, (W - w) / 2, (H - h) / 2, w, h);
    requestAnimationFrame(passo);
  };
  passo();
  return { fonte: q, parar: () => { vivo = false; } };
}
async function gravarCanvas(c: HTMLCanvasElement, T: [number, number], fim: () => boolean, maxMs: number, nome: string, aoTempo: (s: number) => void) {
  const tipo = TIPOS.find(t => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t));
  if (!tipo) throw new Error("Este navegador não grava vídeo.");
  const { fonte, parar: pararQuadro } = quadroDoVideo(c, T);
  const rec = new MediaRecorder(fonte.captureStream(30), { mimeType: tipo, videoBitsPerSecond: 16_000_000 });
  const partes: Blob[] = [];
  rec.ondataavailable = e => { if (e.data.size) partes.push(e.data); };
  const parou = new Promise(r => { rec.onstop = r; });
  rec.start(250);
  const t0 = performance.now();
  await new Promise<void>(r => { const tique = () => { const s = performance.now() - t0; aoTempo(Math.round(s / 1000)); if (s >= maxMs || (s > 400 && fim())) r(); else setTimeout(tique, 50); }; tique(); });
  rec.stop(); await parou; pararQuadro();
  const ext = tipo.startsWith("video/mp4") ? "mp4" : "webm";
  const url = URL.createObjectURL(new Blob(partes, { type: tipo.split(";")[0] }));
  Object.assign(document.createElement("a"), { href: url, download: `${nome}.${ext}` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/* ------------------------------------------------------------ os controles */
const fio = "border-white/10";
const botao = (ativo: boolean) => `whitespace-nowrap rounded-[3px] border px-2 py-1 text-left transition-colors disabled:opacity-40 ${ativo ? "border-[#7fd3ff]/70 bg-[#7fd3ff]/10 text-[#bfe9ff]" : "border-white/12 text-branco/65 hover:border-white/35 hover:text-branco"}`;

function Controle({ c, mexeu }: { c: Ctl; mexeu: () => void }) {
  const [arrastando, setArrastando] = useState<string | null>(null);
  const cab = (valor?: string) => (
    <div className="mb-1.5 flex items-baseline justify-between gap-3">
      <span className="text-[11px] uppercase tracking-[0.14em] text-branco/45">{c.rot}</span>
      {valor && <span className="text-[11.5px] tabular-nums text-branco/70">{valor}</span>}
    </div>
  );
  if (c.k === "seg") return (
    <div>{c.rot && cab()}
      <div className="flex flex-wrap gap-1">
        {c.ops.map((o, i) => <button key={i} type="button" title={o.dica} aria-pressed={o.on} onClick={() => { o.el.click(); mexeu(); }} className={`${botao(o.on)} text-[12px]`}>{o.rot}</button>)}
      </div>
    </div>
  );
  if (c.k === "range") {
    const v = arrastando ?? c.el.value;
    return (
      <div>{cab(c.valor)}
        <input type="range" min={c.el.min} max={c.el.max} step={c.el.step} value={v} aria-label={c.rot}
          onChange={e => { setArrastando(e.target.value); mudar(c.el, e.target.value); mexeu(); }}
          onPointerUp={() => setArrastando(null)} onBlur={() => setArrastando(null)}
          className="block w-full accent-[#7fd3ff]" />
      </div>
    );
  }
  if (c.k === "select") return (
    <div>{cab()}
      <select value={c.el.value} onChange={e => { mudar(c.el, e.target.value); mexeu(); }} aria-label={c.rot}
        className="block w-full rounded-[3px] border border-white/15 bg-[#111] px-2 py-1.5 text-[12.5px] text-branco">
        {c.ops.map(o => <option key={o.v} value={o.v} disabled={o.dis}>{o.rot}</option>)}
      </select>
    </div>
  );
  if (c.k === "check") return (
    <label className="flex items-center gap-2 text-[12.5px] text-branco/75"><input type="checkbox" checked={c.el.checked} onChange={() => { c.el.click(); mexeu(); }} className="accent-[#7fd3ff]" />{c.rot}</label>
  );
  return <button type="button" onClick={() => { c.el.click(); mexeu(); }} className={`${botao(false)} text-[12px]`}>{c.rot}</button>;
}

function Grupo({ titulo, ctls, mexeu, aberto = false }: { titulo: string; ctls: Ctl[]; mexeu: () => void; aberto?: boolean }) {
  const [abre, setAbre] = useState(aberto);
  if (!ctls.length) return null;
  return (
    <section className={`border-t ${fio}`}>
      <button type="button" onClick={() => setAbre(a => !a)} aria-expanded={abre} className="flex w-full items-center justify-between px-4 py-3 text-left text-[11px] uppercase tracking-[0.2em] text-branco/80 hover:text-branco">
        {titulo}<span className="text-branco/35">{abre ? "−" : "+"}</span>
      </button>
      {abre && <div className="space-y-4 px-4 pb-5">{ctls.map((c, i) => <Controle key={`${titulo}${i}${c.rot}`} c={c} mexeu={mexeu} />)}</div>}
    </section>
  );
}

/* -------------------------------------------------------- a ferramenta */
export function MotionDaLogo({ className = "" }: { className?: string }) {
  const raiz = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const quadro = useRef<HTMLIFrameElement>(null);
  const [modo, setModo] = useState<Modo>("camera");
  const [doc, setDoc] = useState<Document | null>(null);
  const [, setTique] = useState(0);
  const [perto, setPerto] = useState(false);
  const [cheia, setCheia] = useState(false);
  const [formato, setFormato] = useState("16:9");
  const [caixa, setCaixa] = useState({ w: 0, h: 0 });
  const [gravando, setGravando] = useState<number | null>(null);
  const [aviso, setAviso] = useState("");
  const d = MODOS.find(m => m.id === modo)!;
  const mexeu = useCallback(() => setTique(t => t + 1), []);

  useEffect(() => {
    const f = () => setCheia(document.fullscreenElement === raiz.current);
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);
  // acorda quando chega perto: os modos usam a placa de vídeo
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPerto(true); io.disconnect(); } }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // o formato: o da ferramenta (Câmera) ou o daqui; a caixa é a maior que cabe no palco
  const formatoDaFerramenta = d.formatoProprio && doc ? [...doc.querySelectorAll<HTMLElement>(`${d.formatoProprio} button`)].find(b => b.getAttribute("aria-pressed") === "true")?.dataset.v : undefined;
  const proporcao = formatoDaFerramenta ? (([w, h]) => w / h)(formatoDaFerramenta.split("x").map(Number)) : FORMATOS.find(f => f[0] === formato)![1];
  const nomeFormato = formatoDaFerramenta ? (FORMATOS.find(f => Math.abs(f[1] - proporcao) < 0.01)?.[0] ?? formatoDaFerramenta.replace("x", ":")) : formato;
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const medir = () => {
      const W = el.clientWidth - 24, H = el.clientHeight - 24;
      const w = Math.max(0, Math.min(W, H * proporcao));
      setCaixa({ w: Math.round(w), h: Math.round(w / proporcao) });
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [proporcao, cheia]);

  // a ferramenta carregou: a interface dela sai de vista, as gavetas abrem (para os controles serem lidos)
  const aoCarregar = () => {
    const f = quadro.current, D = f?.contentDocument;
    if (!D) return;
    const s = D.createElement("style");
    s.textContent = d.css;
    D.head.appendChild(s);
    D.querySelectorAll("details").forEach(x => { x.open = true; });
    if (d.id === "camera") {
      // o palco cheio: a assinatura passa a desenhar na janela inteira (e se mede de novo)
      D.documentElement.classList.add("palco-cheio");
      D.defaultView?.dispatchEvent(new (D.defaultView as Window & typeof globalThis).Event("resize"));
      navegarCamera(D);
    }
    setDoc(D);
  };
  // a ferramenta muda sozinha (o tempo correndo, um controle que aparece): o painel acompanha
  useEffect(() => {
    if (!doc?.body) return;
    let q = 0;
    const mo = new MutationObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(mexeu); });
    mo.observe(doc.body, { subtree: true, attributes: true, childList: true, characterData: true });
    const t = setInterval(mexeu, 300);
    return () => { mo.disconnect(); clearInterval(t); cancelAnimationFrame(q); };
  }, [doc, mexeu]);

  const trocarModo = (m: Modo) => { if (m === modo) return; setDoc(null); setModo(m); };
  const telaCheia = () => { const el = raiz.current; if (!el) return; if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen?.().catch(() => {}); };
  const q1 = (sel?: string) => (sel && doc ? doc.querySelector<HTMLElement>(sel) : null);
  const tocarEl = q1(d.tempo.tocar), linhaEl = q1(d.tempo.linha) as HTMLInputElement | null;
  const tocando = tocarEl ? (d.tempo.tocando ? d.tempo.tocando(txt(tocarEl)) : tocarEl.getAttribute("aria-pressed") !== "true") : true;
  const voltar = () => { const i = q1(d.tempo.inicio); if (i) i.click(); else if (linhaEl) mudar(linhaEl, linhaEl.min || "0"); mexeu(); };

  const ocupado = gravando !== null;
  // o tamanho do vídeo: o do formato, ou, num formato só da ferramenta (2,39:1, 32:17), 1920 no lado maior
  const T: [number, number] = TAMANHO[nomeFormato] ?? (proporcao >= 1 ? [1920, Math.round(1920 / proporcao / 2) * 2] : [Math.round(1920 * proporcao / 2) * 2, 1920]);
  const gravar = async () => {
    setAviso("");
    if (!doc) { setAviso("A ferramenta ainda está carregando."); return; }
    setGravando(0);                                // o palco passa para o tamanho do vídeo
    try {
      await new Promise(r => setTimeout(r, 700));  // a ferramenta se mede de novo
      voltar();
      if (tocarEl && !(d.tempo.tocando ? d.tempo.tocando(txt(tocarEl)) : tocarEl.getAttribute("aria-pressed") !== "true")) tocarEl.click();
      await new Promise(r => setTimeout(r, 150));
      const cs = [...doc.querySelectorAll<HTMLCanvasElement>(d.canvas)].sort((a, b) => b.width * b.height - a.width * a.height);
      if (!cs[0]) throw new Error("O palco ainda não desenhou.");
      // o fim do ciclo: a linha do tempo volta ao começo (ou para no fim)
      let antes = -1, parado = 0;
      const fim = () => {
        if (!linhaEl) return false;
        const v = Number(linhaEl.value), max = Number(linhaEl.max), min = Number(linhaEl.min);
        if (v < antes || v >= min + (max - min) * 0.995) return true;
        parado = v >= max && v === antes ? parado + 1 : 0;
        antes = v;
        return parado > 12;
      };
      const m0 = ler(doc, d.topo[1])[0];
      const mov = (m0?.k === "seg" ? m0.ops.find(o => o.on)?.v : m0?.k === "select" ? m0.el.value : "") || "livre";
      await gravarCanvas(cs[0], T, fim, linhaEl ? 30_000 : d.cicloMs ?? 14_000, `tera-bradesco_motion_${modo}-${mov}_${nomeFormato.replace(":", "x")}`, s => setGravando(s));
    } catch (e) { setAviso((e as Error).message); }
    setGravando(null);
  };

  const topo = doc ? d.topo.map(it => ({ it, ctls: ler(doc, it) })) : [];
  const grupos = doc ? [
    ...d.grupos.map(g => ({ titulo: g.titulo, ctls: g.sels.flatMap(s => ler(doc, s, g.esconder)) })),
    ...(d.gruposAuto ? [...doc.querySelectorAll<HTMLElement>(d.gruposAuto.sel)].map(sec => ({
      titulo: txt(sec.querySelector(d.gruposAuto!.legenda)),
      ctls: lerUm(sec, []).filter(c => { const ex = d.gruposAuto!.excluir; const el = c.k === "seg" ? c.ops[0]?.el : c.el; return !ex || !el?.closest(ex); }),
    })) : []),
  ] : [];
  const saida = doc ? d.saida.flatMap(it => ler(doc, it)) : [];
  const passo = "rounded-[3px] border border-white/12 px-2.5 py-1 text-[12px] text-branco/75 hover:border-white/35 hover:text-branco disabled:opacity-40";

  return (
    <div ref={raiz} className={`flex flex-col overflow-hidden border ${fio} bg-[#0a0a0a] font-univers text-branco ${cheia ? "h-screen" : className}`}>
      {/* a linha de cima: o nome, os quatro modos, o que o modo faz, a tela cheia */}
      <div className={`flex flex-wrap items-center gap-x-6 gap-y-2 border-b ${fio} px-4 py-2.5`}>
        <span className="text-[11px] uppercase tracking-[0.22em] text-branco/90">Motion da logo</span>
        <nav aria-label="Os modos" className="flex gap-1">
          {MODOS.map(m => <button key={m.id} type="button" disabled={ocupado} onClick={() => trocarModo(m.id)} aria-pressed={modo === m.id} className={`${botao(modo === m.id)} px-3 text-[12.5px]`}>{m.nome}</button>)}
        </nav>
        <span className="hidden min-w-0 flex-1 truncate text-[12.5px] text-branco/45 lg:block">{d.faz}</span>
        <button type="button" onClick={telaCheia} className={`ml-auto ${botao(false)} text-[12px]`}>{cheia ? "Sair da tela cheia" : "Tela cheia"}</button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        {/* o painel: a logo, os ajustes do modo, a saída */}
        <aside aria-label="Painel" className={`min-h-0 w-full shrink-0 overflow-y-auto border-t ${fio} md:w-[300px] md:border-r md:border-t-0`}>
          {!doc && <p className="px-4 py-5 text-[12.5px] text-branco/40">Carregando {d.nome.toLowerCase()}…</p>}
          {doc && (
            <>
              <div className="space-y-4 px-4 py-4">
                {topo.flatMap(({ it, ctls }) => ctls.map((c, i) => <Controle key={`${it.sel}${i}`} c={{ ...c, rot: c.rot || it.rot }} mexeu={mexeu} />))}
                {!d.formatoProprio && (
                  <div>
                    <div className="mb-1.5 text-[11px] uppercase tracking-[0.14em] text-branco/45">Formato</div>
                    <div className="flex flex-wrap gap-1">{FORMATOS.map(([f]) => <button key={f} type="button" disabled={ocupado} onClick={() => setFormato(f)} aria-pressed={formato === f} className={`${botao(formato === f)} text-[12px]`}>{f}</button>)}</div>
                  </div>
                )}
              </div>
              {grupos.map((g, i) => <Grupo key={`${modo}${g.titulo}`} titulo={g.titulo} ctls={g.ctls} mexeu={mexeu} aberto={i === 0} />)}
              <section className={`border-t ${fio} px-4 py-4`}>
                <p className="mb-2.5 text-[11px] uppercase tracking-[0.2em] text-branco/80">Saída</p>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" disabled={ocupado} onClick={gravar} className={`${botao(true)} text-[12px]`}>{ocupado ? `Gravando · ${gravando}s` : `Gravar vídeo · ${nomeFormato}`}</button>
                  {saida.map((c, i) => <Controle key={i} c={{ ...c, rot: d.saida[i]?.rot ?? c.rot }} mexeu={mexeu} />)}
                </div>
                <p className="mt-2.5 text-[11.5px] leading-relaxed text-branco/40">Gravar vídeo grava um ciclo inteiro do palco, em {T[0]} × {T[1]}, em MP4.</p>
              </section>
            </>
          )}
        </aside>

        {/* o palco, no formato, e o tempo embaixo */}
        <div className="flex min-h-[340px] min-w-0 flex-1 flex-col">
          <div ref={area} className="relative min-h-0 flex-1 overflow-hidden bg-[#050505]">
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden bg-black outline outline-1 outline-white/10" style={{ width: caixa.w, height: caixa.h }}>
              <div className="absolute left-0 top-0" style={ocupado ? { width: T[0], height: T[1], transform: `scale(${caixa.w / T[0]})`, transformOrigin: "0 0" } : { width: "100%", height: "100%" }}>
                {perto && caixa.w > 0 && <iframe key={modo} ref={quadro} src={d.src} onLoad={aoCarregar} title={`Motion da logo · ${d.nome}`} className={`absolute inset-0 block h-full w-full border-0 transition-opacity ${doc ? "opacity-100" : "opacity-0"}`} />}
              </div>
            </div>
            {ocupado && <p className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#ff6b6b]"><i className="inline-block size-2 rounded-full bg-[#ff6b6b]" />Gravando · {gravando}s</p>}
          </div>
          <div className={`flex flex-wrap items-center gap-2 border-t ${fio} px-3 py-2.5`}>
            {tocarEl && <button type="button" disabled={ocupado} onClick={() => { tocarEl.click(); mexeu(); }} className={`${passo} w-20`}>{tocando ? "Pausa" : "Tocar"}</button>}
            <button type="button" disabled={ocupado} onClick={voltar} className={passo} title="Do começo">⏮</button>
            {q1(d.tempo.antes) && <button type="button" disabled={ocupado} onClick={() => { q1(d.tempo.antes)?.click(); mexeu(); }} className={passo} title="Um quadro atrás">◀</button>}
            {q1(d.tempo.depois) && <button type="button" disabled={ocupado} onClick={() => { q1(d.tempo.depois)?.click(); mexeu(); }} className={passo} title="Um quadro à frente">▶</button>}
            {linhaEl && <input type="range" min={linhaEl.min} max={linhaEl.max} step={linhaEl.step} value={linhaEl.value} disabled={ocupado} aria-label="A linha do tempo" onChange={e => { mudar(linhaEl, e.target.value); mexeu(); }} className="mx-2 min-w-[120px] flex-1 accent-[#7fd3ff]" />}
            {!linhaEl && <span className="flex-1" />}
            <span className="text-[11.5px] tabular-nums text-branco/45">{aviso || (linhaEl ? valorDe(linhaEl) : "")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* a Câmera se navega no palco: arrastar muda o ângulo (az, el), a roda o recuo, dois cliques voltam */
function navegarCamera(D: Document) {
  const cv = D.querySelector<HTMLCanvasElement>("#cv");
  const az = D.querySelector<HTMLInputElement>("#az"), el = D.querySelector<HTMLInputElement>("#el"), recuo = D.querySelector<HTMLInputElement>("#recuo");
  if (!cv || !az || !el || !recuo) return;
  const lim = (i: HTMLInputElement, v: number) => String(Math.max(Number(i.min), Math.min(Number(i.max), v)));
  let arr: { x: number; y: number } | null = null;
  cv.addEventListener("pointerdown", e => { arr = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; });
  cv.addEventListener("pointermove", e => {
    if (!arr) return;
    const r = cv.getBoundingClientRect();
    mudar(az, lim(az, Number(az.value) - (e.clientX - arr.x) / r.width * 120));
    mudar(el, lim(el, Number(el.value) + (e.clientY - arr.y) / r.height * 80));
    arr = { x: e.clientX, y: e.clientY };
  });
  const solta = () => { arr = null; cv.style.cursor = "grab"; };
  cv.addEventListener("pointerup", solta); cv.addEventListener("pointercancel", solta);
  cv.addEventListener("wheel", e => { e.preventDefault(); mudar(recuo, lim(recuo, Number(recuo.value) + e.deltaY * 0.0015)); }, { passive: false });
  cv.addEventListener("dblclick", () => { mudar(az, az.defaultValue || "30"); mudar(el, el.defaultValue || "18"); mudar(recuo, recuo.defaultValue || "1.35"); });
}
