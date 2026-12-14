/* As pranchas de logo, texto e transição do acervo: quadros de acervo.html -> ffmpeg (H.264, 30 qps), em 16:9 e 9:16.
     node scripts/acervo/acervo.mjs prova <id> [t ...]     uma folha de prova do clipe (os instantes pedidos)
     node scripts/acervo/acervo.mjs [id ...]               os vídeos (sem id: todos)
   O fundo vem das placas que materia.mjs grava (PLACAS, quadro a quadro). Saída: acervo-movimento/<logo|texto|transicao>/ */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), sleep = ms => new Promise(r => setTimeout(r, ms));
const ACERVO = join(RAIZ, "../0-briefing-documentacao/passo-a-passo-2026-12-03/acervo-movimento"), PLACAS = process.env.PLACAS ?? join(tmpdir(), "tera-acervo-placas"), FPS = 30;
const args = process.argv.slice(2), PROVA = args[0] === "prova", FUNDO = process.env.FUNDO ?? "";  // FUNDO=preto: o preto liso
// 07/12: FORMATOS=4x5,32x17 (outros formatos), EXTRA="&cena=…&nq=420" (vai na página), NOME=… (entra no nome do arquivo)
// 11/12: PNG=1 (quadros sem perda), CRF=…, SAIDA=… (outra pasta)
const PNG = !!process.env.PNG, CRF = process.env.CRF ?? "18";
const FORMATOS = (process.env.FORMATOS ?? "16x9,9x16").split(","), EXTRA = process.env.EXTRA ?? "", NOME = process.env.NOME ? "_" + process.env.NOME : "";
const TIPO = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".webp": "image/webp", ".jpg": "image/jpeg" };
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); try { const b = readFileSync(c === "/" ? join(AQUI, "acervo.html") : c.startsWith("/placa/") ? join(PLACAS, c.slice(7)) : join(RAIZ, "public", c)); r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8799, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--remote-debugging-port=9487", `--user-data-dir=${mkdtempSync(join(tmpdir(), "acervo2-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9487/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text); return r.result?.result?.value; };
const b64 = d => Buffer.from(d.split(",")[1], "base64");
async function abre(f) { await cdp("Page.navigate", { url: `http://127.0.0.1:8799/?f=${f}${FUNDO ? "&fundo=" + FUNDO : ""}${PNG ? "&png=1" : ""}${EXTRA}` }); for (let i = 0; i < 80 && !(await js("!!window.PRONTA").catch(() => false)); i++) await sleep(250); return JSON.parse(await js("DURACOES()")); }
try { await cdp("Page.enable"); await cdp("Runtime.enable");
  if (PROVA) { const id = args[1], ts = args.slice(2).map(Number), d = join(ACERVO, "_prova"); mkdirSync(d, { recursive: true });
    for (const f of FORMATOS) { const D = await abre(f); const tt = ts.length ? ts : [.3, .1, .3, .5, .7, .9].map(x => x * D[id]);
      const quadros = []; for (const t of tt) quadros.push(b64(await js(`QUADRO(${JSON.stringify(id)}, ${t})`)));
      quadros.forEach((b, i) => writeFileSync(join(d, `_q${i}.jpg`), b));
      await new Promise(ok => spawn("ffmpeg", ["-v", "error", "-y", ...quadros.flatMap((_, i) => ["-i", join(d, `_q${i}.jpg`)]), "-filter_complex", quadros.map((_, i) => `[${i}:v]scale=${f === "16x9" ? 480 : 216}:-1[s${i}]`).join(";") + ";" + quadros.map((_, i) => `[s${i}]`).join("") + `hstack=inputs=${quadros.length}`, join(d, `${id}${NOME}${FUNDO ? "_" + FUNDO : ""}_${f}.jpg`)], { stdio: "inherit" }).on("close", ok));
      console.log(join(d, `${id}${NOME}${FUNDO ? "_" + FUNDO : ""}_${f}.jpg`)); } }
  else for (const f of FORMATOS) { const D = await abre(f);
    for (const id of Object.keys(D).filter(k => !args.length || args.includes(k))) { const pasta = process.env.SAIDA ?? join(ACERVO, id.split("-")[0]); mkdirSync(pasta, { recursive: true });
      const nome = join(pasta, `tera-bradesco_${id}${NOME}${FUNDO ? "_" + FUNDO : ""}_${f}.mp4`), N = Math.round(D[id] * FPS);
      const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", PNG ? "png" : "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", CRF, "-pix_fmt", "yuv420p", "-movflags", "+faststart", nome], { stdio: ["pipe", "inherit", "inherit"] });
      const feito = new Promise(ok => ff.on("close", ok));
      for (let q = 0; q < N; q++) { const buf = b64(await js(`QUADRO(${JSON.stringify(id)}, ${q / FPS})`)); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r)); }
      ff.stdin.end(); await feito; console.log(nome); } }
} finally { ws.close(); chrome.kill(); srv.close(); }
