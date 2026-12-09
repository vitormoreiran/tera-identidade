"""Fundos dos posts: as imagens da primeira entrega (as dez aprovadas em 03/09) e as cenas da generativa.
Cada fundo é um recorte 4:5 do enquadramento aprovado, tirado do original limpo da Matéria
(exports/Sala, 9000 × 4782), sem logo e sem texto. Não gera imagem: só recorta e reduz.

    python scripts/posts/fundos_primeira.py            grava m/p-<ref>.jpg (1080 × 1350)
    python scripts/posts/fundos_primeira.py prova      folha com três cortes por imagem, para escolher fx
"""
import json, sys
from pathlib import Path
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
AQUI = Path(__file__).parent
SALA = Path("G:/Meu Drive/TERA/téra/exports/Sala")
RECORTES = json.loads((Path(__file__).parents[3] / "0-briefing-documentacao/selecao-2026-12-08/recortes.json").read_text("utf-8"))
# ref da aprovada → fx (0 esquerda, .5 centro, 1 direita) do recorte 4:5 dentro do enquadramento aprovado
ESCOLHA = {"v2-03": .5, "v2-04": 0, "v2-01": .5, "v2-07": .5, "v2-02": .5, "v2-05": .5, "v2-06": .5, "v2-09": .5, "v2-10": .5}


# a generativa: as cenas e texturas de fios, cortadas em 4:5 → m/g-<nome>.jpg
PDF = Path(__file__).parents[2] / "public/sistema/pdf"
GENERATIVA = {"saguao": ("imagem/cena-saguao_9x16.jpg", .5), "escada": ("imagem/cena-escada_9x16.jpg", .5),
              "sala": ("imagem/cena-sala-de-led_9x16.jpg", .5), "cal": ("imagem/textura-cal.jpg", .5), "fios": ("texturas/textura-2.jpg", .5)}


def aprovado(ref):
    r = RECORTES[ref]
    im = Image.open(SALA / f"tera-materia-1788116225694 {r['limpo']}.png").convert("RGB")
    x, y, w, h = r["caixa"]
    im = im.crop((x, y, x + w, y + h))          # fora da foto vira preto, como na aprovada
    return im.rotate(-r["giro"], expand=True) if r["giro"] else im


def quatro_por_cinco(im, fx, lado=1080):
    w, h = im.size
    if w / h > .8: cw, ch = round(h * .8), h
    else: cw, ch = w, round(w / .8)
    x0, y0 = round((w - cw) * fx), round((h - ch) / 2)
    return im.crop((x0, y0, x0 + cw, y0 + ch)).resize((lado, round(lado * 1.25)), Image.LANCZOS)


if __name__ == "__main__":
    prova = sys.argv[1:2] == ["prova"]
    tiras = []
    for ref, fx in ESCOLHA.items():
        im = aprovado(ref)
        if prova:
            tiras.append([quatro_por_cinco(im, k).resize((216, 270)) for k in (0, .5, 1)])
        else:
            quatro_por_cinco(im, fx).save(AQUI / "m" / f"p-{ref}.jpg", quality=92)
            quatro_por_cinco(im, fx, 1296).save(AQUI / "m" / f"pg-{ref}.jpg", quality=92)   # 1,2×: para a câmera lenta (montar_grid.py)
            print("m/p-%s.jpg" % ref)
    if not prova:
        for nome, (arq, fx) in GENERATIVA.items():
            quatro_por_cinco(Image.open(PDF / arq).convert("RGB"), fx).save(AQUI / "m" / f"g-{nome}.jpg", quality=92)
            print("m/g-%s.jpg" % nome)
    if prova:
        folha = Image.new("RGB", (3 * 226 + 10, len(tiras) * 280 + 10), (26, 26, 26))
        for j, t in enumerate(tiras):
            for i, m in enumerate(t): folha.paste(m, (10 + i * 226, 10 + j * 280))
        folha.save(sys.argv[2] if len(sys.argv) > 2 else AQUI / "_prova-fundos.jpg", quality=85)
