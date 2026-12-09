"""O grid maior do perfil (08/12): a página (index.html, com os vídeos rodando) e o vídeo do grid inteiro.
    node scripts/posts/feed.mjs quadros && node scripts/posts/feed.mjs videos     (antes)
    PYTHONUTF8=1 python scripts/posts/montar_grid.py
Junta os posts de motion.html?feed, as aplicações-assinatura 4:5 e o Aparecimento em 4:5 (fundo terroso)
em posts-grid/. O grid se lê como no Instagram: o mais novo no alto, à esquerda; o primeiro post embaixo, à direita."""
import html, shutil, subprocess
from pathlib import Path

RAIZ = Path(__file__).parents[2]
SAIDA = RAIZ.parent / "0-briefing-documentacao/passo-a-passo-2026-12-03/refeitas-08-12/posts-grid"
APL = RAIZ / "public/media/aplicacoes-assinatura"
# 09/12: a areia do Luciano saiu (o vídeo não ficou bom); o primeiro post é o Aparecimento horizontal, a logo oficial
# se abrindo letra a letra, sobre o mesmo fundo terroso (#3A2E24) e do mesmo tamanho que a areia terminava
APARECE = SAIDA / "fontes" / "tera-bradesco_movimento_aparecimento-horizontal_4x5.mp4"   # cópia do 05_movimento do pacote
APARECE_OUT = "tera-bradesco_movimento_aparecimento-horizontal_4x5-terra.mp4"

P, G, FO, AP, LO = "primeira entrega", "generativa", "foto", "aplicação", "logo"
# id, expressões, o que é, de onde vem o texto
# 09/12: os claros juntos no alto (as três Assinaturas e a tagline, medidos: luminância 180 a 220) e os escuros embaixo
# (50 a 120); os carrosséis 1-2-3 continuam os primeiros posts e as fases do briefing seguem na ordem (1 mais antiga)
GRADE = [
    [("a-multidimensionais", [G], "A luz passando · claro", "A tagline (08/12)"),
     ("apl:escada-cal", [AP], "Assinatura · escada, cal", "Composição elogiada em 08/12"),
     ("apl:led-cal", [AP], "Assinatura · sala de LED, cal", "Composição elogiada em 08/12")],
    [("apl:escada-cimento", [AP], "Assinatura · escada, cimento", "Composição elogiada em 08/12"),
     ("f-abertura", [P], "v2-09", "Briefing, fase 4 · Consolidar"),
     ("h-imagem-orbita", [FO], "A escada em órbita, na Matéria (26/10)", "Só a imagem e a logo")],
    [("e-futuro", [G], "Cena da sala de LED · corten", "Briefing, fase 3 · Engajar"),
     ("c-unica", [P], "v2-04", "Briefing, fase 2 · Explicar"),
     ("d-obras", [G], "Cena do saguão · terra", "Briefing · o manifesto dos espetáculos")],
    [("g-imagem-v2-06", [P], "v2-06 (o limpo 9)", "Só a imagem e a logo"),
     ("b-territorio", [P], "v2-07", "Briefing, fase 1 · Revelar"),
     ("3-pra-onde", [FO, P], "Carrossel Pra onde · 3 peças", "Os números do cliente")],
    [("2-o-que", [P, FO, G], "Carrossel O quê · 3 peças", "O conceito (p. 3)"),
     ("1-por-que", [P, G], "Carrossel Por quê · 2 peças", "O manifesto (p. 4)"),
     ("aparecimento", [LO], "Aparecimento · fundo terroso", "O primeiro post: a logo se abre")],
]
COR = {P: "#C7955D", G: "#3FA9F5", FO: "#B8B5AF", AP: "#9BC79B", LO: "#E8A0B4"}


