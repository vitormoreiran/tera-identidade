# A rodada de dezembro na coletânea (/movimentos), 07/12/2026: o que saiu da
# tábua de aprovação (public/aprovacao-logo, rodadas 1 a 4) e o que o livro
# ganhou em movimento e em imagem depois de 26/11. O catalogo.py não alcança
# isso (o inventário parou em 26/11), então esta lista é feita à mão.
# As recusadas da tábua só existiam em public/aprovacao-logo/r2, que não vai
# para o site: elas são convertidas para public/media/todos (H.264, até
# 1280 px, sem som), como no catálogo.
# Uso: python dezembro.py  →  src/lib/sistema/movimentos-dezembro.json
import json, os, subprocess, datetime, hashlib

SITE = r"C:\Users\vitor\Desktop\téra\ENTREGA\tera-identidade"
PUB = SITE + r"\public"
FF = r"C:\Users\vitor\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.0.2-full_build\bin"
R2 = "/aprovacao-logo/r2/"
DOIS = ("16x9", "9x16")

def par(serie, titulo, molde, logo=True, fmts=DOIS):
    return [(serie, f"{titulo} · {f}", molde.format(f), logo) for f in fmts]

FINAL = "O conjunto final da p. 9 · aprovado em 07/12"
FORA = "Fora na tábua de 07/12"
L = []
L += par(FINAL, "Acento · Abre", "/media/movimento-oficial/tera-bradesco_movimento_acento-abre_{}.mp4", fmts=("16x9", "4x5"))
L += par(FINAL, "Logo pelo espaço", "/media/movimento-oficial/tera-bradesco_movimento_logo-pelo-espaco_{}.mp4")
L += par(FINAL, "Revelação pela luz", "/media/movimento-logo/tera-bradesco_logo-movimento_revelacao_{}.mp4")
L += par(FINAL, "1A · Assinatura, no preto", "/media/movimento-logo/tera-bradesco_logo-movimento_assinatura_{}.mp4")
L += par(FINAL, "1B · Luz, no preto", "/media/movimento-logo/tera-bradesco_logo-movimento_luz_{}.mp4")
L += par(FINAL, "1C · Matéria, no preto", "/media/movimento-logo/tera-bradesco_logo-movimento_materia_{}.mp4")
L += par(FINAL, "Pontos · areia", "/media/movimento-logo/tera-bradesco_logo-movimento_pontos-areia_{}.mp4")
L += par(FINAL, "Pontos · crescimento", "/media/movimento-logo/tera-bradesco_logo-movimento_pontos-crescimento_{}.mp4")
L += par(FINAL, "Desdobra", "/media/movimento-logo/tera-bradesco_logo-movimento_desdobra_{}.mp4")

L += par(FORA, "1A · Assinatura, no fundo de fios", "/media/acervo/logo-a-assinatura_{}.mp4")
L += par(FORA, "1B · Luz, no fundo de fios", "/media/acervo/logo-b-luz_{}.mp4")
L += par(FORA, "1C · Matéria, no fundo de fios", "/media/acervo/logo-c-materia_{}.mp4")
L += par(FORA, "Barra de luz", "/media/movimento-oficial/tera-bradesco_movimento_barra-de-luz_{}.mp4")
L += [(FORA, "Matéria · vertical · 4x5", "/media/movimento-oficial/tera-bradesco_movimento_materia-vertical_4x5.mp4", True),
      (FORA, "Pontos · crescimento, a de 26/11 · 16x9", "/media/movimento-oficial/tera-bradesco_movimento_pontos-crescimento-vertical_16x9.mp4", True),
      (FORA, "Pontos · fiadas, a de 26/11 · 16x9", "/media/movimento-oficial/tera-bradesco_movimento_pontos-fiadas-vertical_16x9.mp4", True)]
for nome, tit in [("movimento_pontos-fiadas", "Pontos · fiadas, refeita"),
                  ("movimento_pontos-fiadas-letras-vertical", "Pontos · fiadas por letra · vertical"),
                  ("movimento_pontos-fiadas-letras-horizontal", "Pontos · fiadas por letra · horizontal"),
                  ("movimento_materia-nuvem", "Matéria · nuvem"),
                  ("movimento_materia-trama-vertical", "Matéria · trama · vertical"),
                  ("movimento_materia-trama-horizontal", "Matéria · trama · horizontal"),
                  ("movimento_logo-pela-luz", "Logo pela luz, a de 04/12"),
                  ("movimento_logo-pelo-espaco-com-luz", "Logo pelo espaço com a luz"),
                  ("movimento_logo-pelo-espaco-barra-de-luz", "Logo pelo espaço · só a barra de luz")]:
    L += par(FORA, tit, R2 + "tera-bradesco_" + nome + "_{}.mp4")

