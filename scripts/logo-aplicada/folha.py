"""A folha de contato da logo em movimento aplicada (para olhar, não vai para o livro): por peça, os três quadros
de fase do PDF e o cartaz, com a duração e o tamanho do MP4; embaixo, os 24 quadros da p. 10.
    python scripts/logo-aplicada/folha.py <saida.jpg>"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
VID = os.path.join(RAIZ, "public", "media", "logo-aplicada"); PDF = os.path.join(RAIZ, "public", "sistema", "pdf", "logo-aplicada"); MOV = os.path.join(RAIZ, "public", "sistema", "pdf", "movimento")
PECAS = ["assinatura_32x17", "assinatura_16x9", "aparecimento_9x16", "desdobra_9x16", "acento_4x5", "luz_9x16", "pontos_4x5", "espaco_16x9", "revelacao_16x9"]
P10 = ["assinatura", "aparecimento", "desdobra", "acento", "luz", "pontos-crescimento", "logo-pelo-espaco", "revelacao"]
FONTE = next((os.path.join(RAIZ, "public", "fonts", f) for f in sorted(os.listdir(os.path.join(RAIZ, "public", "fonts"))) if "wixmadefortext" in f.lower().replace("-", "").replace("_", "") and f.lower().endswith((".ttf", ".otf"))), None)
F = lambda px: ImageFont.truetype(FONTE, px) if FONTE else ImageFont.load_default()
H, GAP, M = 360, 14, 40
linhas = []
for n in PECAS:
    base = f"tera-bradesco_logo-aplicada_{n}"; mp4 = os.path.join(VID, base + ".mp4")
    pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=width,height,pix_fmt,r_frame_rate", "-of", "json", mp4], capture_output=True, text=True).stdout)
    s = pr["streams"][0]; info = f"{s['width']}×{s['height']} · {float(pr['format']['duration']):.1f} s · {os.path.getsize(mp4) / 1e6:.2f} MB · {s['pix_fmt']} · {s['r_frame_rate']}"
    ims = [Image.open(os.path.join(PDF, f"{base}-{f}.jpg")) for f in ("entrada", "espera", "saida")] + [Image.open(os.path.join(VID, base + ".jpg"))]
    linhas.append((n, info, [i.convert("RGB").resize((round(i.width * H / i.height), H), Image.LANCZOS) for i in ims]))
p10 = [[Image.open(os.path.join(MOV, f"{n}-{k}.jpg")).resize((320, 180), Image.LANCZOS) for k in (1, 2, 3)] for n in P10]
W = max(2400, max(2 * M + sum(i.width for i in ims) + GAP * 3 + 30 for _, _, ims in linhas))
alto = M + len(linhas) * (H + 70) + 60 + 4 * (180 + 40) + M
k = Image.new("RGB", (W, alto), (24, 24, 24)); d = ImageDraw.Draw(k); y = M
for n, info, ims in linhas:
    d.text((M, y), n, font=F(26), fill=(247, 247, 245)); d.text((M + 330, y + 4), info, font=F(20), fill=(184, 181, 175)); y += 44; x = M
    for j, im in enumerate(ims):
        if j == 3: x += 30
        k.paste(im, (x, y)); d.text((x, y + H + 4), ("entrada", "espera", "saída", "cartaz")[j], font=F(16), fill=(150, 146, 140)); x += im.width + GAP
    y += H + 26
d.text((M, y + 10), "p. 10 · 960 × 540 · 1 entrada · 2 meio · 3 logo inteira", font=F(26), fill=(247, 247, 245)); y += 60
for r, (n, ims) in enumerate(zip(P10, p10)):
    x = M + (r % 2) * 1180; yy = y + (r // 2) * 220; d.text((x, yy), n, font=F(18), fill=(184, 181, 175))
    for j, im in enumerate(ims): k.paste(im, (x + j * 330, yy + 26))
k.save(sys.argv[1], quality=88); print(sys.argv[1], k.size)
