/* O key visual em movimento (07/12), feito pela ferramenta Key visual do Laboratório (6-ferramentas/key-visual):
   o mesmo motor (motor.js), o projeto em kv-escuro.json (abre na ferramenta, em Arquivo · Abrir).
   Só estados escuros: a transição não troca entre o preto e o branco (pedido de 07/12).
     node scripts/key-visual/ferramenta.mjs [projeto.json] [pasta]      16:9, 9:16 e 32:17 (KV_F=16x9,... para escolher)
     node scripts/key-visual/ferramenta.mjs prova [projeto.json]         uma folha com 10 instantes, por formato
   Saída: ENTREGA/0-briefing-documentacao/passo-a-passo-2026-12-03/key-visual/ferramenta/ */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), FERR = join(RAIZ, "../6-ferramentas"), sleep = ms => new Promise(r => setTimeout(r, ms));
const args = process.argv.slice(2), PROVA = args[0] === "prova", rest = PROVA ? args.slice(1) : args;
const PROJ = rest[0] ?? join(AQUI, "kv-escuro.json"), SAIDA = rest[1] ?? join(RAIZ, "../0-briefing-documentacao/passo-a-passo-2026-12-03/key-visual/ferramenta"), FPS = 30;
const FORMATOS = (process.env.KV_F || "16x9,9x16,32x17").split(","), TAM = { "16x9": [1920, 1080], "9x16": [1080, 1920], "32x17": [1920, 1020], "4x5": [1080, 1350], "1x1": [1080, 1080] };
mkdirSync(SAIDA, { recursive: true });
const PAG = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/comum/tera.css"></head><body style="margin:0;background:#000"><script src="/key-visual/motor.js"></script></body></html>`;
const TIPO = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".webp": "image/webp", ".jpg": "image/jpeg" };
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]);
  if (c === "/key-visual/render.html") { r.writeHead(200, { "content-type": "text/html" }); return r.end(PAG); }
  try { const b = readFileSync(join(FERR, c)); r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "application/octet-stream", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8796, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--remote-debugging-port=9496", `--user-data-dir=${mkdtempSync(join(tmpdir(), "kvf-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9496/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text); return r.result?.result?.value; };
const b64 = d => Buffer.from(d.split(",")[1], "base64");
try {
  await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Page.navigate", { url: "http://127.0.0.1:8796/key-visual/render.html" });
  for (let i = 0; i < 80 && !(await js("!!window.KVMotor").catch(() => false)); i++) await sleep(250);
  const proj = readFileSync(PROJ, "utf8"), nomeProj = "key-visual";
  for (const f of FORMATOS) { const [W, H] = TAM[f];
    const falhas = await js(`(async () => { window.P = ${proj}; window.M?.soltar(); window.M = KVMotor.criar(${W}, ${H}, { ss: 2 }); return M.preparar(P); })()`);
    if (falhas.length) throw new Error(falhas.join("; "));
    const D = await js("M.linha(P).dur"), jpg = t => js(`M.quadro(P, ${t}).toDataURL("image/jpeg", .95)`);
    if (PROVA) { const ts = [0, .1, .2, .3, .4, .5, .6, .7, .8, .9].map(x => x * D), qs = [];
      for (const [i, t] of ts.entries()) { const nm = join(SAIDA, `_q${i}.jpg`); writeFileSync(nm, b64(await jpg(t))); qs.push(nm); }
      const fim = join(SAIDA, `prova_${f}.jpg`), s = f === "9x16" ? 216 : 384;
      await new Promise(ok => spawn("ffmpeg", ["-v", "error", "-y", ...qs.flatMap(q => ["-i", q]), "-filter_complex", qs.map((_, i) => `[${i}:v]scale=${s}:-2[s${i}]`).join(";") + ";" + qs.map((_, i) => `[s${i}]`).join("") + `xstack=inputs=10:layout=${[0,1,2,3,4].map(i => `${i ? `w0*${i}` : 0}_0`).join("|")}|${[0,1,2,3,4].map(i => `${i ? `w0*${i}` : 0}_h0`).join("|")}`, fim], { stdio: "inherit" }).on("close", ok));
      console.log(fim, D); continue; }
    const nome = join(SAIDA, `tera-bradesco_${nomeProj}_${f}.mp4`), N = Math.round(D * FPS);
    const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", nome], { stdio: ["pipe", "inherit", "inherit"] });
    const feito = new Promise(ok => ff.on("close", ok));
    for (let q = 0; q < N; q++) { const buf = b64(await jpg(q / FPS)); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r)); if (q % 90 === 0) console.log(f, q, "/", N); }
    ff.stdin.end(); await feito;
    // o quadro parado: com a imagem formada, a logo inteira e a frase do primeiro estado
    const seg = await js("M.linha(P).segs.find(s => s.tipo === 'estado').t1 - 1.4");
    writeFileSync(join(SAIDA, `tera-bradesco_${nomeProj}_${f}.jpg`), b64(await jpg(seg)));
    console.log(nome, D);
  }
} finally { ws.close(); chrome.kill(); srv.close(); }