# 08/12, depois da nuvem recusada: o fundo de cada post se move por si.
#   ("video", arquivo)   um vídeo que o usuário gerou na ferramenta (a câmera em loop, a luz passando), cortado em 4:5
#   ("lento", imagem)    a imagem aprovada, parada, com uma câmera lenta em loop por cima (só desliza; sem retoque)
# Por cima, a camada do post (feed.mjs camadas): o véu, a logo, o texto e o pé.
DL = Path.home() / "Downloads"
FUNDO = {
    "1-por-que": ("lento", "pg-v2-03.jpg"), "2-o-que": ("lento", "pg-v2-01.jpg"), "3-pra-onde": ("lento", "i-1-sala-de-led.jpg"),
    "b-territorio": ("lento", "pg-v2-07.jpg"), "c-unica": ("lento", "pg-v2-04.jpg"), "f-abertura": ("lento", "pg-v2-09.jpg"),
    "g-imagem-v2-06": ("lento", "pg-v2-06.jpg"),
    "a-multidimensionais": ("video", "tera_transicao_16x9_luz_claro.mp4"),
    "d-obras": ("video", "tera-bradesco_cena_saguao_18_4x5_movimento_terra.mp4"),
    "e-futuro": ("video", "tera-bradesco_cena_sala-de-led_2854_4x5_movimento_corten.mp4"),
    "h-imagem-orbita": ("video", "tera_materia_livre_sala-abaixo-cm-foto-carol-cerejo6_orbita_4s.mp4"),
}


