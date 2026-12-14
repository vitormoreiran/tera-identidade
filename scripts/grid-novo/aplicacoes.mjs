/* As aplicações no sistema oficial (09/12): as imagens para public/sistema/pdf/aplicacoes/ e os vídeos para
   public/media/aplicacoes-oficiais/.
     node scripts/grid-novo/aplicacoes.mjs                 uma imagem por peça
     node scripts/grid-novo/aplicacoes.mjs videos [peças]  o texto em movimento (precisa do ffmpeg)
   Abre pagina.html com aplicacoes.js por cima. O que é tela se move: o texto entra como nas pp. 20 a 22 (um ciclo
   de 8 s, em laço) e a imagem e a logo ficam paradas. Nas peças com vídeo (FUNDO), a camada da peça, com o lugar da
   imagem transparente, vai sobre os vídeos novos do usuário (_material/2026-12-09_videos-novos), no retângulo e no
   enquadramento da imagem parada; o ciclo do texto se estica até a duração do vídeo (a frase fica mais tempo inteira). */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), sleep = ms => new Promise(r => setTimeout(r, ms));
const VIDEOS = process.argv[2] === "videos", PEDIDAS = process.argv.slice(VIDEOS ? 3 : 2);
const SAI_IMG = process.env.SAI_IMG || join(RAIZ, "public/sistema/pdf/aplicacoes"), SAI_MOV = join(RAIZ, "public/media/aplicacoes-oficiais"); mkdirSync(SAI_IMG, { recursive: true }); mkdirSync(SAI_MOV, { recursive: true });
const NOVOS = join(RAIZ, "../_material/2026-12-09_videos-novos");
const SAGUAO = join(NOVOS, "tera-bradesco_cena_saguao_primeira-entrega_18_4x5_360_movimento.mp4"), LED = join(NOVOS, "tera_materia_4x5_tera-materia-sala-de-led_parado_10s (1).mp4"), LED_PB = join(NOVOS, "tera_materia_4x5_tera-materia-sala-de-led_parado_10s.mp4");
/* as peças que se movem; as de FUNDO têm o vídeo no lugar da imagem: [vídeo, x, y, w, h, fx, fy, modo] (cobre ou inteira) */
const TELAS = ["tela-escada", "tela-elemento", "tela1-evento", "tela1-repouso", "totem-escada", "totem-sala", "totem-saguao", "post-escada", "post-dobras", "post-luz", "post-sala",
  "post-escada-1x1", "post-luz-1x1", "primeira-v2-07", "primeira-v2-08", "primeira-v2-09", "primeira-v2-10", "primeira-v2-08-4x5", "primeira-v2-09-4x5",
  "story-luz", "story-dobras", "story-frase", "capa-video", "banner-site", "cartaz"];
