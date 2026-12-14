"""Copia o gerador de cenas e transições (6-ferramentas/gerar) para dentro do site, em /gerador/ (12/12/2026).

O gerador vive no laboratório (6-ferramentas) e usa caminhos absolutos (/comum/, /transicao-malha/...). Aqui ele é
copiado para public/gerador/ com esses caminhos trocados por /gerador/..., para o site servir a versão desta pasta
sem depender do que está publicado no laboratório. As bases das cenas (fotos, profundidade, vídeo da camada) continuam
vindo de /gerador-de-cenas/bases/, que o site já serve pelo proxy do laboratório (são as mesmas).

Rodar de novo sempre que o gerador mudar:  python scripts/copiar-gerador.py
"""
import pathlib, re, shutil, sys

AQUI = pathlib.Path(__file__).resolve().parent.parent
LAB = AQUI.parent / "6-ferramentas"
DEST = AQUI / "public" / "gerador"

ARQUIVOS = {
    "gerar/index.html": "index.html",
    "gerar/gerar.js": "gerar.js",
    "gerar/como-usar/index.html": "como-usar/index.html",
    "transicao-malha/index.html": "transicao-malha/index.html",
    "gerador-de-cenas/index.html": "gerador-de-cenas/index.html",
    "transicoes/motor.js": "transicoes/motor.js",
    "comum/tera.css": "comum/tera.css",
    "comum/botoes.css": "comum/botoes.css",
    "comum/camera.js": "comum/camera.js",
    "comum/saida.js": "comum/saida.js",
    "comum/cromatica.js": "comum/cromatica.js",
    "comum/marca/oficial/tera-bradesco_logo_horizontal_branco.svg": "comum/marca/oficial/tera-bradesco_logo_horizontal_branco.svg",
    "comum/marca/oficial/tera-bradesco_logo_vertical_branco.svg": "comum/marca/oficial/tera-bradesco_logo_vertical_branco.svg",
}
PASTAS = {"comum/fontes": "comum/fontes"}

# os caminhos do laboratório que passam a morar em /gerador/ (as bases das cenas ficam onde estão)
TROCAS = [
    (re.compile(r"/gerador-de-cenas/(?!bases/)"), "/gerador/gerador-de-cenas/"),
    (re.compile(r"/transicao-malha/"), "/gerador/transicao-malha/"),
    (re.compile(r"/transicoes/"), "/gerador/transicoes/"),
    (re.compile(r"/comum/"), "/gerador/comum/"),
    (re.compile(r"/gerar/"), "/gerador/"),
]
TEXTO = {".html", ".js", ".css", ".svg"}


def main():
    if DEST.exists():
        shutil.rmtree(DEST)
    for de, para in ARQUIVOS.items():
        origem, alvo = LAB / de, DEST / para
        alvo.parent.mkdir(parents=True, exist_ok=True)
        if origem.suffix in TEXTO and origem.suffix != ".svg":
            s = origem.read_text(encoding="utf-8")
            for padrao, novo in TROCAS:
                s = padrao.sub(novo, s)
            alvo.write_text(s, encoding="utf-8", newline="\n")
        else:
            shutil.copy2(origem, alvo)
    for de, para in PASTAS.items():
        shutil.copytree(LAB / de, DEST / para)
    n = sum(1 for p in DEST.rglob("*") if p.is_file())
    print(f"{n} arquivos em {DEST}")


if __name__ == "__main__":
    sys.exit(main())
