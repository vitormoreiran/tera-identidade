/* Os MP4 da Barra de luz e do Acento · Abre, quadro a quadro (30 qps, H.264, sem som).
     node scripts/movimento-logo/exportar.mjs <pasta> [barra|acento] [16x9,9x16,4x5,1x1]
     node scripts/movimento-logo/exportar.mjs <pasta> folha      só uma folha de quadros, para olhar */
import { spawn } from "node:child_process"; import { createServer } from "node:http"; import { once } from "node:events";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), sleep = ms => new Promise(r => setTimeout(r, ms)), [, , saida, quais = "barra,acento", formatos = "16x9,9x16,4x5,1x1"] = process.argv;
const F = { "16x9": [1920, 1080], "9x16": [1080, 1920], "4x5": [1080, 1350], "1x1": [1080, 1080] }, NOME = { barra: "barra-de-luz", acento: "acento-abre" }, FPS = 30; mkdirSync(saida, { recursive: true });
const TIPO = { ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf" }, porta = 8800 + process.pid % 90, dep = 9500 + process.pid % 90;
const srv = createServer((q, r) => { const p = decodeURIComponent(q.url.split("?")[0]); try { const b = readFileSync(p === "/" ? join(AQUI, "pagina.html") : join(RAIZ, "public", p)); r.writeHead(200, { "content-type": TIPO[extname(p)] ?? "text/html", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(porta, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", `--remote-debugging-port=${dep}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "mov-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 60 && !url; i++) { try { url = (await (await fetch(`http://127.0.0.1:${dep}/json/list`)).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true })); let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
try {
  await cdp("Page.enable"); await cdp("Page.navigate", { url: `http://127.0.0.1:${porta}/` }); for (let i = 0; i < 60 && !(await js("!!window.PRONTA")); i++) await sleep(250); const DUR = await js("PRONTA");
  if (quais === "folha") for (const q of Object.keys(NOME)) for (const [f, [W, H]] of Object.entries(F)) { const ts = Array.from({ length: 24 }, (_, i) => DUR[q] * i / 24); const d = await js(`(() => { const w = ${Math.round(W / 4)}, h = ${Math.round(H / 4)}, o = document.createElement("canvas"); o.width = 6 * (w + 6); o.height = 4 * (h + 6); const x = o.getContext("2d"); x.fillStyle = "#a00"; x.fillRect(0, 0, o.width, o.height); ${JSON.stringify(ts)}.forEach((t, i) => { QUADRO("${q}", t, ${W}, ${H}); x.drawImage(k, (i % 6) * (w + 6), Math.floor(i / 6) * (h + 6), w, h); }); return o.toDataURL("image/jpeg", .85); })()`); writeFileSync(join(saida, `folha-${q}-${f}.jpg`), Buffer.from(d.split(",")[1], "base64")); }
  else for (const q of quais.split(",")) for (const f of formatos.split(",")) {
    const [W, H] = F[f], N = Math.round(DUR[q] * FPS), arq = join(saida, `tera-bradesco_movimento_${NOME[q]}_${f}.mp4`);
    const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709", "-movflags", "+faststart", arq], { stdio: ["pipe", "inherit", "inherit"] });
    for (let i = 0; i < N; i++) { const d = await js(`(QUADRO("${q}", ${i / FPS}, ${W}, ${H}), k.toDataURL("image/jpeg", .98))`); if (!ff.stdin.write(Buffer.from(d.split(",")[1], "base64"))) await once(ff.stdin, "drain"); }
    ff.stdin.end(); const [cod] = await once(ff, "close"); console.log(cod === 0 ? "ok" : "FALHOU", arq, N, "quadros");
  }
} finally { ws.close(); chrome.kill(); srv.close(); }
