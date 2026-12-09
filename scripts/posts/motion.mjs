/* Os três primeiros posts em movimento: quadros de motion.html -> ffmpeg (H.264, 30 qps).
     node scripts/posts/motion.mjs tiras            folhas de prova (6 instantes de cada peça)
     node scripts/posts/motion.mjs [A B C]          os vídeos: uma peça por arquivo, o carrossel e a comparação
   Saída: ENTREGA/0-briefing-documentacao/passo-a-passo-2026-12-03/posts-em-movimento/ */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), sleep = ms => new Promise(r => setTimeout(r, ms));
const SAIDA = join(RAIZ, "../0-briefing-documentacao/passo-a-passo-2026-12-03/posts-em-movimento"); mkdirSync(SAIDA, { recursive: true });
const args = process.argv.slice(2), TIRAS = args[0] === "tiras", LS = TIRAS || /nuvem/.test(args[0] ?? "") ? ["A", "B", "C"] : (args.length ? args : ["A", "B", "C"]), FPS = 30;
const TIPO = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".webp": "image/webp", ".jpg": "image/jpeg" };
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); try { const b = readFileSync(c === "/" ? join(AQUI, "motion.html") : c.startsWith("/m/") ? join(AQUI, c) : join(RAIZ, "public", c)); r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8797, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--remote-debugging-port=9483", `--user-data-dir=${mkdtempSync(join(tmpdir(), "postsm-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9483/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
const b64 = d => Buffer.from(d.split(",")[1], "base64");
function ffmpeg(a) { return new Promise((ok, ruim) => { const f = spawn("ffmpeg", ["-v", "error", "-y", ...a], { stdio: ["ignore", "inherit", "inherit"] }); f.on("close", c => c ? ruim(new Error("ffmpeg " + c)) : ok()); }); }
try { await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Page.navigate", { url: "http://127.0.0.1:8797/" });
  for (let i = 0; i < 80 && !(await js("!!window.PRONTA")); i++) await sleep(250);
  const POSTS = JSON.parse(await js("LISTA()")), DUR = await js("DUR");
  console.log("gl:", await js("GL_INFO()"));
  if (args[0] === "um") { mkdirSync(join(SAIDA, "_prova"), { recursive: true }); for (const x of args.slice(1)) { const [pi, T] = x.split(":"); writeFileSync(join(SAIDA, "_prova", `um_${pi}_${T}.jpg`), b64(await js(`UM(${pi}, ${T})`))); } console.log("ok"); }
  else if (args[0] === "nuvem-tiras") { const d = join(SAIDA, "_prova"); mkdirSync(d, { recursive: true });
    for (const [pi, [id, , np]] of POSTS.entries()) for (let k = 0; k < np; k++) writeFileSync(join(d, `nuvem_${id}_${k + 1}.jpg`), b64(await js(`TIRA_NUVEM(${pi}, ${k})`)));
    console.log("tiras da nuvem em", d);
  } else if (args[0] === "nuvem") { const d = join(SAIDA, "nuvem"); mkdirSync(d, { recursive: true });
    const video = async (nome, n, expr) => { const f = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", nome], { stdio: ["pipe", "inherit", "inherit"] });
      const feito = new Promise(ok => f.on("close", ok)); for (let q = 0; q < n; q++) { const buf = b64(await js(expr(q / FPS))); if (!f.stdin.write(buf)) await new Promise(r => f.stdin.once("drain", r)); } f.stdin.end(); await feito; console.log(nome); };
    for (const [pi, [id, , np]] of POSTS.entries()) {
      await video(join(d, `tera-bradesco_post-${id}_video-4x5.mp4`), Math.round((await js(`DUR_POST(${pi})`)) * FPS), t => `JPG_POST(${pi}, ${t})`);
      if (args[1] !== "so-video") for (let k = 0; k < np; k++) await video(join(d, `tera-bradesco_post-${id}_${k + 1}.mp4`), DUR * FPS, t => `JPG_PECA(${pi}, ${k}, ${t})`);
    }
  } else if (TIRAS) { const d = join(SAIDA, "_prova"); mkdirSync(d, { recursive: true });
    for (const l of LS) POSTS.forEach(([id, , np], pi) => { for (let k = 0; k < np; k++) p; });
    for (const l of LS) for (const [pi, [id, , np]] of POSTS.entries()) for (let k = 0; k < np; k++) writeFileSync(join(d, `${l}_${id}_${k + 1}.jpg`), b64(await js(`TIRA("${l}", ${pi}, ${k})`)));
    console.log("tiras em", d);
  } else for (const l of LS) {
    const d = join(SAIDA, l); mkdirSync(d, { recursive: true });
    for (const [pi, [id, , np]] of POSTS.entries()) { const pecas = [];
      for (let k = 0; k < np; k++) {
        const nome = join(d, `tera-bradesco_post-${id}_${k + 1}_${l}.mp4`), f = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", nome], { stdio: ["pipe", "inherit", "inherit"] });
        const feito = new Promise(ok => f.on("close", ok));
        for (let q = 0; q < DUR * FPS; q++) { const buf = b64(await js(`JPG("${l}", ${pi}, ${k}, ${q / FPS})`)); if (!f.stdin.write(buf)) await new Promise(r => f.stdin.once("drain", r)); }
        f.stdin.end(); await feito; pecas.push(nome); console.log(l, id, k + 1);
      }
      // o carrossel: as peças em sequência, com o deslize do Instagram entre elas
      const X = .45; let fc = "", ant = "[0:v]", off = 0;
      for (let k = 1; k < pecas.length; k++) { off += DUR - X; const out = k === pecas.length - 1 ? "[v]" : `[x${k}]`; fc += `${ant}[${k}:v]xfade=transition=slideleft:duration=${X}:offset=${off.toFixed(2)}${out};`; ant = out; }
      await ffmpeg([...pecas.flatMap(a => ["-i", a]), "-filter_complex", fc.slice(0, -1), "-map", "[v]", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", join(d, `tera-bradesco_post-${id}_carrossel_${l}.mp4`)]);
    }
  }
} finally { ws.close(); chrome.kill(); srv.close(); }
