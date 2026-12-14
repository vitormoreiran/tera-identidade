"""A primeira entrega (as dez aprovadas em 03/09), refeita com a logo oficial (09/12, plano completo, item E).
Tira de cada original limpo da Matéria (exports/Sala, 9000 × 4782) o enquadramento aprovado (recortes.json) e grava:
  m/v2-NN.jpg          o enquadramento aprovado, inteiro (16:9 em 2400 × 1350; os quadrados em 1620 × 1620)
  m/v2-NN_4x5.jpg      os quadrados também em 4:5: o mesmo centro, com mais da própria imagem em cima e embaixo
                       (o original é maior que o quadro aprovado); onde a foto acaba, o preto, como na aprovada
  PLACAS/primeira-v2-NN_16x9/   as placas da Assinatura (câmera lenta em laço, só desliza), como em scripts/acervo/placas_primeira.py
Não gera imagem: só recorta no enquadramento aprovado, gira como na aprovada e reduz. A v2-06 fica fora (o original
limpo dela não foi achado).
    python scripts/grid-novo/primeira.py [placas]
"""
import json, os, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
AQUI = Path(__file__).parent; RAIZ = AQUI.parents[1]
SALA = Path("G:/Meu Drive/TERA/téra/exports/Sala")
REC = json.loads((RAIZ.parent / "0-briefing-documentacao/selecao-2026-12-08/recortes.json").read_text("utf-8"))
PLACAS = Path(os.environ.get("PLACAS", Path(tempfile.gettempdir()) / "tera-acervo-placas"))
M = AQUI / "m"


def original(ref):
    r = REC[ref]; im = Image.open(SALA / f"tera-materia-1788116225694 {r['limpo']}.png").convert("RGB")
    if r["giro"]: im = im.rotate(r["giro"], expand=True)
    return im, r["caixa"]


def corta(im, x, y, w, h):   # fora da foto vira preto, como na aprovada
    return im.crop((x, y, x + w, y + h))


def grava(im, nome, W, H):
    im.resize((W, H), Image.LANCZOS).save(M / f"{nome}.jpg", quality=92); print(nome, W, H)


for ref in ["v2-01", "v2-03", "v2-04", "v2-05"]:
    im, (x, y, w, h) = original(ref); grava(corta(im, x, y, w, h), ref, 2400, 1350)
for ref in ["v2-07", "v2-08", "v2-09", "v2-10"]:
    im, (x, y, w, h) = original(ref); grava(corta(im, x, y, w, h), ref, 1620, 1620)
    h2 = round(w * 5 / 4); y2 = y - (h2 - h) // 2; y2 = max(min(y2, im.height - h2), 0) if h2 <= im.height else y2
    grava(corta(im, x, y2, w, h2), f"{ref}_4x5", 1296, 1620)

if "placas" in sys.argv:
    N, D = 384, 12.8   # a duração da Assinatura
    for ref in ["v2-04", "v2-05"]:
        W, H = 1920, 1080; GW, GH = round(W * 1.2), round(H * 1.2); dx, dy = (GW - W) // 2, (GH - H) // 2
        d = PLACAS / f"primeira-{ref}_16x9"; d.mkdir(parents=True, exist_ok=True)
        vf = (f"scale={GW}:{GH}:force_original_aspect_ratio=increase:flags=lanczos,crop={GW}:{GH},"
              f"crop={W}:{H}:x='{dx}+{dx * .9:.0f}*sin(2*PI*t/{D})':y='{dy}+{dy * .8:.0f}*sin(2*PI*t/{D}+1.3)'")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-framerate", "30", "-i", str(M / f"{ref}.jpg"), "-vf", vf,
                        "-frames:v", str(N), "-q:v", "3", "-start_number", "0", str(d / "q%04d.jpg")], check=True)
        print(d, len(list(d.glob("*.jpg"))))
