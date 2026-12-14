"use client";

/* Os movimentos: tudo o que fizemos em movimento, da Entrega 1 à logo
   oficial, numa página só, rodada por rodada, para escolher o que fica e o
   que sai. Cada peça tem um card com as duas escolhas; a escolha é gravada no
   servidor (/api/escolhas) com o nome de quem escolheu, e todo mundo vê a
   mesma (a página busca de novo a cada 30 s e ao voltar para a aba). No
   topo, as contas e um filtro (todas, sem escolha, ficam, saem).
   Cada série é uma fileira de peças na mesma altura; os vídeos tocam só
   quando estão à vista. Fora do brand book: quase tudo é anterior à logo
   oficial. */

import { useCallback, useEffect, useRef, useState } from "react";
import { RODADAS, TODAS_AS_PECAS, type Peca } from "@/lib/sistema/movimentos-todos";
import { MotionDaLogo } from "./motion-da-logo";
import { useAndamento } from "./revisao";

type Escolha = { v: "fica" | "sai"; quem: string; quando: string };
type Filtro = "todas" | "sem" | "fica" | "sai";

/* as escolhas, do servidor, com a gravação otimista */
function useEscolhas() {
  const { comNome } = useAndamento();
  const [escolhas, setEscolhas] = useState<Record<string, Escolha>>({});
  const [estado, setEstado] = useState<"carregando" | "ok" | "salvando" | "erro">("carregando");
  const pendentes = useRef(0);
  const fila = useRef<Promise<void>>(Promise.resolve());
  const atuais = useRef<Record<string, Escolha>>({});
  // o que se escolheu aqui há pouco vale sobre a leitura do servidor, que passa por um cache curto
  const recentes = useRef<Record<string, { e: Escolha | null; t: number }>>({});
  useEffect(() => { atuais.current = escolhas; }, [escolhas]);
  const buscar = useCallback(async () => {
    try {
      const r = await fetch("/api/escolhas", { cache: "no-store" });
      if (!r.ok) throw new Error();
      const j = (await r.json()) as { escolhas: Record<string, Escolha> };
      if (pendentes.current === 0) {
        const n = { ...j.escolhas }, agora = Date.now();
        for (const [id, r] of Object.entries(recentes.current)) {
          if (agora - r.t > 120000) { delete recentes.current[id]; continue; }
          if (r.e) n[id] = r.e; else delete n[id];
        }
        atuais.current = n; setEscolhas(n); setEstado("ok");
      }
    } catch { setEstado("erro"); }
  }, []);
  useEffect(() => {
    const q = requestAnimationFrame(buscar);
    const t = setInterval(() => { if (document.visibilityState === "visible") buscar(); }, 30000);
    const foco = () => { if (document.visibilityState === "visible") buscar(); };
    document.addEventListener("visibilitychange", foco);
    return () => { cancelAnimationFrame(q); clearInterval(t); document.removeEventListener("visibilitychange", foco); };
  }, [buscar]);
  const escolher = useCallback((id: string, v: "fica" | "sai") => comNome(async quem => {
    // a mesma escolha de novo desfaz
    const nova = atuais.current[id]?.v === v ? null : v;
    const n = { ...atuais.current };
    if (nova) n[id] = { v: nova, quem, quando: new Date().toISOString() }; else delete n[id];
    recentes.current[id] = { e: nova ? n[id] : null, t: Date.now() };
    atuais.current = n;
    setEscolhas(n);
    pendentes.current++; setEstado("salvando");
    // uma gravação de cada vez: o servidor lê o estado e reescreve, e duas ao mesmo tempo se apagariam
    fila.current = fila.current.then(async () => {
      try {
        const r = await fetch("/api/escolhas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, v: nova, quem }) });
        if (!r.ok) throw new Error();
        pendentes.current--; if (pendentes.current === 0) setEstado("ok");
      } catch { pendentes.current--; setEstado("erro"); }
    });
  }), [comNome]);
  return { escolhas, escolher, estado };
}

function Tile({ p, e, aoEscolher }: { p: Peca; e?: Escolha; aoEscolher: (v: "fica" | "sai") => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [prop, setProp] = useState(p.w && p.h ? p.w / p.h : 16 / 9);
  const gif = /\.(gif|jpe?g|png|webp)$/i.test(p.src);   // as imagens (07/12) entram como o gif
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.15 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const botao = (v: "fica" | "sai", rotulo: string) => {
    const ativo = e?.v === v;
    const cor = v === "fica" ? "border-[#8fd19e] bg-[#8fd19e] text-preto" : "border-[#ef8a7a] bg-[#ef8a7a] text-preto";
    return (
      <button type="button" onClick={() => aoEscolher(v)} aria-pressed={ativo}
              className={`flex-1 rounded-full border px-3 py-1 font-univers text-[12px] transition-colors ${ativo ? cor : "border-white/20 text-branco/60 hover:border-white/50 hover:text-branco"}`}>
        {rotulo}
      </button>
    );
  };
  return (
    <figure className={`shrink-0 transition-opacity ${e?.v === "sai" ? "opacity-40 hover:opacity-80" : ""}`} style={{ width: `calc(var(--alt) * ${prop})`, minWidth: 150 }}>
      <div className={`overflow-hidden bg-[#111110] ring-1 ${e?.v === "fica" ? "ring-[#8fd19e]" : e?.v === "sai" ? "ring-[#ef8a7a]/60" : "ring-transparent"}`} style={{ height: "var(--alt)" }}>
        {gif
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={p.src} alt={p.titulo} loading="lazy" className="h-full w-full object-contain"
                 onLoad={x => { const i = x.currentTarget; if (i.naturalWidth) setProp(i.naturalWidth / i.naturalHeight); }} />
          : <video ref={ref} src={p.src} muted loop playsInline preload="none" aria-label={p.titulo} className="h-full w-full object-contain"
                   onLoadedMetadata={x => { const v = x.currentTarget; if (v.videoWidth) setProp(v.videoWidth / v.videoHeight); }} />}
      </div>
      <figcaption className="mt-2">
        <p className="truncate font-univers text-[12px] leading-snug text-branco/60" title={`${p.titulo} · ${p.arquivo}`}>{p.titulo}</p>
        <div className="mt-2 flex gap-1.5">{botao("fica", "Fica")}{botao("sai", "Sai")}</div>
        {e && <p className="mt-1 truncate font-univers text-[10.5px] text-branco/35">{e.quem}</p>}
      </figcaption>
    </figure>
  );
}

/* uma ferramenta: o que faz, os movimentos que tem, e ela mesma, ao vivo,
   aqui (carrega só quando se pede: várias delas usam a placa de vídeo) */
export function MovimentosView() {
  const { escolhas, escolher, estado } = useEscolhas();
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [soLogo, setSoLogo] = useState(true);
  const total = TODAS_AS_PECAS.length;
  const fica = TODAS_AS_PECAS.filter(p => escolhas[p.id]?.v === "fica").length;
  const sai = TODAS_AS_PECAS.filter(p => escolhas[p.id]?.v === "sai").length;
  const passa = (p: Peca) => (!soLogo || p.logo) && (filtro === "todas" || (filtro === "sem" ? !escolhas[p.id] : escolhas[p.id]?.v === filtro));
  const daLogo = TODAS_AS_PECAS.filter(p => p.logo).length;
  const FILTROS: [Filtro, string][] = [["todas", `Todas · ${total}`], ["sem", `Sem escolha · ${total - fica - sai}`], ["fica", `Ficam · ${fica}`], ["sai", `Saem · ${sai}`]];

  return (
    <main className="pb-32">
      <section className="border-b border-white/10 px-5 py-10 md:px-10 md:py-16">
        <p className="font-univers text-[12px] uppercase tracking-[0.14em] text-branco/65">Fora do brand book · da Entrega 1 à logo oficial</p>
        <h1 className="mt-6 font-univers text-[44px] font-light leading-[1.02] tracking-[-0.025em] md:text-[80px]">A logo em movimento</h1>
        <p className="mt-6 max-w-[800px] font-univers text-[17px] font-light leading-relaxed text-branco/60 md:text-[19px]">
          O que desenvolvemos para o nome se mover: primeiro o motion da logo, uma ferramenta só, com os quatro modos (areia, pontos, câmera e vetor) ao vivo na logo oficial;
          depois tudo o que já saiu delas em vídeo, {total} peças em {RODADAS.length} rodadas, cada uma uma vez só, com fica ou sai em cada uma.
        </p>
        <nav className="mt-8 flex flex-wrap gap-x-8 gap-y-2 font-univers text-[13px] uppercase tracking-[0.14em] text-branco/60">
          <a href="#aprovado" className="underline decoration-white/20 underline-offset-[8px] hover:text-branco">O aprovado</a>
          <a href="#ferramentas" className="underline decoration-white/20 underline-offset-[8px] hover:text-branco">O motion da logo</a>
          <a href="#videos" className="underline decoration-white/20 underline-offset-[8px] hover:text-branco">Os vídeos · {total}</a>
        </nav>
      </section>

      {/* o aprovado primeiro (04/12/2026): a logo oficial, inteira; os grãos ficam só como processo, abaixo */}
      <section id="aprovado" className="scroll-mt-[72px] border-b border-white/10 px-5 py-14 md:px-10 md:py-20">
        <p className="font-univers text-[12px] text-branco/40">O aprovado · no brand book, p. 10</p>
        <h2 className="mt-3 max-w-[900px] font-univers text-[34px] font-light leading-tight tracking-[-0.02em] md:text-[52px]">Logo pelo espaço</h2>
        <p className="mt-4 max-w-[800px] font-univers text-[16px] font-light leading-relaxed text-branco/55 md:text-[18px]">
          A logo entra pela parede, para no centro, reta e inteira, e sai pela outra parede. A curva é só a perspectiva do espaço: a logo não se deforma. 12,8 s, em 16:9 e 9:16.
        </p>
        <div className="mt-12 flex flex-col gap-6 md:flex-row md:items-end">
          <video src="/media/movimento-oficial/tera-bradesco_movimento_logo-pelo-espaco_16x9.mp4" muted loop autoPlay playsInline className="w-full bg-black md:w-auto md:max-h-[70vh] md:min-w-0 md:flex-1" />
          <video src="/media/movimento-oficial/tera-bradesco_movimento_logo-pelo-espaco_9x16.mp4" muted loop autoPlay playsInline className="mx-auto h-[70vh] w-auto bg-black" />
        </div>
      </section>

      <section id="ferramentas" className="scroll-mt-[72px] border-b border-white/10 px-5 py-14 md:px-10 md:py-20">
        <p className="font-univers text-[12px] text-branco/40">O motion da logo · processo, fora do brand book</p>
        <h2 className="mt-3 max-w-[900px] font-univers text-[34px] font-light leading-tight tracking-[-0.02em] md:text-[52px]">Quatro modos, uma ferramenta</h2>
        <p className="mt-4 max-w-[800px] font-univers text-[16px] font-light leading-relaxed text-branco/55 md:text-[18px]">
          Areia: os grãos enchem a logo. Pontos: a assinatura em milhões de grãos, com espessura e cinema. Câmera: a logo no espaço, nas seis entradas, vista por uma câmera que você move. Vetor: a malha corre dentro das letras, nos oito filmes. Cada modo com todas as funções da ferramenta dele, num painel só; todos com a logo oficial.
        </p>
        <div className="mt-12"><MotionDaLogo className="h-[calc(100vh-96px)] min-h-[640px]" /></div>
      </section>

      <section id="videos" className="scroll-mt-[72px] px-5 pb-4 pt-14 md:px-10 md:pt-20">
        <p className="font-univers text-[12px] text-branco/40">Os vídeos</p>
        <h2 className="mt-3 font-univers text-[34px] font-light leading-tight tracking-[-0.02em] md:text-[52px]">Tudo o que saiu, rodada por rodada</h2>
        <ol className="mt-10 grid max-w-[960px] gap-x-10 border-t border-white/10 md:grid-cols-2">
          {RODADAS.map((r, k) => (
            <li key={r.id} className="border-b border-white/10">
              <a href={`#${r.id}`} className="group flex items-baseline gap-4 py-3">
                <span className="w-6 font-univers text-[12px] text-branco/35">{String(k + 1).padStart(2, "0")}</span>
                <span className="font-univers text-[17px] text-branco/80 group-hover:text-branco">{r.nome}</span>
                <span className="ml-auto shrink-0 font-univers text-[12px] text-branco/40">{r.quando} · {r.series.reduce((a, s) => a + s.pecas.length, 0)}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      {/* as contas e o filtro, sempre à vista */}
      <div className="sticky top-[72px] z-20 flex flex-wrap items-center gap-2 border-b border-white/10 bg-preto/95 px-5 py-3 backdrop-blur md:px-10">
        <button type="button" onClick={() => setSoLogo(v => !v)} aria-pressed={soLogo}
                className={`mr-2 rounded-full border px-3 py-1 font-univers text-[12.5px] ${soLogo ? "border-[#8fd19e] bg-[#8fd19e] text-preto" : "border-white/20 text-branco/70 hover:border-white/50"}`}>
          {soLogo ? `Só a logo · ${daLogo}` : `Tudo · ${total}`}
        </button>
        {FILTROS.map(([f, r]) => (
          <button key={f} type="button" onClick={() => setFiltro(f)} aria-pressed={filtro === f}
                  className={`rounded-full border px-3 py-1 font-univers text-[12.5px] ${filtro === f ? "border-branco bg-branco text-preto" : "border-white/20 text-branco/70 hover:border-white/50"}`}>{r}</button>
        ))}
        <span className="ml-auto font-neue-montreal-mono text-[11px] text-branco/45">
          {estado === "erro" ? "sem conexão" : estado === "salvando" ? "salvando…" : estado === "carregando" ? "carregando…" : "salvo"}
        </span>
      </div>

      {RODADAS.map((r, k) => {
        const series = r.series.map(s => ({ ...s, pecas: s.pecas.filter(passa) })).filter(s => s.pecas.length);
        if (!series.length) return null;
        return (
          <section key={r.id} id={r.id} className="scroll-mt-[128px] border-b border-white/10 px-5 py-14 md:px-10 md:py-20" style={{ ["--alt" as string]: "clamp(140px, 24vh, 240px)" }}>
            <header className="mb-12 max-w-[820px]">
              <p className="font-univers text-[12px] text-branco/40">{String(k + 1).padStart(2, "0")} · {r.quando}</p>
              <h2 className="mt-3 font-univers text-[34px] font-light leading-tight tracking-[-0.02em] md:text-[52px]">{r.nome}</h2>
              <p className="mt-4 font-univers text-[16px] font-light leading-relaxed text-branco/55 md:text-[18px]">{r.sobre}</p>
            </header>
            <div className="space-y-12">
              {series.map(s => (
                <div key={s.nome}>
                  <div className="mb-4 flex items-baseline gap-4">
                    <h3 className="font-univers text-[13px] uppercase tracking-[0.14em] text-branco/70">{s.nome}</h3>
                    <span className="font-univers text-[12px] text-branco/35">{s.pecas.length}</span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-6">
                    {s.pecas.map(p => <Tile key={p.id} p={p} e={escolhas[p.id]} aoEscolher={v => escolher(p.id, v)} />)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
