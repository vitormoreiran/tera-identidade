"""A logo em movimento aplicada (09/12), passo 1b: as duas animações que só existem como vídeo aprovado
(o Aparecimento vertical e os Pontos · crescimento, feitos em outros motores) viram camada transparente.
O fundo dos dois vídeos é o preto puro (0); a logo é branca. A camada é a logo branca com o alfa igual ao
brilho do quadro: sobre o preto, ela devolve o vídeo exato; sobre outro fundo, nada no movimento muda.
    python scripts/logo-aplicada/chave.py
Saída: %TEMP%/tera-logo-aplicada/camadas/<nome>/q0000.png e cobertura.json
Também tira os quadros do vídeo de fundo da Tela 1 (scripts/grid-novo/m/sala-de-led_4s.mp4, 1920 × 1020):
%TEMP%/tera-logo-aplicada/fundos/led4s/q0000.jpg"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
REF = os.path.abspath(os.path.join(RAIZ, "..", "0-briefing-documentacao", "passo-a-passo-2026-12-03", "refeitas-07-12"))
CAMADAS = os.path.join(os.environ.get("TEMP", "/tmp"), "tera-logo-aplicada", "camadas")
FONTES = {
    "apar9": os.path.join(RAIZ, "public", "media", "movimento-oficial", "tera-bradesco_movimento_aparecimento-vertical_9x16.mp4"),
    "pont9": os.path.join(REF, "pontos", "tera-bradesco_movimento_pontos-crescimento_9x16.mp4"),
}
W, H = 1080, 1920
FUNDOS = os.path.join(os.environ.get("TEMP", "/tmp"), "tera-logo-aplicada", "fundos")
if len(sys.argv) == 1 or "led4s" in sys.argv[1:]:
    os.makedirs(os.path.join(FUNDOS, "led4s"), exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(RAIZ, "scripts", "grid-novo", "m", "sala-de-led_4s.mp4"), "-vf", "scale=1920:-2,crop=1920:1020",
                    "-q:v", "2", "-start_number", "0", os.path.join(FUNDOS, "led4s", "q%04d.jpg")], check=True)
    print("led4s", len(os.listdir(os.path.join(FUNDOS, "led4s"))), "quadros")

for nome, f in FONTES.items():
    if len(sys.argv) > 1 and nome not in sys.argv[1:]:
        continue
    pasta = os.path.join(CAMADAS, nome)
    os.makedirs(pasta, exist_ok=True)
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", f, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    cob, i = [], 0
    while True:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3:
            break
        a = np.frombuffer(b, np.uint8).reshape(H, W, 3).max(axis=2)
        a = np.where(a < 3, 0, a).astype(np.uint8)          # o resto da compressão no preto
        rgba = np.empty((H, W, 4), np.uint8); rgba[..., :3] = 255; rgba[..., 3] = a
        Image.fromarray(rgba, "RGBA").save(os.path.join(pasta, f"q{i:04d}.png"), compress_level=3)
        cob.append(round(float(a[::20, ::20].sum()) / 255, 2)); i += 1
    p.wait()
    json.dump(cob, open(os.path.join(pasta, "cobertura.json"), "w"))
    print(nome, i, "quadros")
