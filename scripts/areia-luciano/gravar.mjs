/* A areia do Luciano (Lab 02 · Areia, apresentação 1, 26/08), gravada com a logo oficial (08/12/2026).
   O motor é o dele, sem mudança (public/areia: sand-gpu.js, params.js), nos padrões dele
   (Calmaria, Plasma, médio). Muda só o que a gravação pede: o quadro avança à mão, 30 qps, e a câmera
   termina de frente, para a areia cheia virar o vetor oficial no fim.
     node scripts/areia-luciano/gravar.mjs medir [16x9|9x16]     quanto tempo a logo leva para encher
     node scripts/areia-luciano/gravar.mjs [16x9|9x16 ...]        os quadros em <saida>/_q/<f>/ (o fim com o vetor é o montar.py)
   Precisa de WebGPU: o Chrome com a placa de vídeo. */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), PUB = join(AQUI, "../../public"), sleep = ms => new Promise(r => setTimeout(r, ms));
export const SAIDA = join(AQUI, "../../../0-briefing-documentacao/passo-a-passo-2026-12-03/refeitas-08-12/areia-luciano");
const FPS = 30, args = process.argv.slice(2), MEDIR = args[0] === "medir";
const FORMATOS = { "16x9": { w: 1920, h: 1080, logo: "horizontal" }, "9x16": { w: 1080, h: 1920, logo: "vertical" }, "4x5": { w: 1080, h: 1350, logo: "horizontal" }, "4x5-terra": { w: 1080, h: 1350, logo: "horizontal", fundo: "3A2E24" } };
// a coreografia, em segundos: a areia cai e enche (ENCHE); a câmera vai para a frente (VIRA); a areia parada, de frente (FICA)
// e a areia vira o vetor oficial (FUNDE, no montar.py, sobre os últimos quadros) e o vetor fica (FIM)
const T = { ENCHE: +(process.env.ENCHE ?? 6), VIRA: 1.6, FICA: 0.5, FUNDE: 0.6, FIM: 1.2, VELOCIDADE: +(process.env.VELOCIDADE ?? 3.5), VAZAO: +(process.env.VAZAO ?? 100), PALETA: +(process.env.PALETA ?? 0.18) };
const TIPO = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".ttf": "font/ttf" };
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); try { const b = readFileSync(join(PUB, c)); r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "application/octet-stream", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8799, "127.0.0.1");
const perfil = mkdtempSync(join(tmpdir(), "areia-"));
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--enable-unsafe-webgpu", "--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11", "--hide-scrollbars", "--remote-debugging-port=9487", `--user-data-dir=${perfil}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9487/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); if (m.method === "Runtime.consoleAPICalled") console.log("console:", m.params.args.map(a => a.value ?? a.description).join(" ")); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text); return r.result?.result?.value; };
const suave = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);

async function abre(f) {
  const F = FORMATOS[f];
  await cdp("Emulation.setDeviceMetricsOverride", { width: F.w, height: F.h, deviceScaleFactor: 1, mobile: false });
  await cdp("Page.navigate", { url: `http://127.0.0.1:8799/areia/index.html?palco&logo=${F.logo}&paleta=plasma&q=medio${F.fundo ? "&fundo=" + F.fundo : ""}` });
  for (let i = 0; i < 240 && !(await js("!!window.__areiaGPU").catch(() => false)); i++) await sleep(250);
  if (!(await js("!!window.__areiaGPU"))) throw new Error("a areia não iniciou (WebGPU?)");
  // os padrões do Luciano; só a velocidade (a cadência da física), a vazão e o ponto de partida da paleta são da gravação: a logo enche em ~6 s
  await js(`(() => { const G = __areiaGPU; G.values.velocidade = ${T.VELOCIDADE}; G.values.chuva = ${T.VAZAO}; G.values.orbita = 0; G.state.lutPos = ${T.PALETA}; G.restart(); G.state.lutPos = ${T.PALETA}; return G.info; })()`).then(i => console.log(f, JSON.stringify(i)));
}
/* a câmera: o ângulo de partida dele (azimute 0,22, polar 1,46) com o vaivém lento da órbita 0,25;
   no fim, suave, de frente (azimute 0, polar π/2) */
function camera(t) {
  const th0 = 0.22 + Math.sin(t * 0.25 * 0.45) * 0.42, ph0 = 1.46, k = suave((t - T.ENCHE) / T.VIRA);
  return [th0 * (1 - k), ph0 + (Math.PI / 2 - ph0) * k];
}

