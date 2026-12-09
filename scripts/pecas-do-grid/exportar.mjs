/* As figuras do grid (formatos, composições, construção) para public/sistema/oficial,
   e as entradas delas em src/lib/sistema/pecas-oficiais.json.
     node scripts/pecas-do-grid/exportar.mjs            grava no site
     node scripts/pecas-do-grid/exportar.mjs <pasta>    grava só as imagens, na pasta
   Serve public/ numa porta própria, sem cache, com o perfil do Chrome novo a cada vez. */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), sleep = ms => new Promise(r => setTimeout(r, ms));
const saida = process.argv[2] ?? join(RAIZ, "public/sistema/oficial"), noSite = !process.argv[2];
const TIPO = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf" };
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); try { const b = readFileSync(c === "/" ? join(AQUI, "pagina.html") : join(RAIZ, "public", c)); r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8791, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--remote-debugging-port=9477", `--user-data-dir=${mkdtempSync(join(tmpdir(), "pecas-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 60 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9477/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
try {
  await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Page.navigate", { url: "http://127.0.0.1:8791/" + (process.env.COTA ? "?cota=" + process.env.COTA : "") });
  for (let i = 0; i < 60 && !(await js("!!window.PRONTA")); i++) await sleep(250);
  const { out, ...resto } = JSON.parse(await js("TUDO()"));
  for (const d of ["pecas", "construcao"]) mkdirSync(join(saida, d), { recursive: true });
  for (const [a, , d] of out) writeFileSync(join(saida, a), Buffer.from(d.split(",")[1], "base64"));
  if (noSite) { const j = join(RAIZ, "src/lib/sistema/pecas-oficiais.json"), antes = JSON.parse(readFileSync(j, "utf8")).filter(x => !["formatos", "possibilidades", "composicoes", "cartaz"].includes(x.c));
    writeFileSync(j, "[\n" + [...out.filter(x => x[1]).map(([a, x]) => ({ a: a.slice(6), ...x })), ...antes].map(x => " " + JSON.stringify(x)).join(",\n") + "\n]\n"); }
  console.log(out.length, "figuras em", saida, JSON.stringify(resto));
} finally { ws.close(); chrome.kill(); srv.close(); }
