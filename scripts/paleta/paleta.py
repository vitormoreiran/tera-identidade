# A 07_paleta do pacote. Uso: python paleta.py <pasta de saída> <PDF do livro> <grupos.json>
# Depois: python gerar_amostras.py <grupos.json> (escreve amostras.jsx ao lado) e rodar no Illustrator.
import struct, sys, json, fitz
D = sys.argv[1]
MATERIA = [("Branco Cal", "#F7F7F5", "247 / 247 / 245", "3 / 3 / 5 / 0"), ("Preto Subsolo", "#0A0A0A", "10 / 10 / 10", "81 / 74 / 62 / 92"),
  ("Cinza Cimento", "#B8B5AF", "184 / 181 / 175", "30 / 24 / 28 / 5"), ("Marrom Terra", "#6E4A30", "110 / 74 / 48", "37 / 60 / 75 / 48"),
  ("Aço Corten", "#A54E1F", "165 / 78 / 31", "25 / 74 / 96 / 20"), ("Ocre Iluminado", "#C7955D", "199 / 149 / 93", "19 / 42 / 67 / 8")]
LUZ = [("Rosa", "#DC9CB9", "220 / 156 / 185", "13 / 49 / 10 / 0"), ("Verde", "#B6C08F", "182 / 192 / 143", "34 / 15 / 51 / 2")]
# os acontecimentos (04/12/2026): o gradiente Luz da Entrega 2, como detalhe; CMYK FOGRA39
ACONTECIMENTOS = [("Rosa", "#EE2F58", "238 / 47 / 88", "0 / 94 / 51 / 0"), ("Ciano", "#46A2B7", "70 / 162 / 183", "71 / 18 / 25 / 2"),
  ("Amarelo", "#FFAE0D", "255 / 174 / 13", "0 / 38 / 97 / 0"), ("Vermelho", "#F93406", "249 / 52 / 6", "0 / 89 / 100 / 0")]
GRUPOS = [("Téra Bradesco · Matéria", MATERIA), ("Téra Bradesco · Luz", [(f"Luz {n}", *r) for n, *r in LUZ]),
  ("Téra Bradesco · Acontecimentos", [(f"Acontecimento {n}", *r) for n, *r in ACONTECIMENTOS])]
nums = lambda s: [float(x) for x in s.split("/")]

def nome(s): s += "\0"; return struct.pack(">H", len(s)) + s.encode("utf-16-be")
def bloco(t, d): return struct.pack(">HI", t, len(d)) + d
def ase(modelo):
    blocos = []
    for g, cores in GRUPOS:
        blocos.append(bloco(0xC001, nome(g)))
        for n, hx, rgb, cmyk in cores:
            v = [x / 255 for x in nums(rgb)] if modelo == "RGB " else [x / 100 for x in nums(cmyk)]
            blocos.append(bloco(0x0001, nome(n) + modelo.encode() + struct.pack(f">{len(v)}f", *v) + struct.pack(">H", 0)))
        blocos.append(bloco(0xC002, b""))
    return b"ASEF" + struct.pack(">HHI", 1, 0, len(blocos)) + b"".join(blocos)

for modelo, suf in (("CMYK", "cmyk"), ("RGB ", "rgb")):
    open(f"{D}/tera-bradesco_paleta_{suf}.ase", "wb").write(ase(modelo))

# o PDF da paleta: as páginas 16 e 17 do brand book, como estão nele
livro = fitz.open(sys.argv[2]); out = fitz.open(); out.insert_pdf(livro, from_page=15, to_page=16)
out.set_metadata({"title": "Téra Bradesco · a paleta", "author": "Téra Bradesco"}); out.save(f"{D}/tera-bradesco_paleta.pdf", garbage=4, deflate=True)
json.dump(GRUPOS, open(sys.argv[3], "w", encoding="utf8"), ensure_ascii=False)
print("ok")
