# o inventário dos movimentos: todos os arquivos de vídeo/gif do Desktop/téra e do
# Drive/TERA, sem as referências baixadas, agrupados pelo conteúdo (os repetidos juntos)
import os, re, json, hashlib, sys

RAIZES = [r"C:\Users\vitor\Desktop\téra", r"G:\Meu Drive\TERA"]
EXT = {".mp4", ".webm", ".mov", ".gif", ".m4v"}
PULAR_DIR = {"node_modules", ".next", "venv", ".git", "tera-identidade-copia", ".vercel"}
# referências baixadas da internet (não são nossas)
REF = re.compile(r"(cosmos_\d|SnapInsta|SaveClip|Klickpin|^[0-9a-f]{32}( \(\d\))?\.gif$|^[0-9a-f]{8}-[0-9a-f]{4}-|/moodboard/\d+\.mp4$|MOODBOARD)", re.I)

def impressao(p, tam):
    h = hashlib.md5(str(tam).encode())
    with open(p, "rb") as f:
        h.update(f.read(1 << 20))
        if tam > 2 << 20:
            f.seek(-(1 << 20), 2); h.update(f.read(1 << 20))
    return h.hexdigest()

itens = {}
refs = 0
for raiz in RAIZES:
    for d, dirs, arqs in os.walk(raiz):
        dirs[:] = [x for x in dirs if x not in PULAR_DIR]
        for a in arqs:
            if os.path.splitext(a)[1].lower() not in EXT: continue
            p = os.path.join(d, a)
            rel = p.replace("\\", "/")
            if REF.search(a) or REF.search(rel): refs += 1; continue
            try:
                tam = os.path.getsize(p)
                if tam < 1000: continue
                k = impressao(p, tam)
            except Exception as e:
                print("erro", p, e, file=sys.stderr); continue
            it = itens.setdefault(k, {"tam": tam, "locais": [], "data": None})
            it["locais"].append(rel)
            m = os.path.getmtime(p)
            it["data"] = m if it["data"] is None else min(it["data"], m)

out = sys.argv[1]
json.dump({"referencias_puladas": refs, "itens": itens}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("únicos", len(itens), "referências puladas", refs, "MB", round(sum(i["tam"] for i in itens.values()) / 2**20))
