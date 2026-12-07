/* O key visual em movimento (p. 26): quadros de kv.html -> ffmpeg (H.264, 30 qps).
     node scripts/key-visual/kv.mjs tira [pasta]     a folha de prova (10 instantes do laço)
     node scripts/key-visual/kv.mjs [pasta]          o vídeo em laço e o quadro parado
   O formato vai em KV_F (16x9, o padrão, ou 9x16).
   Saída padrão: public/sistema/pdf/kv/. As texturas vêm de scripts/grid-novo/m (2.webp e 2-cal.jpg). */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), sleep = ms => new Promise(r => setTimeout(r, ms));
const F = process.env.KV_F || "16x9", args = process.argv.slice(2), TIRA = args[0] === "tira", SAIDA = (TIRA ? args[1] : args[0]) ?? join(RAIZ, "public/sistema/pdf/kv"), FPS = 30; mkdirSync(SAIDA, { recursive: true });
const TIPO = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".webp": "image/webp", ".jpg": "image/jpeg" };
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); try { const b = readFileSync(c === "/" ? join(AQUI, "kv.html") : c.startsWith("/m/") ? join(AQUI, "../grid-novo", c) : join(RAIZ, "public", c)); r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8798, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--remote-debugging-port=9484", `--user-data-dir=${mkdtempSync(join(tmpdir(), "kv-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9484/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
const b64 = d => Buffer.from(d.split(",")[1], "base64");
try { await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Page.navigate", { url: `http://127.0.0.1:8798/?f=${F}` });
  for (let i = 0; i < 80 && !(await js("!!window.PRONTA")); i++) await sleep(250);
  console.log("gl:", await js("GL_INFO()"));
  if (TIRA) { writeFileSync(join(SAIDA, `kv_tira_${F}.jpg`), b64(await js("TIRA()"))); console.log("tira em", SAIDA); }
  else { const nome = join(SAIDA, `tera-bradesco_key-visual_${F}.mp4`), N = Math.round((await js("DUR")) * FPS);
    const f = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", nome], { stdio: ["pipe", "inherit", "inherit"] });
    const feito = new Promise(ok => f.on("close", ok));
    for (let q = 0; q < N; q++) { const buf = b64(await js(`JPG(${q / FPS})`)); if (!f.stdin.write(buf)) await new Promise(r => f.stdin.once("drain", r)); if (q % 90 === 0) console.log(q, "/", N); }
    f.stdin.end(); await feito;
    // os dois quadros parados, com a informação inteira (para o livro)
    writeFileSync(join(SAIDA, `tera-bradesco_key-visual_${F}.jpg`), b64(await js("JPG(5.5)")));
    console.log(nome); }
} finally { ws.close(); chrome.kill(); srv.close(); }
