"""As placas da primeira entrega para a aplicação da Assinatura (08/12): a imagem aprovada, parada, com uma câmera
lenta em loop (só desliza; sem retoque), quadro a quadro, no formato da peça. Vão para PLACAS/primeira-<ref>_<f>/.
    python scripts/acervo/placas_primeira.py
    FORMATOS=16x9 EXTRA="&cena=primeira-v2-01&nq=384&logo=branco" NOME=primeira-v2-01 node scripts/acervo/acervo.mjs aplicacao-assinatura
"""
import json, os, subprocess, tempfile
from pathlib import Path
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
AQUI = Path(__file__).parent; RAIZ = AQUI.parents[1]
PLACAS = Path(os.environ.get("PLACAS", Path(tempfile.gettempdir()) / "tera-acervo-placas"))
SALA = Path("G:/Meu Drive/TERA/téra/exports/Sala")
DIM = {"16x9": (1920, 1080), "4x5": (1080, 1350), "9x16": (1080, 1920)}
N, D = 384, 12.8   # a duração da Assinatura


def v2_02_vertical():   # a escada rolante: o enquadramento aprovado, cortado em 9:16 no original limpo
    r = json.loads((RAIZ.parent / "0-briefing-documentacao/selecao-2026-12-08/recortes.json").read_text("utf-8"))["v2-02"]
    x, y, w, h = r["caixa"]; cw = round(h * 9 / 16); x += (w - cw) // 2
    im = Image.open(SALA / f"tera-materia-1788116225694 {r['limpo']}.png").convert("RGB").crop((x, y, x + cw, y + h)).resize((1296, 2304), Image.LANCZOS)
    p = Path(tempfile.gettempdir()) / "v2-02_9x16.jpg"; im.save(p, quality=92); return p


FONTES = {("v2-01", "16x9"): RAIZ / "scripts/key-visual/v2-01_16x9.jpg",
          ("v2-03", "4x5"): RAIZ / "scripts/posts/m/pg-v2-03.jpg",
          ("v2-02", "9x16"): None}
for (ref, f), src in FONTES.items():
    src = src or v2_02_vertical(); W, H = DIM[f]; GW, GH = round(W * 1.2), round(H * 1.2); dx, dy = (GW - W) // 2, (GH - H) // 2
    d = PLACAS / f"primeira-{ref}_{f}"; d.mkdir(parents=True, exist_ok=True)
    vf = (f"scale={GW}:{GH}:force_original_aspect_ratio=increase:flags=lanczos,crop={GW}:{GH},"
          f"crop={W}:{H}:x='{dx}+{dx * .9:.0f}*sin(2*PI*t/{D})':y='{dy}+{dy * .8:.0f}*sin(2*PI*t/{D}+1.3)'")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-framerate", "30", "-i", str(src), "-vf", vf, "-frames:v", str(N), "-q:v", "3", "-start_number", "0", str(d / "q%04d.jpg")], check=True)
    print(d, len(list(d.glob("*.jpg"))))
