"""Os quadros parados da p. 10 do livro (a logo em movimento), 960 × 540, tirados dos mesmos vídeos 16:9 que a
p. 10 do site mostra (LOGO_MOVIMENTO em src/components/sistema/telas-livro.tsx), sem mudar nada no quadro:
1 = a entrada, 2 = o meio do movimento, 3 = a logo inteira.
    python scripts/logo-aplicada/movimento.py
Saída: public/sistema/pdf/movimento/<nome>-{1,2,3}.jpg"""
import os, subprocess

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ML = os.path.join(RAIZ, "public", "media", "movimento-logo", "tera-bradesco_logo-movimento_")
MO = os.path.join(RAIZ, "public", "media", "movimento-oficial", "tera-bradesco_movimento_")
SAI = os.path.join(RAIZ, "public", "sistema", "pdf", "movimento")
# o vídeo e os três quadros (olhados um a um, 09/12)
Q = {
    "assinatura": (ML + "assinatura_16x9.mp4", [36, 64, 192]),             # entra pela parede da esquerda; na parede, em perspectiva; no meio da sala
    "aparecimento": (MO + "aparecimento-horizontal_16x9.mp4", [16, 36, 107]),
    "desdobra": (ML + "desdobra_16x9.mp4", [20, 60, 125]),                  # o TÉRA se monta; o BRADESCO se desdobra; inteira
    "acento": (MO + "acento-abre_16x9.mp4", [111, 117, 180]),               # o acento começa a crescer; cobre a página; a página seguinte
    "luz": (ML + "luz_16x9.mp4", [30, 38, 100]),
    "pontos-crescimento": (ML + "pontos-crescimento_16x9.mp4", [21, 63, 170]),
    "logo-pelo-espaco": (MO + "logo-pelo-espaco_16x9.mp4", [40, 64, 192]),
    "revelacao": (ML + "revelacao_16x9.mp4", [45, 72, 215]),               # a barra entra; a luz revela; a logo fica
}
os.makedirs(SAI, exist_ok=True)
for nome, (f, qs) in Q.items():
    for k, q in enumerate(qs, 1):
        out = os.path.join(SAI, f"{nome}-{k}.jpg")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-vf", f"select=eq(n\\,{q}),scale=960:540:flags=lanczos", "-frames:v", "1", "-q:v", "2", out], check=True)
    print(nome, qs)
