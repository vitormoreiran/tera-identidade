/* As peças em camadas (10/12), para as edições manuais: um SVG por peça, com texto vivo, logo em vetor,
   imagem em máscara e grupos nomeados (camadas.js). Abre no Illustrator e no Figma.
     node scripts/grid-novo/camadas.mjs [peças]     as 42 aplicações e as 10 composições do grid
   Sai em ENTREGA/7-edicoes-manuais/09_pecas-em-camadas/{aplicacoes,grid}/, com conferencia.txt: a diferença
   média entre o SVG e a imagem da peça (0 a 255; abaixo de 2 é o mesmo desenho, com o texto suavizado de outro jeito). */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), sleep = ms => new Promise(r => setTimeout(r, ms));
const PEDIDAS = process.argv.slice(2), SAI = join(RAIZ, "../7-edicoes-manuais/09_pecas-em-camadas");
const TIPO = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png" };
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); try {
  const b = c === "/" ? readFileSync(join(AQUI, "pagina.html"), "utf8") + '<script src="/x/aplicacoes.js"></script><script src="/x/camadas.js"></script>' : readFileSync(c.startsWith("/m/") ? join(AQUI, c) : c.startsWith("/x/") ? join(AQUI, c.slice(3)) : join(RAIZ, "public", c));
  r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8796, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--remote-debugging-port=9482", `--user-data-dir=${mkdtempSync(join(tmpdir(), "cam-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9482/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
try {
  await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Page.navigate", { url: "http://127.0.0.1:8796/" });
  for (let i = 0; i < 120 && !(await js("!!window.PRONTA && !!window.APL_PRONTA && !!window.CAMADAS").catch(() => false)); i++) await sleep(250);
  await js("APL_PRONTA()"); await js("CAMADAS_PREPARA()");
  const NOMES = JSON.parse(await js("CAMADAS_NOMES()")), linhas = [];
  for (const fonte of ["apl", "grid"]) {
    const pasta = join(SAI, fonte === "apl" ? "aplicacoes" : "grid"); mkdirSync(pasta, { recursive: true });
    for (const nome of NOMES[fonte].filter(x => !PEDIDAS.length || PEDIDAS.includes(x))) {
      const r = JSON.parse(await js(`CAMADAS(${JSON.stringify(nome)}, "${fonte}")`)), arq = fonte === "grid" ? `composicao-${nome}` : nome;
      writeFileSync(join(pasta, `${arq}.svg`), r.svg);
      const l = `${fonte === "apl" ? "aplicacoes" : "grid"}/${arq}.svg  diferença ${r.conf.media}  pixels fora ${r.conf.fora}%  ordem ${r.ordem}  ${Object.entries(r.tipos).map(([t, q]) => `${t} ${q}`).join(", ")}  ${(r.svg.length / 1e6).toFixed(1)} MB`;
      linhas.push(l); console.log(l);
    }
  }
  if (!PEDIDAS.length) writeFileSync(join(SAI, "conferencia.txt"), linhas.join("\n") + "\n");
} finally { ws.close(); chrome.kill(); srv.close(); }
