/* O grid maior do perfil (08/12): motion.html?feed. Os três carrosséis com as duas expressões e os posts avulsos.
     node scripts/posts/feed.mjs quadros            a peça parada de cada post (quadros/<id>.jpg)
     node scripts/posts/feed.mjs camadas            a camada sem imagem (camadas/<id>.png), para ir sobre os vídeos
     node scripts/posts/feed.mjs videos [ids…]      o post em ciclo, com a nuvem (videos/<id>.mp4; recusada em 08/12)
   Saída: ENTREGA/0-briefing-documentacao/passo-a-passo-2026-12-03/refeitas-08-12/posts-grid/ */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), sleep = ms => new Promise(r => setTimeout(r, ms));
const SAIDA = join(RAIZ, "../0-briefing-documentacao/passo-a-passo-2026-12-03/refeitas-08-12/posts-grid"); mkdirSync(join(SAIDA, "quadros"), { recursive: true }); mkdirSync(join(SAIDA, "videos"), { recursive: true });
const args = process.argv.slice(2), TIRAS = args[0] === "tiras", LS = TIRAS || /nuvem/.test(args[0] ?? "") ? ["A", "B", "C"] : (args.length ? args : ["A", "B", "C"]), FPS = 30;
const TIPO = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".webp": "image/webp", ".jpg": "image/jpeg" };
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); try { const b = readFileSync(c === "/" ? join(AQUI, "motion.html") : c.startsWith("/m/") ? join(AQUI, c) : join(RAIZ, "public", c)); r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8798, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--remote-debugging-port=9484", `--user-data-dir=${mkdtempSync(join(tmpdir(), "postsm-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9484/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
const b64 = d => Buffer.from(d.split(",")[1], "base64");
function ffmpeg(a) { return new Promise((ok, ruim) => { const f = spawn("ffmpeg", ["-v", "error", "-y", ...a], { stdio: ["ignore", "inherit", "inherit"] }); f.on("close", c => c ? ruim(new Error("ffmpeg " + c)) : ok()); }); }
try { await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Page.navigate", { url: "http://127.0.0.1:8798/?feed" });
  for (let i = 0; i < 80 && !(await js("!!window.PRONTA")); i++) await sleep(250);
  const POSTS = JSON.parse(await js("LISTA()")); console.log("gl:", await js("GL_INFO()"), "· feed:", await js("FEED"));
  if (args[0] === "camadas") { mkdirSync(join(SAIDA, "camadas"), { recursive: true }); for (const [pi, [id]] of POSTS.entries()) { writeFileSync(join(SAIDA, "camadas", `${id}.png`), b64(await js(`CAMADA(${pi})`))); console.log(id); } }
  else if (args[0] === "quadros") for (const [pi, [id]] of POSTS.entries()) { writeFileSync(join(SAIDA, "quadros", `${id}.jpg`), b64(await js(`CHEIO(${pi})`))); console.log(id); }
  else if (args[0] === "videos") for (const [pi, [id]] of POSTS.entries()) { if (args.length > 1 && !args.slice(1).includes(id)) continue;
    const nome = join(SAIDA, "videos", `${id}.mp4`), n = Math.round((await js(`DUR_POST(${pi})`)) * FPS);
    const f = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", nome], { stdio: ["pipe", "inherit", "inherit"] });
    const feito = new Promise(ok => f.on("close", ok)); for (let q = 0; q < n; q++) { const buf = b64(await js(`JPG_POST(${pi}, ${q / FPS})`)); if (!f.stdin.write(buf)) await new Promise(r => f.stdin.once("drain", r)); }
    f.stdin.end(); await feito; console.log(id, (n / FPS).toFixed(1), "s"); }
} finally { ws.close(); chrome.kill(); srv.close(); }
