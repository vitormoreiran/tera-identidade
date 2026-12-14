/* Os objetos em desenho técnico (09/12) para public/sistema/pdf/objetos/.
     node scripts/objetos/exportar.mjs [pasta]
   Abre pagina.html no Chrome sem janela, desenha cada objeto em 2× e grava o PNG reduzido (precisa do Python com PIL). */
import { spawn, spawnSync } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), sleep = ms => new Promise(r => setTimeout(r, ms));
const saida = process.argv[2] ?? join(RAIZ, "public/sistema/pdf/objetos"); mkdirSync(saida, { recursive: true });
const TIPO = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".png": "image/png" };
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); try {
  const b = readFileSync(c === "/" ? join(AQUI, "pagina.html") : join(RAIZ, "public", c));
  r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8813, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--remote-debugging-port=9513", `--user-data-dir=${mkdtempSync(join(tmpdir(), "obj-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9513/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
const tmp = mkdtempSync(join(tmpdir(), "obj-png-"));
try { await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Page.navigate", { url: "http://127.0.0.1:8813/" });
  for (let i = 0; i < 80 && !(await js("!!window.PRONTA")); i++) await sleep(250);
  for (const o of await js("OBJETOS")) {
    const grande = join(tmp, `${o}.png`); writeFileSync(grande, Buffer.from((await js(`DESENHA(${JSON.stringify(o)})`)).split(",")[1], "base64"));
    const r = spawnSync("python", ["-c", "import sys; from PIL import Image; im=Image.open(sys.argv[1]); im.resize((im.width//2, im.height//2), Image.LANCZOS).save(sys.argv[2], optimize=True)", grande, join(saida, `${o}.png`)], { stdio: "inherit" });
    if (r.status) throw new Error("python " + r.status);
  }
  console.log("objetos em", saida);
} finally { ws.close(); chrome.kill(); srv.close(); rmSync(tmp, { recursive: true, force: true }); }
