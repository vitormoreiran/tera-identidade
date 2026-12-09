/* A apresentação do grid em movimento (a construção sobre a foto do espaço) para public/sistema/pdf/grid/.
     node scripts/grid-novo/motion.mjs   (precisa do ffmpeg) */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), sleep = ms => new Promise(r => setTimeout(r, ms));
const saida = process.argv[2] ?? join(RAIZ, "public/sistema/pdf/grid"); mkdirSync(saida, { recursive: true });
const TIPO = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".webp": "image/webp", ".jpg": "image/jpeg" };
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); try { const b = readFileSync(c === "/" ? join(AQUI, "pagina.html") : c.startsWith("/m/") ? join(AQUI, c) : join(RAIZ, "public", c)); r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8795, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--remote-debugging-port=9481", `--user-data-dir=${mkdtempSync(join(tmpdir(), "grid-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9481/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
const QD = mkdtempSync(join(tmpdir(), "grid-quadros-"));
try { await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Network.enable"); await cdp("Network.setCacheDisabled", { cacheDisabled: true }); await cdp("Page.navigate", { url: "http://127.0.0.1:8795/" + (process.env.COTA ? "?cota=" + process.env.COTA : "") });
  for (let i = 0; i < 120 && !(await js("!!window.PRONTA && !!window.MOTION_PRONTA")); i++) await sleep(250);
  const N = await js("NQUADROS");
  for (let i = 0; i < N; i++) { const d = await js(`QUADRO(${i})`); writeFileSync(join(QD, `q${String(i).padStart(4, "0")}.jpg`), Buffer.from(d.split(",")[1], "base64")); if (i % 60 === 0) console.log(i, "/", N); }
  // os quadros do livro: a peça em quatro momentos (o campo, a imagem, a logo, a peça)
  for (const [p, n] of [[0, "tela"], [1, "sobre"]]) for (const [t, s] of [[2.6, "1-campo"], [5.2, "2-imagem"], [7.7, "3-logo"], [11.4, "4-peca"]]) { const d = await js(`PECAT(${p}, ${t})`); writeFileSync(join(saida, `apresentacao-${n}-${s}.jpg`), Buffer.from(d.split(",")[1], "base64")); }
  { const d = await js("QUADROT(10.6)"); writeFileSync(join(saida, "apresentacao.jpg"), Buffer.from(d.split(",")[1], "base64")); }
} finally { ws.close(); chrome.kill(); srv.close(); }
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "30", "-i", join(QD, "q%04d.jpg"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "19", "-preset", "slow", "-movflags", "+faststart", join(saida, "apresentacao.mp4")], { stdio: "inherit" });
await new Promise(r => ff.on("close", r)); console.log("pronto:", join(saida, "apresentacao.mp4"));