try {
  await cdp("Page.enable"); await cdp("Runtime.enable");
  // o quadro avança só à mão; o acaso de partida é sempre o mesmo
  await cdp("Page.addScriptToEvaluateOnNewDocument", { source: "window.requestAnimationFrame = () => 0; { let s = 20260826; Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }" });
  const FS = (MEDIR ? args.slice(1) : args).filter(f => FORMATOS[f]); if (!FS.length) FS.push("16x9");
  for (const f of FS) {
    await abre(f);
    const N = Math.round((MEDIR ? 20 : T.ENCHE + T.VIRA + T.FICA + T.FUNDE) * FPS), dir = join(SAIDA, "_q", f);
    if (!MEDIR) { rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); }
    let cheio = null;
    for (let q = 0; q < N; q++) {
      const t = q / FPS, [th, ph] = camera(t);
      const c = await js(`(async () => { const G = __areiaGPU; G.cam.theta = ${th}; G.cam.phi = ${ph}; G.cam.thetaBase = ${th};
        if (${t} >= ${T.ENCHE}) G.values.fluxo = 0;          // no fim o fluxo para: a areia assenta e fica
        await G.run(1, ${1 / FPS}); if (${q % 15 === 14}) await G.sim.readCount();   // como no laço dele: a contagem chega da GPU duas vezes por segundo
        return G.sim.count / G.capacity; })()`);
      if (cheio === null && c >= 0.985) { cheio = t; console.log(f, "cheio em", t.toFixed(2), "s"); }
      if (MEDIR) { if (q % 15 === 0) console.log(f, t.toFixed(1), "s", (100 * c).toFixed(1) + "%"); continue; }
      const s = await cdp("Page.captureScreenshot", { format: "jpeg", quality: 94 });
      writeFileSync(join(dir, `q${String(q).padStart(4, "0")}.jpg`), Buffer.from(s.result.data, "base64"));
      if (q % 30 === 0) console.log(f, t.toFixed(1), "s", (100 * c).toFixed(1) + "%");
    }
    if (MEDIR) continue;
    /* o vetor oficial no lugar exato da face da frente da areia: o mesmo SVG e o mesmo encaixe (fitWordmark)
       que fazem a máscara, no plano z da frente, pela câmera do último quadro (de frente, então é só escala) */
    const vetor = await js(`(async () => { const W = await import('/areia/wordmark.js'), G = __areiaGPU, wm = await W.loadWordmark('${FORMATOS[f].logo}');
      const fit = W.fitWordmark(wm, G.dims.nx, G.dims.ny, { marginX: 0.05, marginY: 0.1, yBias: 0.5 }), M = G.cam.viewProj, [vx, vy, vw, vh] = wm.viewBox;
      const tela = (X, Y, Z) => { const x = M[0]*X + M[4]*Y + M[8]*Z + M[12], y = M[1]*X + M[5]*Y + M[9]*Z + M[13], w = M[3]*X + M[7]*Y + M[11]*Z + M[15]; return [(x / w + 1) / 2 * innerWidth, (1 - y / w) / 2 * innerHeight]; };
      const P = (u, v) => tela(u * fit.scale + fit.tx - 0.5 - G.dims.nx / 2, G.dims.ny - 0.5 - (v * fit.scale + fit.ty) - G.dims.ny / 2, G.dims.nz / 2 - 1);
      const [a, b] = [P(vx, vy), P(vx + vw, vy + vh)], k = (b[0] - a[0]) / vw;
      const cv = document.createElement('canvas'); cv.width = innerWidth; cv.height = innerHeight; const c = cv.getContext('2d');
      c.setTransform(k, 0, 0, k, a[0] - vx * k, a[1] - vy * k); c.fillStyle = '#fff'; for (const d of wm.paths) c.fill(new Path2D(d), 'nonzero');
      return { png: cv.toDataURL('image/png'), caixa: [a[0], a[1], b[0] - a[0], b[1] - a[1]], viewBox: wm.viewBox, kind: wm.kind }; })()`);
    writeFileSync(join(dir, "vetor.png"), Buffer.from(vetor.png.split(",")[1], "base64"));
    writeFileSync(join(dir, "tempo.json"), JSON.stringify({ ...T, FPS, N, cheio, caixa: vetor.caixa, viewBox: vetor.viewBox, kind: vetor.kind }));
    console.log(f, "vetor", vetor.kind, vetor.caixa.map(Math.round).join(" "));
  }
} finally { ws.close(); chrome.kill(); srv.close(); }
