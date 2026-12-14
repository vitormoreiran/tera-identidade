/* O mesmo par servidor + Chrome sem tela dos outros scripts (acervo.mjs, texto.mjs), num lugar só.
   abrir({ porta, dep, rota }) devolve { js, ir, fechar }. rota(caminho) devolve o conteúdo (Buffer ou string) ou null. */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path";
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const b64 = d => Buffer.from(d.split(",")[1], "base64");
const TIPO = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".json": "application/json" };
export async function abrir({ porta, dep, rota }) {
  const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); let b = null; try { b = rota(c); } catch { b = null; }
    if (b == null) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html", "cache-control": "no-store" }); r.end(b); }).listen(porta, "127.0.0.1");
  const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader",
    `--remote-debugging-port=${dep}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "logo-aplicada-"))}`, "about:blank"], { stdio: "ignore" });
  let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch(`http://127.0.0.1:${dep}/json/list`)).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
  const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
  let n = 0; const p = new Map();
  ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (m.method === "Runtime.consoleAPICalled") console.log("console:", m.params.args.map(a => a.value ?? a.description).join(" ")); p.get(m.id)?.(m); p.delete(m.id); });
  const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text); return r.result?.result?.value; };
  await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Network.enable"); await cdp("Network.setCacheDisabled", { cacheDisabled: true });
  const ir = async (caminho, pronta) => { await cdp("Page.navigate", { url: `http://127.0.0.1:${porta}${caminho}` }); for (let i = 0; i < 240 && !(await js(pronta).catch(() => false)); i++) await sleep(250); if (!(await js(pronta))) throw new Error("a página não ficou pronta: " + caminho); };
  const fechar = () => { try { ws.close(); } catch {} chrome.kill(); srv.close(); };
  return { js, ir, fechar };
}
