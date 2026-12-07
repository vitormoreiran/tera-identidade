/* As cenas do acervo de movimento, gravadas da Matéria publicada (o gerador de texturas), quadro a quadro.
     node scripts/acervo/materia.mjs [id ...]     (sem id: todas as de cenas.json)
   Para cada cena e formato (16:9 e 9:16): abre o gerador na base e na variação, aplica o movimento e as câmeras
   (quadros-chave), desenha cada quadro com desenharCiclo e grava o MP4. As placas (fundos das outras pranchas) saem
   também em JPG, quadro a quadro, para o compositor (acervo.mjs). A configuração completa (o instantâneo da Matéria
   em cada quadro-chave) vai para configs/<id>.json. Nada é publicado: a Matéria só é lida. */
import { spawn } from "node:child_process"; import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), sleep = ms => new Promise(r => setTimeout(r, ms));
const CFG = JSON.parse(readFileSync(join(AQUI, "cenas.json"), "utf8"));
export const ACERVO = join(AQUI, "../../../0-briefing-documentacao/passo-a-passo-2026-12-03/acervo-movimento");
const PLACAS = process.env.PLACAS ?? join(tmpdir(), "tera-acervo-placas"), FPS = 30;
const FORMATOS = [["16x9", "16:9"], ["9x16", "9:16"]];
const pedidas = process.argv.slice(2), CENAS = CFG.cenas.filter(c => !pedidas.length || pedidas.includes(c.id));
for (const d of ["cena", "transicao", "configs"]) mkdirSync(join(ACERVO, d), { recursive: true });

const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--window-size=1600,1000", "--remote-debugging-port=9486", `--user-data-dir=${mkdtempSync(join(tmpdir(), "acervo-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9486/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text); return r.result?.result?.value; };
const b64 = d => Buffer.from(d.split(",")[1], "base64");

/* o que roda dentro da Matéria: prepara a cena e desenha o quadro i de N */
const NA_PAGINA = `window.__acervo = (() => {
  const T = __tera, G = __gerador, cv = document.getElementById('cv'), lim = x => Math.min(1, Math.max(0, x)), ioe = t => { t = lim(t); return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2; };
  let job = null, P0 = null, V0 = null, t0 = 0, CH = null;
  const daBase = (nome, n) => { const b = G.GER.bases.find(x => x.nome === nome); const v = G.variacao(b, n); return { P: v.ajuste.P, vista: v.ajuste.vista || {x:0, y:0} }; };
  function chave(k) { const base = k.de ? daBase(k.de[0], k.de[1]) : { P: P0, vista: V0 }; return { P: Object.assign({}, base.P, job.P || {}, k.P || {}), vista: k.vista || base.vista }; }
  function prep(j) { job = j; T.estado.tocando = false; T.estado.mov = j.mov; T.P.amp = j.amp; Object.assign(T.P, j.P || {}); T.estado.duracao = j.dur;
    for (const [k, m] of Object.entries(T.MOD)) if (m.on && j.modEscala != null) m.quant *= j.modEscala; for (const [k, o] of Object.entries(j.MOD || {})) Object.assign(T.MOD[k], o);
    T.estado.previaLeve = false; T.ajustar(); P0 = { ...T.P }; V0 = (G.GER.bases[G.GER.atual].ajuste.vista) || {x:0, y:0}; t0 = T.estado.t || 0;
    CH = (j.chaves || []).map(k => Object.assign({ t: k.t }, chave(k))); return [cv.width, cv.height]; }
  function aplica(f) { if (!CH.length) return; let i = 0; while (i < CH.length - 2 && f > CH[i + 1].t) i++;
    const a = CH[i], b = CH[Math.min(i + 1, CH.length - 1)], e = b.t > a.t ? (job.curva === 'linear' ? lim((f - a.t) / (b.t - a.t)) : ioe((f - a.t) / (b.t - a.t))) : 0;
    for (const k in a.P) if (typeof a.P[k] === 'number' && typeof b.P[k] === 'number') T.P[k] = a.P[k] + (b.P[k] - a.P[k]) * e;
    T.poeVista({ x: a.vista.x + (b.vista.x - a.vista.x) * e, y: a.vista.y + (b.vista.y - a.vista.y) * e }); }
  function quadro(i, N) { const f = i / N; aplica(f); T.desenharCiclo(((job.laco ? t0 : 0) + f) % 1); return cv.toDataURL('image/jpeg', .93); }
  function config() { const out = { inicio: T.instantaneo() }; out.chaves = CH.map(k => { Object.assign(T.P, k.P); T.poeVista(k.vista); return { t: k.t, vista: k.vista, ajuste: T.instantaneo() }; }); Object.assign(T.P, P0); T.poeVista(V0); return out; }
  return { prep, quadro, config };
})(); true`;

async function abre(c, f) {
  await cdp("Page.navigate", { url: `${CFG.materia}?gerador&base=${c.base}&n=${c.n}&f=${f}` });
  await sleep(1500);
  for (let i = 0; i < 240; i++) { if (await js(`!!(window.__gerador && __gerador.GER.carregada === ${JSON.stringify(c.base)} && __gerador.GER.n === ${c.n} && __gerador.GER.bases.every(b => b.ajuste))`).catch(() => false)) break; await sleep(500); }
  await sleep(800); await js(NA_PAGINA);
}
function ffmpeg(nome) { const f = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", nome], { stdio: ["pipe", "inherit", "inherit"] });
  return { f, feito: new Promise(ok => f.on("close", ok)) }; }

try { await cdp("Page.enable"); await cdp("Runtime.enable");
  for (const c of CENAS) { const configs = {};
    for (const [f, rot] of FORMATOS) {
      await abre(c, f); const [w, h] = await js(`__acervo.prep(${JSON.stringify(c)})`); console.log(c.id, rot, w + "×" + h);
      const pasta = c.id.startsWith("transicao") ? "transicao" : "cena", nome = join(ACERVO, pasta, `tera-bradesco_${c.id}_${f}.mp4`), N = Math.round(c.dur * FPS);
      const dq = c.placa ? join(PLACAS, `${c.id}_${f}`) : null; if (dq) mkdirSync(dq, { recursive: true });
      const { f: ff, feito } = c.placa ? { f: null, feito: null } : ffmpeg(nome);
      for (let i = 0; i < N; i++) { const buf = b64(await js(`__acervo.quadro(${i}, ${N})`));
        if (dq) writeFileSync(join(dq, `q${String(i).padStart(4, "0")}.jpg`), buf); else if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r));
        if (i % 60 === 0) console.log("  ", i, "/", N); }
      if (ff) { ff.stdin.end(); await feito; console.log("  ", nome); } else console.log("  ", dq);
      configs[rot] = await js("__acervo.config()");
    }
    writeFileSync(join(ACERVO, "configs", `${c.id}.json`), JSON.stringify({ id: c.id, nome: c.nome, sobre: c.sobre, abrir: `${CFG.materia}?gerador&base=${c.base}&n=${c.n}`, pedido: c, materia: configs }, null, 1));
  }
} finally { ws.close(); chrome.kill(); }
