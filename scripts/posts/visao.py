"""A visão de cada linguagem: os três carrosséis lado a lado, em 1920 × 1080.
    python scripts/posts/visao.py      (depois de motion.mjs)"""
import os, subprocess
from PIL import Image, ImageDraw, ImageFont
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, "..", "..")
SAIDA = os.path.normpath(os.path.join(RAIZ, "..", "0-briefing-documentacao", "passo-a-passo-2026-12-03", "posts-em-movimento"))
FT = os.path.join(RAIZ, "public", "fonts")
voz = lambda s: ImageFont.truetype(os.path.join(FT, "Gantari-Regular.ttf"), s)
txt = lambda s, p="Regular": ImageFont.truetype(os.path.join(FT, f"WixMadeforText-{p}.ttf"), s)
LING = {"A": ("Campo", "O conteúdo anda nos quadrados: a imagem entra em colunas de campo, o texto sobe linha a linha."),
        "B": ("Luz", "A luz revela: uma faixa sobe pela peça e acende a textura, o texto e a logo."),
        "C": ("Câmera", "A câmera muda a vista: avança na textura; as palavras entram uma a uma.")}
POSTS = [("1-por-que", "Por quê", "o propósito"), ("2-o-que", "O quê", "a origem"), ("3-pra-onde", "Pra onde", "a sala")]
w, h, gap = 560, 700, 48; x0 = (1920 - 3 * w - 2 * gap) // 2; y0 = 210
for l, (nome, sobre) in LING.items():
    fundo = Image.new("RGB", (1920, 1080), (17, 17, 16)); d = ImageDraw.Draw(fundo)
    d.text((x0, 62), f"Opção {l} · {nome}", font=voz(52), fill=(247, 247, 245))
    d.text((x0, 136), sobre, font=txt(22), fill=(184, 181, 175))
    d.text((1920 - x0, 80), "OS TRÊS PRIMEIROS POSTS · 4:5", font=txt(15, "Medium"), fill=(184, 181, 175), anchor="ra")
    for i, (_, cap, s) in enumerate(POSTS):
        x = x0 + i * (w + gap); d.text((x, y0 + h + 26), cap, font=voz(30), fill=(247, 247, 245)); d.text((x + 150, y0 + h + 36), s, font=txt(18), fill=(150, 147, 142))
    bg = os.path.join(SAIDA, l, "_fundo.png"); fundo.save(bg)
    ins = ["-loop", "1", "-i", bg]; fc = ""
    for i, (pid, _, _) in enumerate(POSTS):
        ins += ["-stream_loop", "1", "-i", os.path.join(SAIDA, l, f"tera-bradesco_post-{pid}_carrossel_{l}.mp4")]
        fc += f"[{i+1}:v]scale={w}:{h}:flags=lanczos,setsar=1[p{i}];"
    fc += "[0:v][p0]overlay=%d:%d[a];[a][p1]overlay=%d:%d[b];[b][p2]overlay=%d:%d,format=yuv420p[v]" % (x0, y0, x0 + w + gap, y0, x0 + 2 * (w + gap), y0)
    out = os.path.join(SAIDA, f"tera-bradesco_posts_opcao-{l}-{nome.lower().replace('â','a')}.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[v]", "-t", "17.1", "-r", "30", "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-movflags", "+faststart", out], check=True)
    print(out)
