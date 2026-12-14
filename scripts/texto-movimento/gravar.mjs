/* 09/12 · O texto em movimento: grava os vídeos, os cartazes, as lâminas do Semana e as figuras do livro.
     node scripts/texto-movimento/gravar.mjs            tudo
     node scripts/texto-movimento/gravar.mjs prova [pasta]   só alguns quadros, para conferir
   Vídeos: public/media/texto-movimento/tera-bradesco_texto_<nome>_<formato>.mp4 (+ .jpg, o cartaz).
   Figuras: public/sistema/pdf/texto-movimento/<nome>-<n>.jpg. Precisa do ffmpeg e do Chrome (WebGL). */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, statSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), sleep = ms => new Promise(r => setTimeout(r, ms));
const VID = join(RAIZ, "public/media/texto-movimento"), FIG = join(RAIZ, "public/sistema/pdf/texto-movimento");
const [modo, pastaProva] = process.argv.slice(2);
const TIPO = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".webp": "image/webp", ".jpg": "image/jpeg" };
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); try {
  const b = readFileSync(c === "/" ? join(AQUI, "pagina.html") : c.startsWith("/m/") ? join(AQUI, "../grid-novo", c) : join(RAIZ, "public", c));
  r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8811, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--remote-debugging-port=9511", `--user-data-dir=${mkdtempSync(join(tmpdir(), "texto-mov-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9511/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? JSON.stringify(r.result.exceptionDetails)); return r.result?.result?.value; };
const b64 = d => Buffer.from(d.split(",")[1], "base64");
const FPS = 30, CRF = { friso: 22, passa: 23, semana: 20 };
// os vídeos: [nome, formato, instante do cartaz (s)]
const VIDEOS = [["friso", "16x9", 1.2], ["friso", "9x16", 1.2], ["friso", "4x5", 1.2], ["passa", "16x9", 1.6], ["passa", "4x5", 1.6], ["semana", "4x5", 4.4], ["semana", "1x1", 4.4]];
try {
  await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Network.enable"); await cdp("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp("Page.navigate", { url: "http://127.0.0.1:8811/" });
  for (let i = 0; i < 120 && !(await js("!!window.PRONTA")); i++) await sleep(250);
  if (modo === "prova") {
    const dir = pastaProva ?? join(tmpdir(), "texto-mov-prova"); mkdirSync(dir, { recursive: true });
    for (const [nome, fmt] of VIDEOS) { const D = await js(`DUR(${JSON.stringify(nome)})`);
      for (const f of [0, .14, .2, .26, .34, .5, .6]) writeFileSync(join(dir, `${nome}_${fmt}_${String(Math.round(f * 100)).padStart(2, "0")}.jpg`), b64(await js(`QUADRO(${JSON.stringify(nome)}, ${JSON.stringify(fmt)}, ${f * D})`))); }
    for (const e of ["friso-1", "friso-2", "friso-3", "passa-1", "passa-2", "passa-3", "semana-1", "semana-2", "semana-3"]) writeFileSync(join(dir, `fig_${e}.jpg`), b64(await js(`ESTATICO(${JSON.stringify(e)})`)));
    for (let l = 0; l < 6; l++) writeFileSync(join(dir, `lamina_4x5_${l + 1}.jpg`), b64(await js(`LAMINA("4x5", ${l})`)));
    for (let l = 0; l < 6; l++) writeFileSync(join(dir, `lamina_1x1_${l + 1}.jpg`), b64(await js(`LAMINA("1x1", ${l})`)));
    console.log("prova em", dir);
  } else {
    mkdirSync(VID, { recursive: true }); mkdirSync(FIG, { recursive: true });
    const so = modo ? modo.split(",") : null;
    for (const [nome, fmt, cartaz] of VIDEOS) { const base = `tera-bradesco_texto_${nome}_${fmt}`; if (so && !so.includes(nome) && !so.includes(base)) continue;
      const D = await js(`DUR(${JSON.stringify(nome)})`), N = Math.round(D * FPS), mp4 = join(VID, `${base}.mp4`);
      writeFileSync(join(VID, `${base}.jpg`), b64(await js(`QUADRO(${JSON.stringify(nome)}, ${JSON.stringify(fmt)}, ${cartaz})`)));
      const f = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-vf", "scale=in_range=full:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", String(CRF[nome]), "-pix_fmt", "yuv420p", "-color_range", "tv", "-movflags", "+faststart", mp4], { stdio: ["pipe", "inherit", "inherit"] });
      const feito = new Promise(ok => f.on("close", ok));
      for (let i = 0; i < N; i++) { const d = b64(await js(`QUADRO(${JSON.stringify(nome)}, ${JSON.stringify(fmt)}, ${i / FPS})`)); if (!f.stdin.write(d)) await new Promise(r => f.stdin.once("drain", r)); }
      f.stdin.end(); await feito; console.log(base, D.toFixed(1) + " s", (statSync(mp4).size / 1e6).toFixed(2) + " MB"); }
    if (!so || so.includes("semana")) for (let l = 0; l < 6; l++) writeFileSync(join(VID, `tera-bradesco_texto_semana_4x5_lamina-${l + 1}.jpg`), b64(await js(`LAMINA("4x5", ${l})`)));
    if (!so || so.includes("figuras")) for (const e of ["friso-1", "friso-2", "friso-3", "passa-1", "passa-2", "passa-3", "semana-1", "semana-2", "semana-3"]) writeFileSync(join(FIG, `${e}.jpg`), b64(await js(`ESTATICO(${JSON.stringify(e)})`)));
    console.log("feito");
  }
} finally { ws.close(); chrome.kill(); srv.close(); }
