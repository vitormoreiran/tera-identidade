# o catálogo dos movimentos para o site: cada peça única do inventário, com a
# rodada, a série, o nome, o endereço (no site, no laboratório ou copiada/convertida
# para public/media/todos) e as medidas. Uso: python catalogo.py inventario.json
import json, os, re, sys, subprocess, datetime, hashlib

SITE = r"C:\Users\vitor\Desktop\téra\ENTREGA\tera-identidade"
PUB = SITE + r"\public"
DEST = PUB + r"\media\todos"
LAB = "https://tera-ferramentas-ns-projects-0fd36b52.vercel.app"
FF = r"C:\Users\vitor\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.0.2-full_build\bin"
os.makedirs(DEST, exist_ok=True)

inv = json.load(open(sys.argv[1], encoding="utf-8"))["itens"]
labjson = json.load(open(SITE + r"\src\lib\sistema\movimentos-lab.json", encoding="utf-8"))
TIT_LAB = {}
for m in labjson:
    for s in m["series"]:
        for v in s["videos"]:
            TIT_LAB[v["src"].split("/")[-1]] = (m["nome"], s["nome"], v.get("titulo") or "")

# fora: referências do moodboard, proxies minúsculos que têm o master .mov ao lado
FORA = re.compile(r"(/media/mood-|/uploads/|/5-motion/filmes/[^/]+\.mp4$)")
# online no laboratório (o que o .vercelignore deixa ir)
LAB_OK = re.compile(r"/ENTREGA/6-ferramentas/(estudos/arquivos/movimentos|biblioteca/arquivos/movimento|comum/imagens)/")

def probe(p):
    r = subprocess.run([FF + r"\ffprobe.exe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,codec_name:format=duration", "-of", "json", p], capture_output=True, text=True, encoding="utf-8")
    try:
        j = json.loads(r.stdout); s = j["streams"][0]
        return s["width"], s["height"], s.get("codec_name"), float(j.get("format", {}).get("duration") or 0)
    except Exception:
        return None, None, None, 0

def slug(s):
    s = s.lower()
    for a, b in zip("áàâãéêíóôõúç", "aaaaeeiooouc"): s = s.replace(a, b)
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:70]

def nome_do_arquivo(a):
    b = os.path.splitext(a)[0]
    b = re.sub(r"__navegador$", "", b)
    b = re.sub(r"^(tera-bradesco_|tera_|tera-)", "", b)
    b = re.sub(r"[-_ ]\d{13}$", "", b)          # o carimbo de tempo dos renders
    b = b.replace("_", " · ").replace("-", " ")
    b = re.sub(r"\s+", " ", b).strip()
    return b[:1].upper() + b[1:]

def classificar(L, data):
    t = " ".join(L)
    d = datetime.date.fromtimestamp(data)
    if "/05_movimento/" in t or "/movimento-oficial/" in t: return ("oficial", "Com a logo oficial")
    if "V15_" in t or "V16_" in t: return ("poppins", "Na Poppins")
    if "/2-assinatura-oficial/animada/" in t or "/biblioteca/arquivos/movimento/" in t or "/assinatura-oficial/animada/" in t:
        if "opcao-" not in t: return ("rodada-final", "Empilhada e em linha")
    if "estudos/arquivos/movimentos" in t:
        n = next(l for l in L if "estudos/arquivos/movimentos" in l).split("/")[-1]
        m, s, _ = TIT_LAB.get(n, ("Estudos", "", ""))
        return ("estudos", f"{m} · {s}" if s else m)
    if "_revisao/" in t or "revisao_" in t: return ("opcoes", "A revisão · 23/10")
    if "opcao-" in t or "Téra - Assinaturas/animadas" in t: return ("opcoes", "As opções · 21 e 22/10")
    if "/PROCESSO/assinatura-tera-bradesco/saida/movimento" in t: return ("opcoes", "Os primeiros testes · 21/10")
    if "/3-versoes/" in t or "/escolha/versoes/" in t: return ("versoes", "As versões da assinatura")
    if "/manual/lab/" in t: return ("entrega-2", "O manual")
    if "/5-motion/filmes/" in t: return ("entrega-2", "Os filmes da logo")
    if re.search(r"/(entrega2|logo2|l2-|logo4|aplic-|cartazes/|sala/sala-|mockup-gradiente)", t): return ("entrega-2", "As aplicações e a sala")
    if "/tera-identidade/public/media/" in t: return ("entrega-1", "Os caminhos e a marca")
    if "7-exports/renders" in t or "/exports/SalaAbaixo" in t or "GAUSSIAN" in t or "partilha" in t or "profundidade-splat" in t: return ("entrega-2", "A matéria · renders e splats")
    if "TÉRA 0109" in t or "pecas-espetaculo" in t or "232.mp4" in t: return ("entrega-2", "As peças e os testes")
    if "/processo/" in t: return ("entrega-1", "O processo")
    if d >= datetime.date(2026, 10, 1): return ("outubro", "A sala e a cromática")
    return ("entrega-1", "Os caminhos e a marca")

saida = []
for k, i in inv.items():
    L = sorted(i["locais"], key=lambda l: (("/tera-identidade/public/" not in l), not LAB_OK.search(l), len(l)))
    if any(FORA.search(l) for l in L): continue
    rodada, serie = classificar(L, i["data"])
    p0 = L[0]
    arq = p0.split("/")[-1]
    # o endereço
    if "/tera-identidade/public/" in p0:
        src = p0.split("/tera-identidade/public")[1]
    elif LAB_OK.search(p0):
        src = LAB + p0.split("/ENTREGA/6-ferramentas")[1]
    else:
        src = None
    w, h, codec, dur = probe(p0)
    if src is None:
        nome = slug(os.path.splitext(arq)[0]) + "-" + k[:6] + ".mp4"
        alvo = os.path.join(DEST, nome)
        if not os.path.exists(alvo):
            leve = codec == "h264" and arq.lower().endswith(".mp4") and i["tam"] <= 8 << 20
            if leve:
                subprocess.run([FF + r"\ffmpeg.exe", "-v", "error", "-y", "-i", p0, "-c", "copy", "-an", "-movflags", "+faststart", alvo])
            else:
                esc = "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))':flags=lanczos"
                cmd = [FF + r"\ffmpeg.exe", "-v", "error", "-y", "-i", p0, "-an", "-vf", esc + ",fps=30,format=yuv420p",
                       "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-movflags", "+faststart"]
                if dur > 30: cmd += ["-t", "30"]   # os longos: os primeiros 30 s
                subprocess.run(cmd + [alvo])
        src = "/media/todos/" + nome
        w2, h2, _, _ = probe(alvo)
        w, h = w2 or w, h2 or h
    titulo = None
    if arq in TIT_LAB:
        m, s, v = TIT_LAB[arq]; titulo = v or s or m
    saida.append({"id": k[:12], "rodada": rodada, "serie": serie, "titulo": titulo or nome_do_arquivo(arq),
                  "src": src, "w": w, "h": h, "data": datetime.date.fromtimestamp(i["data"]).isoformat(),
                  "arquivo": arq, "copias": len(L)})

saida.sort(key=lambda x: (x["data"], x["serie"], x["titulo"]))
json.dump(saida, open(SITE + r"\src\lib\sistema\movimentos-catalogo.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
from collections import Counter
print(len(saida), Counter(x["rodada"] for x in saida))
tot = sum(os.path.getsize(os.path.join(DEST, f)) for f in os.listdir(DEST))
print("public/media/todos MB", round(tot / 2**20))