/* 11/12 (revisão das imagens): cada peça com uma cena diferente da Matéria, e o vídeo da mesma cena por trás */
const CENAS = join(RAIZ, "../7-edicoes-manuais/10_imagens-e-videos-crus/01_materia-cenas/videos"), CV = n => join(CENAS, n + ".mp4");
const FUNDO = {
  "tela-elemento": [SAGUAO, 1920 - 1080 * 1.06 * .8 + 40, (1080 - 1080 * 1.06) / 2 - 10, 1080 * 1.06 * .8, 1080 * 1.06, .5, .5, "inteira"],
  "tela-escada": [CV("tera-bradesco_cena_saguao_17065_16x9_movimento_cimento"), 0, 0, 1920, 1080, .5, .42, "cobre"],
  "totem-escada": [CV("tera-bradesco_cena_escada_56999_4x5_movimento_terra"), 0, 0, 1080, 1920, .42, .5, "cobre"],
  "totem-saguao": [CV("tera-bradesco_cena_escada_0_4x5_360_movimento"), 0, 285, 1080, 1350, .5, .5, "inteira"],
  "totem-sala": [CV("tera-bradesco_cena_sala-de-led_2854_4x5_movimento_corten"), 0, 420, 1080, 1500, .5, .62, "cobre"],
  "post-escada": [CV("tera-bradesco_cena_saguao_88737_4x5_360_movimento"), 0, 0, 1080, 1350, .5, .5, "cobre"],
  "post-escada-1x1": [CV("tera-bradesco_cena_saguao_88737_4x5_360_movimento"), 0, 0, 1080, 1080, .5, .5, "cobre"],
  "posts-site-materia": [CV("tera-bradesco_cena_saguao_88737_4x5_360_movimento"), 0, 0, 1080, 1350, .5, .5, "cobre"],
  "posts-site-luz": [CV("tera-bradesco_cena_saguao_74983_4x5_movimento_corten"), 0, 0, 1080, 1350, .5, .5, "cobre"],
  "post-luz": [CV("tera-bradesco_cena_saguao_74983_4x5_movimento_corten"), 0, 0, 1080, 1350, .5, .5, "cobre"],
  "post-luz-1x1": [CV("tera-bradesco_cena_saguao_74983_4x5_movimento_corten"), 0, 0, 1080, 1080, .5, .5, "cobre"],
  "story-luz": [CV("tera-bradesco_cena_saguao_17065_16x9_movimento_cimento"), 0, 0, 1080, 1920, .5, .5, "cobre"],
  "cartaz": [CV("tera-bradesco_cena_sala-de-led_42269_4x5_movimento_cal"), 0, 0, 1080, 1527, .5, .5, "cobre"],
};
const TIPO = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".webp": "image/webp", ".jpg": "image/jpeg" };
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); try {
  const b = c === "/" ? readFileSync(join(AQUI, "pagina.html"), "utf8") + '<script src="/x/aplicacoes.js"></script>' : readFileSync(c.startsWith("/m/") ? join(AQUI, c) : c.startsWith("/x/") ? join(AQUI, c.slice(3)) : join(RAIZ, "public", c));
  r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8795, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--remote-debugging-port=9481", `--user-data-dir=${mkdtempSync(join(tmpdir(), "apl-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9481/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
const b64 = d => Buffer.from(d.split(",")[1], "base64");
const ffmpeg = a => new Promise((ok, ruim) => { const f = spawn("ffmpeg", ["-v", "error", "-y", ...a], { stdio: ["ignore", "inherit", "inherit"] }); f.on("close", c => c ? ruim(new Error("ffmpeg " + c)) : ok()); });
const H264 = ["-c:v", "libx264", "-preset", "slow", "-crf", "22", "-pix_fmt", "yuv420p", "-movflags", "+faststart"], FPS = 30;
const medida = f => new Promise(ok => { const x = spawn("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", f]); let s = ""; x.stdout.on("data", d => s += d); x.on("close", () => ok(s.trim().split(",").map(Number))); });
const dura = f => new Promise(ok => { const x = spawn("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]); let s = ""; x.stdout.on("data", d => s += d); x.on("close", () => ok(parseFloat(s))); });
try { await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Network.enable"); await cdp("Network.setCacheDisabled", { cacheDisabled: true }); await cdp("Page.navigate", { url: "http://127.0.0.1:8795/" });
  for (let i = 0; i < 120 && !(await js("!!window.PRONTA && !!window.APL_PRONTA && !!window.TEXTO_QUADRO").catch(() => false)); i++) await sleep(250);
  await js("APL_PRONTA()");
  if (!VIDEOS) {
    const out = JSON.parse(await js(`APLICACOES(${PEDIDAS.length ? JSON.stringify(PEDIDAS) : ""})`));
    for (const [a, d] of out) writeFileSync(join(SAI_IMG, `${a}.jpg`), b64(d));
    console.log(out.length, "peças em", SAI_IMG);
  } else {
    const TXP = JSON.parse(await js("APL_TXP()"));
    for (const peca of PEDIDAS.length ? PEDIDAS : TELAS) {
      const nome = `tera-bradesco_aplicacao_${peca}`, mp4 = join(SAI_MOV, `${nome}.mp4`); const t0 = Date.now();
      writeFileSync(join(SAI_MOV, `${nome}.jpg`), b64(await js(`APL_CHEIO(${JSON.stringify(peca)})`)));
      const F = FUNDO[peca];
      if (F) {
        const [src, x, y, w, h, fx, fy, modo] = F, D = await dura(src), N = Math.round(D * FPS), folga = D - TXP.D;
        // o tempo do texto: entra e sai como no ciclo de 8 s; a sobra do vídeo fica com a frase inteira
        const tt = t => t <= TXP.sai - .05 ? t : t >= TXP.sai - .05 + folga ? t - folga : TXP.sai - .05;
        const QD = mkdtempSync(join(tmpdir(), "apl-q-"));
        for (let i = 0; i < N; i++) writeFileSync(join(QD, `q${String(i).padStart(4, "0")}.png`), b64(await js(`APL_CAMADA(${JSON.stringify(peca)}, ${tt(i / FPS)})`)));
        const [W, H] = JSON.parse(await js(`(() => { const [k] = APL[${JSON.stringify(peca)}](); return JSON.stringify([k.width, k.height]); })()`));
        // o vídeo no retângulo da imagem: coberto (como cobreN, com o mesmo ponto no centro) ou inteiro, no tamanho dado
        const [sw, sh] = await medida(src), r = Math.max(w / sw, h / sh), SW = Math.round(sw * r), SH = Math.round(sh * r);
        const cx = Math.round(Math.min(Math.max(fx * SW - w / 2, 0), SW - w)), cy = Math.round(Math.min(Math.max(fy * SH - h / 2, 0), SH - h));
        const pos = modo === "cobre" ? `scale=${SW}:${SH}:flags=lanczos,crop=${Math.round(w)}:${Math.round(h)}:${cx}:${cy}` : `scale=${Math.round(w)}:${Math.round(h)}:flags=lanczos`;
        await ffmpeg(["-f", "lavfi", "-i", `color=c=0x0A0A0A:s=${W}x${H}:r=${FPS}`, "-i", src, "-framerate", String(FPS), "-i", join(QD, "q%04d.png"),
          "-filter_complex", `[1:v]fps=${FPS},${pos},setsar=1[v];[0:v][v]overlay=${Math.round(x)}:${Math.round(y)}:shortest=1[b];[b][2:v]overlay=0:0:shortest=1,crop=trunc(iw/2)*2:trunc(ih/2)*2:0:0[o]`, "-map", "[o]", "-frames:v", String(N), ...H264, mp4]);
        rmSync(QD, { recursive: true, force: true });
      } else {
        const N = Math.round(TXP.D * FPS);
        const f = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-vf", "scale=in_range=pc:out_range=tv,format=yuv420p", "-color_range", "tv", ...H264, mp4], { stdio: ["pipe", "inherit", "inherit"] });
        const feito = new Promise(ok => f.on("close", ok));
        for (let i = 0; i < N; i++) { const b = b64(await js(`APL_QUADRO(${JSON.stringify(peca)}, ${i / FPS})`)); if (!f.stdin.write(b)) await new Promise(ok => f.stdin.once("drain", ok)); }
        f.stdin.end(); await feito;
      }
      console.log(peca, ((Date.now() - t0) / 1000).toFixed(0) + " s");
    }
  }
} finally { ws.close(); chrome.kill(); srv.close(); }
