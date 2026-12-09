/* Os três primeiros posts (POR QUÊ, O QUÊ, PRA ONDE) em PNG 1080 × 1350.
     node scripts/posts/exportar.mjs [pasta]      (FUNDO=primeira: fundos da primeira entrega)
   Grava as peças, a folha de prova e a folha com o grid em public/sistema/pdf/posts/ (ou na pasta dada). */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), sleep = ms => new Promise(r => setTimeout(r, ms));
const saida = process.argv[2] ?? join(RAIZ, "public/sistema/pdf/posts"); mkdirSync(saida, { recursive: true });
const TIPO = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".webp": "image/webp", ".jpg": "image/jpeg" };
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); try { const b = readFileSync(c === "/" ? join(AQUI, "pagina.html") : c.startsWith("/m/") ? join(AQUI, c) : join(RAIZ, "public", c)); r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8796, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--remote-debugging-port=9482", `--user-data-dir=${mkdtempSync(join(tmpdir(), "posts-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9482/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
const grava = (nome, d) => writeFileSync(join(saida, nome), Buffer.from(d.split(",")[1], "base64"));
try { await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Page.navigate", { url: "http://127.0.0.1:8796/" + (process.env.FUNDO ? `?fundo=${process.env.FUNDO}` : "") });
  for (let i = 0; i < 80 && !(await js("!!window.PRONTA")); i++) await sleep(250);
  const out = JSON.parse(await js("TODAS()")); for (const [a, d] of out) grava(`${a}.png`, d);
  grava("folha.jpg", await js("FOLHA()")); grava("folha-grid.jpg", await js("FOLHA(true)"));
  console.log(out.length, "peças em", saida);
} finally { ws.close(); chrome.kill(); srv.close(); }