ACERVO = "O acervo do livro"
for k, tit in [("cena-a-linhas", "Cena · linhas"), ("cena-b-leque", "Cena · leque"), ("cena-c-luz", "Cena · luz"),
               ("texto-a-palavra", "Texto · palavra"), ("texto-b-campo", "Texto · campo"), ("texto-c-letreiro", "Texto · letreiro"),
               ("transicao-a-nuvem", "Transição · nuvem"), ("transicao-b-frente", "Transição · frente"), ("transicao-c-travessia", "Transição · travessia")]:
    L += par(ACERVO, tit, f"/media/acervo/{k}_{{}}.mp4", logo=False)

KV = "O key visual"
L += par(KV, "Key visual · claro", "/media/kv/tera-bradesco_key-visual_{}.mp4", False, ("16x9", "9x16", "32x17"))
L += par(KV, "Key visual · escuro", "/media/kv/tera-bradesco_key-visual-escuro_{}.mp4", False, ("16x9", "9x16", "32x17"))
CENAS = "As cenas da Matéria · gerador de cenas"
for k, tit in [("sala-de-led", "Sala de LED"), ("saguao", "Saguão"), ("escada", "Escada")]:
    L += par(CENAS, tit, f"/media/imagem/cena-{k}_{{}}.mp4", logo=False)
PG = "Os posts e a grade em movimento"
for k, tit in [("post-1-por-que", "Post 1 · por quê"), ("post-2-o-que", "Post 2 · o quê"), ("post-3-pra-onde", "Post 3 · pra onde")]:
    L.append((PG, tit + " · 4x5", f"/media/posts/{k}_4x5.mp4", False))
L += [(PG, "A grade · apresentação", "/sistema/site/grid/apresentacao.mp4", False),
      (PG, "A grade · tela", "/sistema/site/grid/video-tela.mp4", False),
      (PG, "A grade · story", "/sistema/site/grid/video-story.mp4", False)]

IM = "As imagens"
for k, tit in [("post-1-por-que", "Post 1 · por quê"), ("post-2-o-que", "Post 2 · o quê"), ("post-3-pra-onde", "Post 3 · pra onde")]:
    L.append((IM, tit, f"/media/posts/{k}_4x5.jpg", False))
for f in ("16x9", "9x16", "32x17"):
    L.append((IM, f"Key visual · escuro · {f}", f"/sistema/site/kv/tera-bradesco_key-visual-escuro_{f}.jpg", False))
for k in (1, 2, 3):
    L.append((IM, f"Textura no Cal · {k}", f"/sistema/pdf/cal/textura-cal-{k}.jpg", False))
for k, tit in [("kv", "key visual"), ("kvcal", "key visual no Cal"), ("tela", "tela"), ("story", "story"), ("carrossel", "carrossel"),
               ("comunicado", "comunicado"), ("programacao", "programação"), ("sobre", "sobre"), ("emcima", "em cima"), ("tipo", "tipografia")]:
    L.append((IM, f"A grade · {tit}", f"/sistema/site/grid/comp-{k}.jpg", False))
AP = "As aplicações"
pecas = PUB + r"\sistema\oficial\pecas"
for a in sorted(os.listdir(pecas)):
    if a[:2].isdigit() and int(a[:2]) >= 19:
        tit = a[3:-4].replace("aplicacoes-", "").replace("-", " ")
        L.append((AP, tit[:1].upper() + tit[1:], f"/sistema/oficial/pecas/{a}", False))

def probe(p):
    r = subprocess.run([FF + r"\ffprobe.exe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "json", p],
                       capture_output=True, text=True, encoding="utf-8")
    s = json.loads(r.stdout)["streams"][0]
    return s["width"], s["height"]

def converter(origem, destino):
    if os.path.exists(destino): return
    subprocess.run([FF + r"\ffmpeg.exe", "-v", "error", "-y", "-i", origem, "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "23",
                    "-vf", "scale='min(1280,iw)':'min(1280,ih)':force_original_aspect_ratio=decrease,scale=trunc(iw/2)*2:trunc(ih/2)*2",
                    "-pix_fmt", "yuv420p", "-movflags", "+faststart", destino], check=True)

saida, vistos = [], set()
for serie, titulo, src, logo in L:
    if src.startswith(R2):   # a recusada sai da tábua para o site
        a = src.split("/")[-1]
        novo = "/media/todos/dezembro_" + a.replace("tera-bradesco_", "")
        converter(PUB + src.replace("/", "\\"), PUB + novo.replace("/", "\\"))
        arquivo, src = a, novo
    else:
        arquivo = src.split("/")[-1]
    p = PUB + src.replace("/", "\\")
    assert os.path.exists(p), src
    assert src not in vistos, src
    vistos.add(src)
    w, h = probe(p)
    saida.append({"id": "dz-" + hashlib.md5(src.encode()).hexdigest()[:10], "rodada": "dezembro", "serie": serie, "titulo": titulo, "src": src,
                  "w": w, "h": h, "data": datetime.date.fromtimestamp(os.path.getmtime(p)).isoformat(), "arquivo": arquivo, "copias": 1, "logo": logo})

json.dump(saida, open(SITE + r"\src\lib\sistema\movimentos-dezembro.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(saida), "peças;", sum(1 for s in saida if s["src"].endswith(".mp4")), "vídeos")
