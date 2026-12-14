"""A logo em movimento em 1080, nas duas versões e nos quatro formatos (11/12/2026).

Cada um dos oito movimentos da p. 10 sai em 16:9, 9:16, 4:5 e 1:1, cada formato em dois arquivos, do mesmo quadro:
  preto: a logo em Cal sobre o Subsolo;
  cal:   a logo em Subsolo sobre o Cal (a luminosidade invertida, ponto a ponto; a cor fica: a luz dourada continua quente).
As cores são exatas: o fundo é #0A0A0A (ou #F7F7F5) e a logo, #F7F7F5 (ou #0A0A0A).

As fontes, todas sem perda ou quase (os geradores, em 1080), na pasta BRUTO:
    CRF=8 node scripts/movimento-logo/exportar.mjs <BRUTO> acento 16x9,9x16,4x5,1x1
    CRF=8 node scripts/movimento-logo/exportar.mjs <BRUTO> so,revela 16x9,9x16,4x5,1x1
    PNG=1 CRF=8 FUNDO=preto FORMATOS=16x9,9x16,4x5,1x1 SAIDA=<BRUTO> node scripts/acervo/acervo.mjs logo-a-assinatura logo-b-luz logo-d-desdobra
    FORMATOS=4x5,1x1 SAIDA=<BRUTO>/pontos node scripts/pontos-oficial/pontos.mjs crescimento     (o 16:9 e o 9:16 são os de 07/12)
    python 6-ferramentas/geradores/gravar_oficial.py <BRUTO>/aparecimento --so aparecimento --porta 8766
        (com a pasta 6-ferramentas servida em 8766: python -m http.server 8766)

    python scripts/logo-1080/duas.py <BRUTO> [<BRUTO_P10>] [--so-p10]

O padrão da p. 10 do site (11/12): o 16:9 com a logo horizontal e o 9:16 com a vertical. Cinco não seguem nos arquivos
(a Assinatura, o Acento, a Logo pelo espaço e a Revelação usam a horizontal no 9:16; os Pontos, a vertical no 16:9):
para a p. 10 eles saem à parte, só a versão cal, com o nome da logo (…_vertical_cal_9x16, …_horizontal_cal_16x9), em BRUTO_P10:
    VERTICAL=1 CRF=8 node scripts/movimento-logo/exportar.mjs <BRUTO_P10> acento,so,revela 9x16
    EXTRA="&vertical=1" PNG=1 CRF=8 FUNDO=preto FORMATOS=9x16 SAIDA=<BRUTO_P10> node scripts/acervo/acervo.mjs logo-a-assinatura
    EXTRA="&versao=horizontal" FORMATOS=16x9 SAIDA=<BRUTO_P10>/pontos node scripts/pontos-oficial/pontos.mjs crescimento
Saída: ENTREGA/05_movimento/logo/<nn>_<movimento>/ (os 8 arquivos de cada movimento)
       e, para o site, a versão cal dos formatos da p. 10 em public/media/movimento-logo-1080/ (as seções claras do livro)."""
import os, shutil, subprocess, sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ENTREGA = os.path.dirname(RAIZ)
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
BRUTO = ARGS[0]
BRUTO_P10 = ARGS[1] if len(ARGS) > 1 else None
SO_P10 = "--so-p10" in sys.argv
ARQ = os.path.join(ENTREGA, "05_movimento", "logo")
SITE = os.path.join(RAIZ, "public", "media", "movimento-logo-1080")
P7 = os.path.join(ENTREGA, "0-briefing-documentacao", "passo-a-passo-2026-12-03", "refeitas-07-12", "pontos")
FMTS = ("16x9", "9x16", "4x5", "1x1")

