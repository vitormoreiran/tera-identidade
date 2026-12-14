/* Os Pontos refeitos (07/12/2026): quadros de pontos.html -> ffmpeg (H.264, 30 qps).
     node scripts/pontos-oficial/pontos.mjs prova <mov> [t ...]   uma folha de prova
     node scripts/pontos-oficial/pontos.mjs [mov ...]             os vídeos (sem mov: areia, crescimento e fiadas), em 16:9 e 9:16
   O motor e a logo oficial vêm de ENTREGA/6-ferramentas (comum/). Precisa de WebGPU: o Chrome com a placa de vídeo.
   Saída: 0-briefing-documentacao/passo-a-passo-2026-12-03/refeitas-07-12/pontos/ */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), FERR = join(RAIZ, "../6-ferramentas"), sleep = ms => new Promise(r => setTimeout(r, ms));
const SAIDA = process.env.SAIDA ?? join(RAIZ, "../0-briefing-documentacao/passo-a-passo-2026-12-03/refeitas-07-12/pontos"), FPS = 30;
const args = process.argv.slice(2), PROVA = args[0] === "prova";   // 11/12: FORMATOS=4x5,1x1 e SAIDA=… (outra pasta)
// os nomes que não são um movimento do motor: a Matéria · nuvem é a Opção 2 · matéria (21/10) refeita, no vento, da esquerda
const PARAMS = { nuvem: "mov=convergencia&ordem=da-esquerda&rastro=0&grao=0.2&forca=0.8&brilho=0",
  // 07/12, a terceira rodada: as fiadas por letra (nada corta a logo), na vertical e na horizontal; a trama (a nuvem sem acaso)
  letras: "mov=letras", "letras-h": "mov=letras&versao=horizontal", trama: "mov=trama&ordem=da-esquerda", "trama-h": "mov=trama&ordem=da-esquerda&versao=horizontal" };
const NOME = { nuvem: "materia-nuvem", letras: "pontos-fiadas-letras-vertical", "letras-h": "pontos-fiadas-letras-horizontal", trama: "materia-trama-vertical", "trama-h": "materia-trama-horizontal" };
const TIPO = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json" };
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); try { const b = readFileSync(c === "/" ? join(AQUI, "pontos.html") : c.startsWith("/pontos-oficial/") ? join(AQUI, c.slice(16)) : join(FERR, c)); r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8798, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--enable-unsafe-webgpu", "--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11", "--remote-debugging-port=9488", `--user-data-dir=${mkdtempSync(join(tmpdir(), "pontos-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9488/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); if (m.method === "Runtime.consoleAPICalled") console.log("console:", m.params.args.map(a => a.value ?? a.description).join(" ")); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text); return r.result?.result?.value; };
const b64 = d => Buffer.from(d.split(",")[1], "base64");
async function abre(mov, f) { await cdp("Page.navigate", { url: `http://127.0.0.1:8798/?${PARAMS[mov] ?? "mov=" + mov}&f=${f}${process.env.EXTRA ?? ""}` }); for (let i = 0; i < 240 && !(await js("!!window.PRONTA").catch(() => false)); i++) await sleep(250); if (!(await js("!!window.PRONTA"))) throw new Error("a página não ficou pronta"); return js("DURACAO"); }
try { await cdp("Page.enable"); await cdp("Runtime.enable");
  const MOVS = PROVA ? [args[1]] : (args.length ? args : ["areia", "crescimento", "fiadas"]);
  for (const mov of MOVS) for (const f of PROVA ? [process.env.FORMATOS ?? "16x9"] : (process.env.FORMATOS ?? "16x9,9x16").split(",")) { const D = await abre(mov, f); mkdirSync(SAIDA, { recursive: true });
    if (PROVA) { const ts = args.slice(2).map(Number), tt = ts.length ? ts : [.15, .35, .55, .72, .85, 1].map(x => Math.min(D - .02, x * D)), d = join(SAIDA, "_prova"); mkdirSync(d, { recursive: true });
      const qs = []; for (const t of tt) { const b = b64(await js(`QUADRO(${t})`)), nome = join(d, `_q${qs.length}.jpg`); writeFileSync(nome, b); qs.push(nome); }
      const fim = join(d, `${mov}_${f}.jpg`);
      await new Promise(ok => spawn("ffmpeg", ["-v", "error", "-y", ...qs.flatMap(q => ["-i", q]), "-filter_complex", qs.map((_, i) => `[${i}:v]scale=480:-1[s${i}]`).join(";") + ";" + qs.map((_, i) => `[s${i}]`).join("") + `hstack=inputs=${qs.length}`, fim], { stdio: "inherit" }).on("close", ok));
      console.log(fim); continue; }
    const nome = join(SAIDA, `tera-bradesco_movimento_${NOME[mov] ?? "pontos-" + mov}_${f}.mp4`), N = Math.round(D * FPS);
    const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", nome], { stdio: ["pipe", "inherit", "inherit"] });
    const feito = new Promise(ok => ff.on("close", ok));
    for (let q = 0; q < N; q++) { const buf = b64(await js(`QUADRO(${q / FPS})`)); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r)); }
    ff.stdin.end(); await feito; console.log(nome); }
} finally { ws.close(); chrome.kill(); srv.close(); }
