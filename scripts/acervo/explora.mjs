/* Explorar ângulos da Matéria: quadros parados de uma base com câmeras diferentes, numa folha de prova.
     node scripts/acervo/explora.mjs <saida.jpg> <base> <n> <f> '<json: [{rot, P, vista, fase}]>'
   Sem json: só imprime P, vista e MOD da base. */
import { spawn } from "node:child_process"; import { writeFileSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, dirname } from "node:path";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const [saida, base, n, f = "16x9", lista] = process.argv.slice(2), MAT = "https://tera-ferramentas-ns-projects-0fd36b52.vercel.app/webapp/";
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--window-size=1600,1000", "--remote-debugging-port=9488", `--user-data-dir=${mkdtempSync(join(tmpdir(), "explora-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9488/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let k = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++k; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text); return r.result?.result?.value; };
try { await cdp("Page.enable"); await cdp("Runtime.enable");
  await cdp("Page.navigate", { url: `${MAT}?gerador&base=${base}&n=${n}&f=${f}` }); await sleep(1500);
  for (let i = 0; i < 240; i++) { if (await js(`!!(window.__gerador && __gerador.GER.carregada === ${JSON.stringify(base)} && __gerador.GER.n === ${n} && __gerador.GER.bases.every(b => b.ajuste))`).catch(() => false)) break; await sleep(500); }
  await sleep(800);
  await js(`(() => { const T = __tera; for (const m of Object.values(T.MOD)) if (m.on) m.quant *= .5; T.MOD.fundoZ.on = false; T.estado.tocando = false; T.estado.previaLeve = false; T.ajustar(); window.__P0 = { ...T.P }; window.__V0 = __gerador.GER.bases[__gerador.GER.atual].ajuste.vista || {x:0,y:0}; return true; })()`);
  console.log(JSON.stringify(await js(`({ P: __P0, vista: __V0, MOD: Object.fromEntries(Object.entries(__tera.MOD).filter(([k,m]) => m.on).map(([k,m]) => [k, m])), estado: { mov: __tera.estado.mov } })`)));
  if (lista) { const L = JSON.parse(lista), quadros = [];
    for (const q of L) quadros.push(await js(`(() => { const T = __tera; Object.assign(T.P, __P0, ${JSON.stringify(q.P || {})}); T.poeVista(${JSON.stringify(q.vista || null)} || __V0); T.desenharCiclo(${q.fase ?? .1}); return document.getElementById('cv').toDataURL('image/jpeg', .85); })()`));
    const d = dirname(saida); quadros.forEach((b, i) => writeFileSync(join(d, `_e${i}.jpg`), Buffer.from(b.split(",")[1], "base64")));
    const col = Math.min(4, quadros.length), w = f === "16x9" ? 480 : 270;
    await new Promise(ok => spawn("ffmpeg", ["-v", "error", "-y", ...quadros.flatMap((_, i) => ["-i", join(d, `_e${i}.jpg`)]), "-filter_complex", quadros.map((_, i) => `[${i}:v]scale=${w}:-2[s${i}]`).join(";") + ";" + quadros.map((_, i) => `[s${i}]`).join("") + `xstack=inputs=${quadros.length}:layout=${quadros.map((_, i) => `${(i % col) ? Array.from({ length: i % col }, () => "w0").join("+") : "0"}_${Math.floor(i / col) ? Array.from({ length: Math.floor(i / col) }, () => "h0").join("+") : "0"}`).join("|")}:fill=black`, saida], { stdio: "inherit" }).on("close", ok));
    console.log(saida); }
} finally { ws.close(); chrome.kill(); }