def animar():
    fontes = SAIDA / "fontes"; fontes.mkdir(exist_ok=True); (SAIDA / "videos").mkdir(exist_ok=True)
    for pid, (modo, arq) in FUNDO.items():
        cam, out = SAIDA / "camadas" / f"{pid}.png", SAIDA / "videos" / f"{pid}.mp4"
        if modo == "video":
            src = fontes / arq
            if not src.exists(): shutil.copy2(DL / arq, src)   # cópia: o original fica em Downloads
            ent = ["-i", str(src)]
            fc = "[0:v]scale=1080:1350:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1350,fps=30,setsar=1[b];"
            tempo = []
        else:   # um ciclo de 10 s: a câmera desliza numa elipse lenta e volta ao ponto de partida
            ent = ["-loop", "1", "-framerate", "30", "-t", "10", "-i", str(Path(__file__).parent / "m" / arq)]
            fc = ("[0:v]scale=1296:1620:force_original_aspect_ratio=increase:flags=lanczos,crop=1296:1620,"
                  "crop=1080:1350:x='108+96*sin(2*PI*t/10)':y='135+84*sin(2*PI*t/10+1.3)',setsar=1[b];")
            tempo = ["-t", "10"]
        fc += "[b][1:v]overlay=0:0:shortest=1,format=yuv420p[v]"
        subprocess.run(["ffmpeg", "-v", "error", "-y", *ent, "-loop", "1", "-i", str(cam), "-filter_complex", fc, "-map", "[v]", *tempo,
                        "-r", "30", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-movflags", "+faststart", str(out)], check=True)
        print(pid, modo)


def video(i):
    if i.startswith("apl:"): return f"tera-bradesco_aplicacao-assinatura_{i[4:]}_4x5.mp4"
    if i == "aparecimento": return APARECE_OUT
    return f"{i}.mp4"


def aparecimento(out):
    """3,6 s de Aparecimento (branco sobre preto) e o fim parado até 8 s; o preto vira o terroso (tela/screen), a logo do tamanho da areia"""
    fc = ("color=c=0x3A2E24:s=1080x1350:r=30:d=8[f];"
          "[0:v]scale=1233:1542:flags=lanczos,crop=1080:1350,tpad=stop_mode=clone:stop_duration=4.4,format=gbrp[l];"
          "[f]format=gbrp[fb];[fb][l]blend=all_mode=screen:shortest=1,format=yuv420p[v]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(APARECE), "-filter_complex", fc, "-map", "[v]", "-t", "8", "-r", "30",
                    "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-movflags", "+faststart", str(out)], check=True)


def copia():
    v = SAIDA / "videos"
    shutil.copy2(RAIZ / "public/brand/oficial/tera-bradesco_logo_horizontal_branco.svg", SAIDA / "logo.svg")
    for linha in GRADE:
        for i, *_ in linha:
            if i.startswith("apl:"): shutil.copy2(APL / video(i), v / video(i))
            elif i == "aparecimento": aparecimento(v / video(i))
            assert (v / video(i)).exists(), video(i)


def pagina():
    n = sum(len(l) for l in GRADE); celulas = []; k = n
    for linha in GRADE:
        for i, ex, o, fonte in linha:
            tags = "".join(f'<em style="color:{COR[e]}">{e}</em>' for e in ex)
            celulas.append(f'<figure><video src="videos/{video(i)}" muted loop playsinline autoplay preload="auto"></video>'
                           f'<figcaption><span class="n">{k}</span>{tags}<b>{html.escape(o)}</b><small>{html.escape(fonte)}</small></figcaption></figure>')
            k -= 1
    leg = "".join(f'<span><i style="background:{c}"></i>{e}</span>' for e, c in COR.items())
    (SAIDA / "index.html").write_text(f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>O grid do perfil · Téra Bradesco</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><style>
*{{box-sizing:border-box;margin:0}}
body{{background:#111110;color:#F7F7F5;font:400 15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;padding:40px 32px 96px;max-width:1180px;margin:0 auto}}
.cab{{font-size:12px;letter-spacing:.2em;opacity:.5;text-transform:uppercase}}
h1{{font-weight:400;font-size:38px;line-height:1.1;letter-spacing:-.02em;margin:12px 0 14px}}
.lead{{max-width:820px;opacity:.8}}
.perfil{{display:flex;align-items:center;gap:20px;margin:36px 0 18px}}
.perfil i{{width:72px;height:72px;border-radius:50%;background:#3A2E24 url(logo.svg) center/78% no-repeat;display:block}}
.perfil b{{font-weight:600;font-size:18px}}.perfil span{{display:block;opacity:.6;font-size:13px}}
.leg{{display:flex;gap:18px;flex-wrap:wrap;font-size:13px;opacity:.85;margin:0 0 14px}}.leg i{{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}}
.grade{{display:grid;grid-template-columns:repeat(3,1fr);gap:3px}}
figure{{position:relative}}
video{{width:100%;aspect-ratio:4/5;display:block;background:#1a1a1a;object-fit:cover}}
figcaption{{padding:8px 2px 18px;font-size:12px;line-height:1.35}}
figcaption .n{{opacity:.45;margin-right:8px}}figcaption em{{font-style:normal;margin-right:8px}}
figcaption b{{display:block;font-weight:400;font-size:13px;margin-top:2px}}figcaption small{{opacity:.55;font-size:12px}}
body.limpo figcaption{{display:none}}body.limpo .grade{{gap:3px}}
button{{background:none;border:1px solid rgba(247,247,245,.3);color:inherit;font:inherit;font-size:13px;padding:8px 14px;cursor:pointer}}
</style></head><body>
<p class="cab">Téra Bradesco · Instagram · 08/12/2026 · prova</p>
<h1>O grid do perfil</h1>
<p class="lead">{n} posts, com as duas expressões juntas: a primeira entrega (as imagens aprovadas em 03/09), a generativa (as cenas e a luz que você gerou na ferramenta), as fotos de Carol Cerejo e as aplicações elogiadas. Tudo se move: as cenas com a câmera em loop ou a luz passando, as imagens aprovadas com uma câmera lenta por cima, as aplicações com a assinatura, e o primeiro post é o Aparecimento, a logo oficial se abrindo. Sem fundo preto. Os textos são os aprovados e as frases do briefing do cliente, na redação dele. Leia de baixo para cima: o número é a ordem de publicação.</p>
<div class="perfil"><i></i><div><b>terasaopaulo</b><span>Téra Bradesco · Espetáculos multidimensionais</span></div></div>
<div class="leg">{leg}<button onclick="document.body.classList.toggle('limpo')">só o grid</button></div>
<div class="grade">{''.join(celulas)}</div>
</body></html>""", "utf-8")


def grid_mp4(dur=20, w=360, h=450, g=6):
    entradas, fc, xs = [], "", []
    for j, linha in enumerate(GRADE):
        for i, (pid, *_) in enumerate(linha):
            q = len(xs); entradas += ["-stream_loop", "-1", "-ss", f"{(q * 1.37) % 5:.2f}", "-i", str(SAIDA / "videos" / video(pid))]   # cada um no seu tempo: o grid não pulsa junto
            fc += f"[{q}:v]scale={w}:{h}:flags=lanczos,setsar=1,fps=30[t{q}];"; xs.append(f"{i * (w + g)}_{j * (h + g)}")
    fc += "".join(f"[t{q}]" for q in range(len(xs))) + f"xstack=inputs={len(xs)}:layout={'|'.join(xs)}:fill=white,format=yuv420p[v]"
    out = SAIDA / "tera-bradesco_posts_grid-do-perfil.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *entradas, "-filter_complex", fc, "-map", "[v]", "-t", str(dur), "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-movflags", "+faststart", str(out)], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "3", "-i", str(out), "-frames:v", "1", "-q:v", "3", str(SAIDA / "tera-bradesco_posts_grid-do-perfil.jpg")], check=True)
    print(out)


if __name__ == "__main__":
    animar(); copia(); pagina(); grid_mp4()
