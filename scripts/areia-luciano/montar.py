# A areia do Luciano: junta os quadros de gravar.mjs e termina no vetor oficial.
#   PYTHONUTF8=1 python scripts/areia-luciano/montar.py [16x9 9x16]
# Os últimos FUNDE segundos da areia viram o vetor (vetor.png, no lugar exato da face da frente),
# e o vetor fica FIM segundos. O começo abre do preto em ENTRA segundos.
import json, subprocess, sys, glob
from pathlib import Path
import numpy as np
from PIL import Image

AQUI = Path(__file__).parent
SAIDA = (AQUI / "../../../0-briefing-documentacao/passo-a-passo-2026-12-03/refeitas-08-12/areia-luciano").resolve()
FF = "C:/Users/vitor/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.2-full_build/bin/ffmpeg.exe"
ENTRA = 0.4
suave = lambda x: 0.0 if x <= 0 else 1.0 if x >= 1 else x * x * (3 - 2 * x)

for f in (sys.argv[1:] or ["16x9", "9x16"]):
    d = SAIDA / "_q" / f
    T = json.load(open(d / "tempo.json", encoding="utf-8"))
    qs = sorted(glob.glob(str(d / "q*.jpg")))
    fps, nf = T["FPS"], round(T["FUNDE"] * T["FPS"])
    fundo = np.asarray(Image.open(qs[-1]).convert("RGB"), dtype=np.float32)[:4, :4].reshape(-1, 3).mean(0)   # o fundo do palco (o clear dele)
    a = np.asarray(Image.open(d / "vetor.png").convert("RGBA"), dtype=np.float32)[..., 3:] / 255
    vetor = fundo * (1 - a) + 255 * a
    nome = SAIDA / f"tera-bradesco_logo-movimento_areia_{f}.mp4"
    h, w = vetor.shape[:2]
    ff = subprocess.Popen([FF, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(fps), "-i", "-",
                           "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(nome)], stdin=subprocess.PIPE)
    for i, q in enumerate(qs):
        im = np.asarray(Image.open(q).convert("RGB"), dtype=np.float32)
        k = suave(i / (ENTRA * fps))                       # abre do preto do palco
        im = fundo * (1 - k) + im * k
        j = i - (len(qs) - nf)
        if j >= 0:                                         # a areia vira o vetor
            k = suave((j + 1) / nf); im = im * (1 - k) + vetor * k
        ff.stdin.write(np.clip(im + 0.5, 0, 255).astype(np.uint8).tobytes())
    fim = np.clip(vetor + 0.5, 0, 255).astype(np.uint8).tobytes()
    for _ in range(round(T["FIM"] * fps)): ff.stdin.write(fim)
    ff.stdin.close(); ff.wait()
    Image.fromarray(np.clip(vetor + 0.5, 0, 255).astype(np.uint8)).save(SAIDA / f"tera-bradesco_logo-movimento_areia_{f}_fim.png")
    print(nome, f"{(len(qs) + round(T['FIM'] * fps)) / fps:.1f} s")
