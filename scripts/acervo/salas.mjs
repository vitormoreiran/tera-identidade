/* As cenas salvas sobre as outras fotos da sala (07/12/2026).
   As três bases do gerador (textura-fios-escuro, textura-fios-laranja, textura-fios-trama) são cenas guardadas na Matéria
   sobre a foto da Sala de LED (Carol Cerejo). Cada uma guarda a câmera, a vista, os pontos, a camada e o movimento.
   Aqui a mesma base roda sobre as outras fotos de Carol Cerejo que a Matéria tem (SALAS: sala-de-led, saguao):
   troca só a foto, pelo botão da própria Matéria, e a base é reaplicada inteira (__gerador.mostrar).
     node scripts/acervo/salas.mjs prova <saida.jpg> [f]                 quadros parados: bases × fotos, numa folha
     node scripts/acervo/salas.mjs grava <pasta> <base> <n> <sala> [s]    o vídeo (16:9 e 9:16, s segundos, em laço) e o quadro parado
   Nada é publicado: a Matéria só é lida. */
import { spawn } from "node:child_process"; import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, dirname } from "node:path";
const sleep = ms => new Promise(r => setTimeout(r, ms)), FPS = 30;
const MATERIA = "https://tera-ferramentas-ns-projects-0fd36b52.vercel.app/webapp/";
const BASES = (process.env.BASES || "textura-fios-trama").split(","), SALAS = ["sala-de-led", "saguao", "escada"];
/* a Escada (Sala Abaixo, Carol Cerejo 7) não está entre as fotos da Matéria: entra pelo campo de arquivo dela, como quem abre uma foto */
const FOTOS = { escada: "G:/Meu Drive/TERA/téra/partilha-2026-09-08 (1)/04-obras-abertas/arquitetura/sala/Sala Abaixo - CM_Foto-Carol-Cerejo7.jpg" };
const [modo, saida, ...resto] = process.argv.slice(2);

const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--window-size=1600,1000", "--remote-debugging-port=9489", `--user-data-dir=${mkdtempSync(join(tmpdir(), "salas-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9489/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text); return r.result?.result?.value; };
const b64 = d => Buffer.from(d.split(",")[1], "base64");

/* dentro da Matéria: troca a foto pelo botão #salas (carrega e estima a profundidade no navegador) e reaplica a base;
   o movimento é o da base, com a modulação do fundo desligada (fundoZ apaga a cena no meio do ciclo, como no acervo) */
const NA_PAGINA = `window.__salas = (() => {
  const T = __tera, G = __gerador, cv = document.getElementById('cv');
  let t0 = 0;
  async function sala(id) {
    if (id !== 'sala-de-led') { const antes = T.estado.fonte, bt = document.querySelector('#salas [data-sala="' + id + '"]');
      if (bt) bt.click();
      else if (window.__foto) { const bin = atob(window.__foto), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        const dt = new DataTransfer(); dt.items.add(new File([u], 'tera_materia_' + id + '.jpg', { type: 'image/jpeg' })); const inp = document.getElementById('arquivo'); inp.files = dt.files; inp.dispatchEvent(new Event('change')); }
      else throw new Error('sem a foto ' + id); for (let i = 0; i < 600 && (T.estado.fonte === antes || T.estado.ocupado); i++) await new Promise(r => setTimeout(r, 200));
      if (T.estado.fonte === antes) throw new Error('a foto não trocou'); await new Promise(r => setTimeout(r, 400)); }
    G.mostrar(G.GER.n); T.MOD.fundoZ.on = false; T.estado.tocando = false; T.estado.previaLeve = false; T.ajustar(); t0 = T.estado.t || 0; return [cv.width, cv.height]; }
  function quadro(f, q = .93) { T.desenharCiclo((t0 + f) % 1); return cv.toDataURL('image/jpeg', q); }
  return { sala, quadro, config: () => T.instantaneo() };
})(); true`;

async function poeFoto(s) { if (FOTOS[s]) await js(`window.__foto = ${JSON.stringify(readFileSync(FOTOS[s]).toString("base64"))}; true`); }
async function abre(base, nv, f) {
  await cdp("Page.navigate", { url: `${MATERIA}?gerador&base=${base}&n=${nv}&f=${f}` }); await sleep(1500);
  for (let i = 0; i < 240; i++) { if (await js(`!!(window.__gerador && __gerador.GER.carregada === ${JSON.stringify(base)} && __gerador.GER.n === ${nv} && __gerador.GER.bases.every(b => b.ajuste))`).catch(() => false)) break; await sleep(500); }
  await sleep(800); await js(NA_PAGINA); }
