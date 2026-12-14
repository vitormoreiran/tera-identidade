/* 09/12 · as peças do grid com o texto em movimento (a seção Grid do site, pp. 20 a 22), para public/sistema/site/grid/.
     node scripts/grid-novo/texto.mjs [peças…]   (precisa do ffmpeg)
   Cada peça vira texto-<peça>.mp4 (um ciclo de 8 s, em laço) e texto-<peça>.jpg (o cartaz, com o texto todo).
   O texto entra pela Palavra (título) e pelo Campo (informação) do acervo: ver o último bloco de pagina.html.
   Na tela e no story, a camada (o lugar da imagem transparente) vai sobre o vídeo da sala de LED (m/sala-de-led_4s.mp4),
   como em video-tela.mp4 e video-story.mp4. */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), sleep = ms => new Promise(r => setTimeout(r, ms));
const saida = join(RAIZ, "public/sistema/site/grid"); mkdirSync(saida, { recursive: true });
const FPS = 30, TODAS = ["sobre", "emcima", "programacao", "tipo", "comunicado", "tela", "carrossel", "story"], SOBRE_VIDEO = new Set(["tela", "story"]);
const pedidas = process.argv.slice(2).length ? process.argv.slice(2) : TODAS;
const TIPO = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".webp": "image/webp", ".jpg": "image/jpeg" };
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); try { const b = readFileSync(c === "/" ? join(AQUI, "pagina.html") : c.startsWith("/m/") ? join(AQUI, c) : join(RAIZ, "public", c)); r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8796, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--remote-debugging-port=9482", `--user-data-dir=${mkdtempSync(join(tmpdir(), "grid-texto-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9482/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
const b64 = d => Buffer.from(d.split(",")[1], "base64");
const ffmpeg = a => new Promise((ok, ruim) => { const f = spawn("ffmpeg", ["-v", "error", "-y", ...a], { stdio: ["ignore", "inherit", "inherit"] }); f.on("close", c => c ? ruim(new Error("ffmpeg " + c)) : ok()); });
const H264 = ["-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart"];
// o vídeo da sala no lugar da imagem: a tela inteira (16:9) ou o alto do story até a linha 9 (1080 × 1140), enquadrado pelo centro
const BASE = { tela: "scale=1920:1282,crop=1920:1080", story: "scale=1080:1350,crop=1080:1140:0:105,pad=1080:1920:0:0:color=0xF7F7F5" };
// 11/12: cada peça sobre o seu vídeo; o story deixa a sala de LED para a tela e passa ao saguão no Corten (a mesma cena da imagem parada)
const VIDEO = { tela: join(AQUI, "m/sala-de-led_4s.mp4"), story: join(RAIZ, "../7-edicoes-manuais/10_imagens-e-videos-crus/01_materia-cenas/videos/tera-bradesco_cena_saguao_74983_4x5_movimento_corten.mp4") };
try { await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Network.enable"); await cdp("Network.setCacheDisabled", { cacheDisabled: true }); await cdp("Page.navigate", { url: "http://127.0.0.1:8796/" });
  for (let i = 0; i < 120 && !(await js("!!window.PRONTA && !!window.TEXTO_QUADRO")); i++) await sleep(250);
  const D = await js("TEXTO_DUR()"), N = Math.round(D * FPS);
  for (const peca of pedidas) {
    writeFileSync(join(saida, `texto-${peca}.jpg`), b64(await js(`TEXTO_CHEIO(${JSON.stringify(peca)})`)));
    const mp4 = join(saida, `texto-${peca}.mp4`);
    if (SOBRE_VIDEO.has(peca)) {
      const QD = mkdtempSync(join(tmpdir(), "grid-texto-q-"));
      for (let i = 0; i < N; i++) writeFileSync(join(QD, `q${String(i).padStart(4, "0")}.png`), b64(await js(`TEXTO_CAMADA(${JSON.stringify(peca)}, ${i / FPS})`)));
      await ffmpeg(["-stream_loop", "-1", "-i", VIDEO[peca], "-framerate", String(FPS), "-i", join(QD, "q%04d.png"),
        "-filter_complex", `[0:v]fps=${FPS},${BASE[peca]},setsar=1[b];[b][1:v]overlay=0:0:shortest=1[v]`, "-map", "[v]", "-frames:v", String(N), ...H264, mp4]);
      rmSync(QD, { recursive: true, force: true });
    } else {
      const f = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-vf", "format=rgb24,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-color_range", "tv", "-colorspace", "bt709", ...H264, mp4]  /* 11/12: faixa limitada, senão o Cal sai branco no navegador */, { stdio: ["pipe", "inherit", "inherit"] });
      const feito = new Promise(ok => f.on("close", ok));
      for (let i = 0; i < N; i++) { const buf = b64(await js(`TEXTO_QUADRO(${JSON.stringify(peca)}, ${i / FPS})`)); if (!f.stdin.write(buf)) await new Promise(r => f.stdin.once("drain", r)); }
      f.stdin.end(); await feito;
    }
    console.log(peca, (N / FPS).toFixed(1), "s");
  }
} finally { ws.close(); chrome.kill(); srv.close(); }
