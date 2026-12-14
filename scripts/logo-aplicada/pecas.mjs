/* A logo em movimento aplicada (09/12), passo 2: grava as peças (compor.js sobre scripts/grid-novo/pagina.html).
     node scripts/logo-aplicada/pecas.mjs [nome ...]            os MP4 + o cartaz + os três quadros de fase de cada peça
     node scripts/logo-aplicada/pecas.mjs --quadros nome:i,i     só quadros soltos, para olhar (vão para %TEMP%/tera-logo-aplicada/olhar)
   Precisa das camadas (camadas.mjs, chave.py) e dos quadros de fundo da Tela 1 (chave.py os tira para %TEMP%/tera-logo-aplicada/fundos).
   Saída: public/media/logo-aplicada/tera-bradesco_logo-aplicada_<nome>.mp4 e .jpg (o cartaz: o último quadro, a logo inteira)
          public/sistema/pdf/logo-aplicada/tera-bradesco_logo-aplicada_<nome>-{entrada,espera,saida}.jpg */
import { spawn } from "node:child_process"; import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { fileURLToPath } from "node:url";
import { abrir, b64 } from "./cdp.mjs";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), GN = join(RAIZ, "scripts/grid-novo"), TMP = join(tmpdir(), "tera-logo-aplicada");
const VID = join(RAIZ, "public/media/logo-aplicada"), PDF = join(RAIZ, "public/sistema/pdf/logo-aplicada"), OLHAR = join(TMP, "olhar");
// os quadros chegam em JPEG (YCbCr de faixa cheia); passam por RGB e saem em yuv420p de faixa limitada, BT.709, marcado (sem isso o MP4 sai yuvj420p)
const H264 = ["-vf", "crop=trunc(iw/2)*2:trunc(ih/2)*2,format=rgb24,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "22", "-pix_fmt", "yuv420p",
  "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", "-an"];
const PAG = readFileSync(join(GN, "pagina.html"), "utf8") + `<script src="/la/compor.js"></script>`;
const rota = c => c === "/" ? PAG : c.startsWith("/la/") ? readFileSync(join(AQUI, c.slice(4))) : c.startsWith("/m/") ? readFileSync(join(GN, c))
  : c.startsWith("/camada/") ? readFileSync(join(TMP, "camadas", c.slice(8))) : c.startsWith("/fundo/") ? readFileSync(join(TMP, "fundos", c.slice(7))) : readFileSync(join(RAIZ, "public", c));
const args = process.argv.slice(2), soQuadros = args[0] === "--quadros";
const { js, ir, fechar } = await abrir({ porta: 8812, dep: 9512, rota });
try {
  await ir("/", "!!window.PRONTA && !!window.LA_OK");
  const PECAS = JSON.parse(await js("LA_PECAS()"));
  if (soQuadros) { mkdirSync(OLHAR, { recursive: true });
    for (const a of args.slice(1)) { const [n, qs] = a.split(":"); for (const i of qs.split(",").map(Number)) writeFileSync(join(OLHAR, `${n}-${i}.jpg`), b64(await js(`LA_QUADRO(${JSON.stringify(n)}, ${i})`))); } }
  else { mkdirSync(VID, { recursive: true }); mkdirSync(PDF, { recursive: true });
    for (const n of args.length ? args : Object.keys(PECAS)) { const P = PECAS[n], base = `tera-bradesco_logo-aplicada_${n}`, mp4 = join(VID, base + ".mp4");
      const f = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-", ...H264, mp4], { stdio: ["pipe", "inherit", "inherit"] });
      const fim = new Promise((ok, ruim) => f.on("close", k => k ? ruim(new Error("ffmpeg " + k)) : ok()));
      for (let i = 0; i < P.N; i++) { const q = b64(await js(`LA_QUADRO(${JSON.stringify(n)}, ${i})`)); if (!f.stdin.write(q)) await new Promise(r => f.stdin.once("drain", r));
        if (i === P.N - 1) writeFileSync(join(VID, base + ".jpg"), q);
        for (const [fase, k] of Object.entries(P.fases)) if (k === i) writeFileSync(join(PDF, `${base}-${fase}.jpg`), q); }
      f.stdin.end(); await fim; console.log(n, P.N, "quadros", (P.N / 30).toFixed(1) + "s", (statSync(mp4).size / 1e6).toFixed(2) + " MB"); } }
} finally { fechar(); }
