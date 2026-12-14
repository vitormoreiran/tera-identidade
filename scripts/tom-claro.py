"""Gera src/components/sistema/tom-claro.css (11/12).

Nas seções de tom claro (da Abertura até Imagem), as páginas ficam no fundo da seção, Cal,
sem editar as páginas: o que era escuro vira Cal, o texto claro vira Subsolo, os fios
brancos viram pretos. As superfícies claras (bg-branco) ficam como estão.
Os vídeos em preto e branco de fundo escuro (os movimentos da logo, a abertura do grid)
se invertem e multiplicam com o fundo; os de fundo claro só multiplicam.

Rodar de novo quando as páginas ganharem classes de cor novas:
    python scripts/tom-claro.py
"""
import pathlib, re

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "src/components/sistema/tom-claro.css"
CAL, SUBSOLO = "#F7F7F5", "#0A0A0A"

# cor de antes -> cor no tom claro
CLARO = {"branco": SUBSOLO, "white": SUBSOLO}           # o claro sobre o escuro vira escuro
ESCURO = {"preto": CAL, "black": CAL}                   # o escuro vira Cal
CINZAS = {"#111110": "#ECECE9", "#111": "#ECECE9", "#121211": "#ECECE9", "#171716": "#E8E8E4",
          "#1a1a19": "#E4E4E0", "#050505": CAL, "#0a0a0a": CAL}

PROPS = {"text": "color", "bg": "background-color", "border": "border-color", "decoration": "text-decoration-color",
         "outline": "outline-color", "ring": "--tw-ring-color", "divide": "border-color", "placeholder": "color",
         "from": "--tw-gradient-from", "via": "--tw-gradient-via", "to": "--tw-gradient-to"}

padrao = re.compile(r"((?:[a-z-]+:)*)(text|bg|border|decoration|outline|ring|divide|from|via|to)-(branco|preto|white|black|\[#[0-9a-fA-F]{3,8}\])(/(?:[0-9.]+|\[[0-9.]+\]))?(?=[\s\"'`}])")

def esc(c):
    return re.sub(r"([:/\[\].#])", r"\\\1", c)

def cor_nova(nome):
    if nome in CLARO: return CLARO[nome]
    if nome in ESCURO: return ESCURO[nome]
    if nome.startswith("["):
        h = nome[1:-1].lower()
        return CINZAS.get(h)
    return None  # bg-branco e text-preto ficam

classes = set()
for f in (RAIZ / "src/components").rglob("*.tsx"):
    for m in padrao.finditer(f.read_text(encoding="utf-8")):
        classes.add(m.group(0))

linhas = []
for c in sorted(classes):
    m = padrao.fullmatch(c) or re.fullmatch(padrao.pattern.replace(r"(?=[\s\"'`}])", ""), c)
    variantes, util, nome, alfa = m.group(1), m.group(2), m.group(3), m.group(4)
    if nome in ("branco", "white") and util in ("bg",) and not alfa:
        continue  # a superfície clara fica
    if nome == "preto" and util == "text":
        continue  # o texto escuro (sobre superfície clara) fica
    nova = cor_nova(nome)
    if not nova:
        continue
    if alfa:
        a = alfa[1:].strip("[]")
        pct = float(a) * 100 if float(a) <= 1 and "." in a else float(a)
        valor = f"color-mix(in oklab, {nova} {pct:g}%, transparent)"
    else:
        valor = nova
    prop = PROPS[util]
    if util == "placeholder":
        continue
    seletor = "." + esc(c)
    vs = [v for v in variantes.split(":") if v]
    pre = ""
    for v in vs:
        if v in ("hover", "focus", "focus-visible", "active"):
            seletor += ":" + v
        elif v == "group-hover":
            pre = ".group:hover "
        elif v in ("md", "lg", "sm", "xl", "motion-reduce", "selection"):
            seletor = None; break
        else:
            seletor = None; break
    if not seletor:
        continue
    decl = f"{prop}: {valor}"
    linhas.append(f".tom-claro {pre}{seletor} {{ {decl}; }}")

css = f"""/* Gerado por scripts/tom-claro.py: não editar à mão.
   O tom claro das seções da Abertura até Imagem (11/12). */

.tom-claro {{ background-color: {CAL}; color: {SUBSOLO}; }}

/* os vídeos: a logo em movimento da p. 10 tem a versão própria sobre o Cal (tom-video.tsx, em 1080);
   um vídeo preto e branco de fundo escuro que ainda não tenha a dele inverte e multiplica com o Cal.
   A abertura do grid (p. 19) tem foto e cotas vermelhas: fica como é, um painel escuro.
   Os vídeos de fundo Cal (o texto em movimento, p. 22 e 24) já se juntam ao fundo sozinhos. */
.tom-claro video[src*="/movimento-logo/"],
.tom-claro video[src*="/movimento-oficial/"] {{ filter: invert(1); mix-blend-mode: multiply; }}

/* as cotas (vermelho a 22%) multiplicam: sobre o traço preto ficam pretas, no fundo ficam rosadas (p. 7) */
.tom-claro svg [fill="#e5352b"][fill-opacity] {{ mix-blend-mode: multiply; }}

/* as logos e grafismos brancos direto no fundo da página viram pretos */
.tom-claro img[src$="_branco.svg"]:not(.tom-claro :is(div.bg-preto, [style*="background"], [class*="bg-[#"]) img) {{ filter: invert(1); }}
/* a amostra de Cal (paleta) ganha um fio, para não sumir no fundo Cal */
.tom-claro [style*="background:#F7F7F5"] {{ box-shadow: inset 0 0 0 1px color-mix(in oklab, {SUBSOLO} 12%, transparent); }}
/* o painel escuro que mostra a versão branca (versões e cores) continua escuro */
.tom-claro div.bg-preto:has(> img[src$="_branco.svg"], > * > img[src$="_branco.svg"]) {{ background-color: {SUBSOLO}; color: {CAL}; }}

""" + "\n".join(linhas) + "\n"
SAIDA.write_text(css, encoding="utf-8", newline="\n")
print(f"{len(linhas)} regras em {SAIDA.relative_to(RAIZ)}")
