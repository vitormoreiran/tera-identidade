/* As peças da história e os cartazes da logo em camadas (12/12), com o mesmo gravador das outras peças (camadas.js):
   texto vivo, logo em vetor, imagem em máscara, grupos nomeados e a Grade por cima.
     node scripts/grid-novo/camadas-historia.mjs historia [peças]   as peças de 8-mockups/fontes/pecas.js (a pasta 8-mockups fica ao lado de tera-identidade)
     node scripts/grid-novo/camadas-historia.mjs mockups [peças]    (13/12) as outras peças de pecas.js, as dos mockups (04_aplicacoes/mockups/02_diagramados)
     node scripts/grid-novo/camadas-historia.mjs logo [cartazes]    os cartazes da logo (scripts/logo-aplicada/compor.js) no último quadro, o da logo inteira;
                                                                   precisa das camadas e dos fundos que logo-aplicada/camadas.mjs e chave.py deixam em %TEMP%/tera-logo-aplicada
   Sai em ENTREGA/7-edicoes-manuais/09_pecas-em-camadas/{historia,mockups,logo-aplicada}/<peça>.svg, com a diferença média entre o SVG e a peça desenhada
   (0 a 255; abaixo de 2 é o mesmo desenho). Nos cartazes da logo, a logo é o quadro da animação (imagem), no grupo Logo: a animação não é vetor. */
import { spawn } from "node:child_process"; import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, extname } from "node:path"; import { fileURLToPath } from "node:url";
const AQUI = fileURLToPath(new URL(".", import.meta.url)), RAIZ = join(AQUI, "../.."), MOCK = join(RAIZ, "../8-mockups"), LA = join(RAIZ, "scripts/logo-aplicada"), TMP = join(tmpdir(), "tera-logo-aplicada");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MODO = process.argv[2], PEDIDAS = process.argv.slice(3), SAI = join(RAIZ, "../7-edicoes-manuais/09_pecas-em-camadas", MODO === "logo" ? "logo-aplicada" : MODO);
if (!["historia", "mockups", "logo"].includes(MODO)) { console.log("uso: node camadas-historia.mjs historia|mockups|logo [peças]"); process.exit(1); }
/* as peças da história que saem de pecas.js (as outras são composições do grid, em camadas.mjs, ou já foram montadas em SVG) */
const HISTORIA = ["totem-abaixo", "post-chao", "story-escavacao", "carrossel-nome", "post-sala-k", "post-arquitetura", "03-um-lugar", "04-sentidos", "04-programacao"];
/* as peças dos mockups que não são da história (as que entram em 02_diagramados; sala e sala-fundo só existem dentro das cenas) */
const MOCKUPS = ["ooh-fachada", "ooh-totem", "painel-materia", "painel-programacao", "post-estados", "post-linguagens", "post-sentidos", "post-tempo", "site", "nome-16x9", "totem-nome",
  "cartaz-arquitetura", "cartaz-arquitetura-cal", "cartaz-lugar", "cartaz-regeneracao", "cartaz-engenhosidade", "serie-linguagens", "serie-sentidos", "serie-estados", "serie-tempo",
  "cartao-linguagens", "cartao-sentidos", "cartao-estados", "cartao-tempo", "ingresso-12", "ingresso-13", "credencial-6", "credencial-7", "saguao-totem", "saguao-painel", "saguao-parede",
  "parede-chao", "parede-engenhosidade", "sala-letra"];
const TIPO = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".json": "application/json" };
const EXTRA = MODO === "logo" ? '<script src="/x/camadas.js"></script><script src="/la/compor.js"></script>'
  : '<script src="/x/aplicacoes.js"></script><script src="/x/camadas.js"></script><script src="/k/fontes/pecas.js"></script>';
const srv = createServer((q, r) => { const c = decodeURIComponent(q.url.split("?")[0]); try {
  const b = c === "/" ? readFileSync(join(AQUI, "pagina.html"), "utf8") + EXTRA
    : readFileSync(c.startsWith("/m/") ? join(AQUI, c) : c.startsWith("/x/") ? join(AQUI, c.slice(3)) : c.startsWith("/k/") ? join(MOCK, c.slice(3)) : c.startsWith("/la/") ? join(LA, c.slice(4))
      : c.startsWith("/camada/") ? join(TMP, "camadas", c.slice(8)) : c.startsWith("/fundo/") ? join(TMP, "fundos", c.slice(7)) : join(RAIZ, "public", c));
  r.writeHead(200, { "content-type": TIPO[extname(c)] ?? "text/html", "cache-control": "no-store" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(8797, "127.0.0.1");
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--remote-debugging-port=9483", `--user-data-dir=${mkdtempSync(join(tmpdir(), "cam-hist-"))}`, "about:blank"], { stdio: "ignore" });
let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch("http://127.0.0.1:9483/json/list")).json()).find(x => x.type === "page")?.webSocketDebuggerUrl; } catch {} await sleep(250); }
const ws = new WebSocket(url); await new Promise(r => ws.addEventListener("open", r, { once: true }));
let n = 0; const p = new Map(); ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("ERRO", m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); p.get(m.id)?.(m); p.delete(m.id); });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async x => { const r = await cdp("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text); return r.result?.result?.value; };
try {
  await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Page.navigate", { url: "http://127.0.0.1:8797/" });
  const pronta = MODO === "logo" ? "!!window.PRONTA && !!window.CAMADAS && !!window.LA_OK" : "!!window.PRONTA && !!window.APL_PRONTA && !!window.CAMADAS && !!window.K_NOMES";
  let ok = false; for (let i = 0; i < 200 && !ok; i++) { ok = await js(pronta).catch(() => false); if (!ok) await sleep(250); }
  if (!ok) throw new Error("a página não ficou pronta");
  if (MODO === "historia") await js("APL_PRONTA()");
  await js("CAMADAS_PREPARA()");
  mkdirSync(SAI, { recursive: true }); const linhas = [];
  if (MODO === "logo") await js(`window.CAMADAS_LOGO_QUADRO = im => im === LA_tk || (im instanceof HTMLImageElement && im.src.includes("/camada/") && im.src.endsWith(".png"))`);   // o Acento (quadro .jpg inteiro, cena e títulos) fica em Imagem
  const nomes = MODO === "logo" ? Object.keys(JSON.parse(await js("LA_PECAS()"))).filter(x => x.startsWith("cartaz_")) : MODO === "mockups" ? MOCKUPS : HISTORIA;
  for (const nome of nomes.filter(x => !PEDIDAS.length || PEDIDAS.includes(x))) {
    const r = JSON.parse(await js(MODO === "logo"
      ? `(() => { const P = LA[${JSON.stringify(nome)}]; return CAMADAS_DESENHO(P.W, P.H, P.f, null, (c, g) => P.quadro(c, g, P.N - 1, (P.N - 1) / LA_FPS)); })()`
      : `CAMADAS(${JSON.stringify(nome)}, "apl")`));
    const arq = MODO === "logo" ? `tera-bradesco_logo-aplicada_${nome}` : nome;
    writeFileSync(join(SAI, `${arq}.svg`), r.svg);
    const l = `${arq}.svg  diferença ${r.conf.media}  pixels fora ${r.conf.fora}%  ordem ${r.ordem}  ${Object.entries(r.tipos).map(([t, q]) => `${t} ${q}`).join(", ")}  ${(r.svg.length / 1e6).toFixed(1)} MB`;
    linhas.push(l); console.log(l);
  }
  writeFileSync(join(SAI, "conferencia.txt"), linhas.join("\n") + "\n");
} finally { ws.close(); chrome.kill(); srv.close(); }