def b(*n): return os.path.join(BRUTO, *n)
# os oito, na ordem da p. 10: (nome, fonte do formato, o nível que conta como preto, os formatos que o site usa)
M = [
    ("assinatura", lambda f: b(f"tera-bradesco_logo-a-assinatura_preto_{f}.mp4"), 0, ("16x9",)),
    # o Aparecimento: a logo horizontal no 16:9, a vertical nos outros
    ("aparecimento", lambda f: b("aparecimento", f"tera-bradesco_movimento_aparecimento-{'horizontal' if f == '16x9' else 'vertical'}_{f}.mp4"), 0, ("16x9", "9x16")),
    ("desdobra", lambda f: b(f"tera-bradesco_logo-d-desdobra_preto_{f}.mp4"), 0, ("16x9", "9x16")),
    ("acento", lambda f: b(f"tera-bradesco_movimento_acento-abre_{f}.mp4"), 0, ("16x9",)),
    ("luz", lambda f: b(f"tera-bradesco_logo-b-luz_preto_{f}.mp4"), 0, ("16x9", "9x16")),
    ("pontos-crescimento", lambda f: os.path.join(P7, f"tera-bradesco_movimento_pontos-crescimento_{f}.mp4") if f in ("16x9", "9x16")
        else b("pontos", f"tera-bradesco_movimento_pontos-crescimento_{f}.mp4"), 6, ("9x16",)),
    ("logo-pelo-espaco", lambda f: b(f"tera-bradesco_movimento_logo-pelo-espaco_{f}.mp4"), 0, ("16x9",)),
    ("revelacao", lambda f: b(f"tera-bradesco_movimento_revelacao-pela-luz_{f}.mp4"), 0, ("16x9",)),
]
SUB, CAL = (10, 10, 10), (247, 247, 245)

def lut(cor, p0):
    # os geradores desenham em Subsolo (10) e Cal (247), às vezes em #000 e #FFF: tudo até lo é preto, tudo a partir de 247 é branco
    lo, hi = max(p0, 10), 247
    v = f"clip((val-{lo})*255/{hi - lo},0,255)"
    ch = []
    for k, c in zip("rgb", range(3)):
        a, z = (SUB[c], CAL[c]) if cor == "preto" else (CAL[c], SUB[c])
        ch.append(f"{k}='{a}+({v})*({z - a})/255'")
    return "lutrgb=" + ":".join(ch)

ENC = ["-an", "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-pix_fmt", "yuv420p",
       "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart"]
def converte(fonte, cor, p0, out):
    # no cal, a inversão leva a cor ao oposto: o giro de 180° no matiz, antes, a devolve (a luz dourada fica dourada, escura);
    # antes da inversão, o giro não toca os cinzas, e o Cal do fundo sai exato
    vf = ("hqdn3d=1.5:1.5:4:4," if p0 else "") + ("hue=h=180," if cor == "cal" else "") + "format=rgb24," + lut(cor, p0) + ",scale=out_range=tv:out_color_matrix=bt709,format=yuv420p"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", fonte, "-vf", vf, *ENC, out], check=True)

os.makedirs(SITE, exist_ok=True)
for k, (nome, fonte, p0, no_site) in enumerate([] if SO_P10 else M, 1):
    d = os.path.join(ARQ, f"{k:02d}_{nome}"); os.makedirs(d, exist_ok=True)
    for fmt in FMTS:
        for cor in ("preto", "cal"):
            out = os.path.join(d, f"tera-bradesco_logo-movimento_{nome}_{cor}_{fmt}.mp4")
            converte(fonte(fmt), cor, p0, out)
            if cor == "cal" and fmt in no_site:
                shutil.copyfile(out, os.path.join(SITE, os.path.basename(out)))
        print(nome, fmt, flush=True)

# o padrão da p. 10: os cinco à parte, só a versão cal, para o site
if BRUTO_P10:
    def b2(*n): return os.path.join(BRUTO_P10, *n)
    for nome, logo, fmt, fonte, p0 in [
        ("assinatura", "vertical", "9x16", b2("tera-bradesco_logo-a-assinatura_preto_9x16.mp4"), 0),
        ("acento", "vertical", "9x16", b2("tera-bradesco_movimento_acento-abre_9x16.mp4"), 0),
        ("logo-pelo-espaco", "vertical", "9x16", b2("tera-bradesco_movimento_logo-pelo-espaco_9x16.mp4"), 0),
        ("revelacao", "vertical", "9x16", b2("tera-bradesco_movimento_revelacao-pela-luz_9x16.mp4"), 0),
        ("pontos-crescimento", "horizontal", "16x9", b2("pontos", "tera-bradesco_movimento_pontos-crescimento_16x9.mp4"), 6),
    ]:
        converte(fonte, "cal", p0, os.path.join(SITE, f"tera-bradesco_logo-movimento_{nome}_{logo}_cal_{fmt}.mp4"))
        print("p. 10:", nome, logo, fmt, flush=True)