function folha(arqs, col, w, nome) { return new Promise(ok => spawn("ffmpeg", ["-v", "error", "-y", ...arqs.flatMap(a => ["-i", a]), "-filter_complex", arqs.map((_, i) => `[${i}:v]scale=${w}:-2[s${i}]`).join(";") + ";" + arqs.map((_, i) => `[s${i}]`).join("") + `xstack=inputs=${arqs.length}:layout=${arqs.map((_, i) => `${(i % col) ? Array.from({ length: i % col }, () => "w0").join("+") : "0"}_${Math.floor(i / col) ? Array.from({ length: Math.floor(i / col) }, () => "h0").join("+") : "0"}`).join("|")}:fill=black`, nome], { stdio: "inherit" }).on("close", ok)); }

try { await cdp("Page.enable"); await cdp("Runtime.enable");
  if (modo === "prova") { const f = resto[0] || "16x9", nv = +(resto[1] || 0), d = dirname(saida), arqs = [];
    for (const b of BASES) for (const s of SALAS) { await abre(b, nv, f); await poeFoto(s); await js(`__salas.sala(${JSON.stringify(s)})`); console.log(b, s);
      for (const fr of [0, .33, .66]) { const a = join(d, `_s_${b}_${s}_${fr}.jpg`); writeFileSync(a, b64(await js(`__salas.quadro(${fr}, .85)`))); arqs.push(a); } }
    await folha(arqs, 9, f === "16x9" ? 400 : 200, saida); console.log(saida); }
  else if (modo === "variacoes") { const [f = "16x9", lista = "0,22626,1,2,3,5,8,13,21,34,55,89"] = resto, d = dirname(saida), NS = lista.split(",").map(Number);
    for (const s of SALAS.filter(x => x !== "sala-de-led")) { const arqs = []; await abre(BASES[0], 0, f); await poeFoto(s); await js(`__salas.sala(${JSON.stringify(s)})`);
      for (const nv of NS) { await js(`(() => { __gerador.mostrar(${nv}); __tera.MOD.fundoZ.on = false; __tera.ajustar(); return true; })()`); await js(`__salas.sala('sala-de-led')`);
        const a = join(d, `_v_${s}_${nv}.jpg`); writeFileSync(a, b64(await js(`__salas.quadro(.3, .85)`))); arqs.push(a); }
      const nome = saida.replace(/\.jpg$/, `_${s}.jpg`); await folha(arqs, 6, f === "16x9" ? 400 : 200, nome); console.log(nome, NS.join(" ")); } }
  else if (modo === "grava") { const [base, nv, s, seg = "10"] = resto, dur = +seg; mkdirSync(saida, { recursive: true }); const configs = {}, id = `${base.replace("textura-", "")}_${s}`;
    for (const f of ["16x9", "9x16"]) { await abre(base, +nv, f); await poeFoto(s); await js(`__salas.sala(${JSON.stringify(s)})`);
      const N = Math.round(dur * FPS), nome = join(saida, `tera-bradesco_cena_${id}_${f}.mp4`);
      const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", nome], { stdio: ["pipe", "inherit", "inherit"] }), feito = new Promise(ok => ff.on("close", ok));
      for (let i = 0; i < N; i++) { const buf = b64(await js(`__salas.quadro(${i / N})`)); if (i === 0) writeFileSync(join(saida, `tera-bradesco_cena_${id}_${f}.jpg`), buf); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r)); if (i % 90 === 0) console.log(id, f, i, "/", N); }
      ff.stdin.end(); await feito; configs[f] = await js("__salas.config()"); console.log(nome); }
    writeFileSync(join(saida, `cena_${id}.json`), JSON.stringify({ id, base, n: +nv, sala: s, dur, sobre: `A base ${base} (variação ${nv}), guardada na Matéria sobre a Sala de LED, aplicada à foto ${s} de Carol Cerejo: só a foto muda. Para reabrir: abra o endereço, ${FOTOS[s] ? `abra a foto (${FOTOS[s].split("/").pop()}) em Abrir imagem` : `escolha a foto ${s} em Sala`} e aplique a variação ${nv} de novo.`, abrir: `${MATERIA}?gerador&base=${base}&n=${nv}`, materia: configs }, null, 1)); }
} finally { ws.close(); chrome.kill(); }
