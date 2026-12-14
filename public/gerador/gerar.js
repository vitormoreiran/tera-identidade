/* O gerador numa interface só (11/12/2026): a cena e a transição na mesma tela.
   A cena de origem é o gerador de cenas no iframe f-a, sem a interface dele (os botões daqui
   apertam os dele). Com uma cena de destino escolhida, o palco mostra a transição em laço: a origem
   como está, a transição (Luz ou Nuvem) e o destino, tirado de um segundo gerador (f-b, escondido)
   com o mesmo movimento, giro, fundo e formato da origem. Qualquer mudança na origem refaz a transição.
   A Malha (11/12) acontece dentro do próprio gerador (f-a abre /gerador/transicao-malha/): os pontos andam de uma cena à
   outra e a Luz junta as duas; não tira quadros antes, então não usa o f-b nem a tela daqui. */
(() => {
  const $ = id => document.getElementById(id);
  const K = window.TransicaoMotor, S = window.TeraSaida;
  const LUGARES = [["saguao", "Saguão"], ["escada", "Escada"], ["sala-de-led", "Sala de LED"]];
  const DIRECOES = [["primeira", "Primeira entrega"], ["generativa", "Generativa"]];
  const CENAS = DIRECOES.flatMap(([dir, dnome]) => LUGARES.map(([base, nome]) => ({ id: dir + ":" + base, dir, base, nome, dnome })));
  const FORMATOS = ["4:5", "9:16", "1:1", "16:9"];
  const FICA = 1.6, DUR = { nuvem: 2.6, luz: 2.2 }, SEG = 2 * FICA + Math.max(...Object.values(DUR));
  const est = { para: null, tipo: "malha", motor: null, P: null, seqs: {}, chave: "", ocupado: false, pendente: false, versao: 0, exportando: false, t0: 0, msgA: "" };

  const fa = $("f-a"), fb = $("f-b"), tela = $("tela"), tx = tela.getContext("2d");
  const G = f => { try { return f.contentWindow.__gerador || null; } catch { return null; } };
  const T = f => { try { return f.contentWindow.__tera || null; } catch { return null; } };
  const D = f => { try { return f.contentDocument; } catch { return null; } };
  const M = f => { try { return f.contentWindow.__morf || null; } catch { return null; } };
  const esperar = ms => new Promise(ok => setTimeout(ok, ms));
  const estado = (t, erro) => { $("msg").textContent = t; $("msg").className = erro ? "erro" : ""; };
  const progresso = p => { $("prog").hidden = p == null; if (p != null) $("prog-bar").style.width = (p * 100).toFixed(1) + "%"; };

  /* o gerador sem a interface dele: só o palco */
  function enxuto(f) {
    const d = D(f); if (!d || d.getElementById("so-palco")) return;
    const s = d.createElement("style"); s.id = "so-palco"; s.textContent = "#gerador,.estado,.retorno{display:none!important}.app.gerador .palco{grid-template-rows:minmax(0,1fr)!important}"
      // o palco daqui é estreito: o gerador não pode cair no layout de celular dele (palco com meia altura)
      + "@media (max-width:1000px){body{display:grid!important;height:100vh!important;overflow:hidden!important}.palco{order:0!important}#palco{height:auto!important;min-height:0!important}}";
    d.head.append(s); ajusta(f);
  }
  // o gerador mede o palco dele para o tamanho do quadro: depois de tirar a interface, mede de novo
  const ajusta = f => requestAnimationFrame(() => { try { T(f)?.ajustar(); } catch { /* ainda abrindo */ } });
  for (const f of [fa, fb]) f.addEventListener("load", () => enxuto(f));
  window.addEventListener("resize", () => { ajusta(fa); ajusta(fb); });

  async function pronto(f, limite = 90000) {
    const t0 = performance.now();
    for (;;) {
      const g = G(f); if (g && g.GER.bases.length && g.GER.atual >= 0 && !g.GER.ocupado) { enxuto(f); return g; }
      if (performance.now() - t0 > limite) throw new Error("o gerador de cenas não abriu");
      await esperar(150);
    }
  }
  const cenaDe = g => { const b = g.GER.bases[g.GER.atual]; return b ? CENAS.find(c => c.base === b.nome && c.dir === g.GER.direcao) : null; };

  async function irPara(f, cena, n = null) {
    const g = await pronto(f), i = g.GER.bases.findIndex(b => b.nome === cena.base);
    if (i < 0) throw new Error("a cena " + cena.nome + " não está no gerador");
    if (g.GER.atual === i && g.GER.direcao === cena.dir && !g.GER.propria) return g;
    g.GER.direcao = cena.dir; g.GER.hist = []; g.GER.propria = null;
    await g.usarBase(i, n);
    return pronto(f);
  }

  /* ------------------------------------------------------------------ as cenas */
  const cartao = c => `<button type="button" class="card" data-id="${c.id}" aria-pressed="false" title="${c.dnome} · ${c.nome}"><canvas width="240" height="160" aria-hidden="true"></canvas><i aria-hidden="true"></i><span>${c.nome}</span></button>`;
  for (const [dir] of DIRECOES) {
    $("a-" + dir).innerHTML = CENAS.filter(c => c.dir === dir).map(cartao).join("");
    $("b-" + dir).innerHTML = CENAS.filter(c => c.dir === dir).map(cartao).join("");
  }
  const cartoes = id => [...document.querySelectorAll(`.card[data-id="${id}"] canvas`)];
  function pinta(id, fonte) {
    for (const c of cartoes(id)) { const x = c.getContext("2d"), w = fonte.width || fonte.naturalWidth, h = fonte.height || fonte.naturalHeight; if (!w || !h) continue;
      const k = Math.max(c.width / w, c.height / h); x.drawImage(fonte, (c.width - w * k) / 2, (c.height - h * k) / 2, w * k, h * k); }
  }
  const MINI = "gerar:miniatura:";
  const pintadas = new Set();
  for (const c of CENAS) { const u = localStorage.getItem(MINI + c.id); if (!u) continue; const im = new Image(); im.onload = () => pinta(c.id, im); im.src = u; pintadas.add(c.id); }
  // a miniatura é a própria cena: o gerador pinta o cartão dele depois de mostrar; daqui se copia
  function guardaMiniatura(g, c) {
    setTimeout(() => {
      const d = D(fa), fonte = d && d.getElementById("gBases")?.children[g.GER.atual]?.querySelector("canvas");
      if (!fonte || g.GER.propria || cenaDe(g) !== c) return;
      pinta(c.id, fonte); pintadas.add(c.id);
      const k = document.createElement("canvas"); k.width = 240; k.height = 160; k.getContext("2d").drawImage(cartoes(c.id)[0], 0, 0);
      try { localStorage.setItem(MINI + c.id, k.toDataURL("image/jpeg", .82)); } catch { /* sem espaço: fica só nesta visita */ }
    }, 700);
  }
  // enquanto a cena não foi vista, o cartão mostra a foto dela
  async function fotos(g) {
    for (const c of CENAS) { if (pintadas.has(c.id)) continue; const b = g.GER.bases.find(x => x.nome === c.base); if (!b || !b.imagem) continue;
      try { const im = new Image(); im.src = b.imagem; await im.decode(); if (!pintadas.has(c.id)) pinta(c.id, im); } catch { /* fica vazio */ } }
  }

  $("a-primeira").parentElement.parentElement.addEventListener("click", async e => {
    const b = e.target.closest(".card"); if (!b || !b.closest("#a-primeira, #a-generativa")) return;
    try { await irPara(fa, CENAS.find(c => c.id === b.dataset.id)); } catch (err) { console.error(err); estado(err.message, true); }
  });
  for (const [dir] of DIRECOES) $("b-" + dir).onclick = e => { const b = e.target.closest(".card"); if (!b) return;
    const c = CENAS.find(x => x.id === b.dataset.id); est.para = est.para === c ? null : c; marcaDestino(); transicao(); };
  $("b-sem").onclick = () => { est.para = null; marcaDestino(); transicao(); };

  /* ------------------------------------------------------------------ a duração da Malha (o único ajuste; os outros ficam no padrão do gerador) */
  const fmtDur = v => v.toFixed(1).replace(".", ",") + " s";
  // os outros ajustes do gerador ficam zerados: sem avanço de quadro, sem soltura, sem relevo; a Onda só dá a ordem da troca
  const FIXOS = { gMorfCam: "0", gMorfSolt: "0", gMorfRelevo: "0", gMorfOnda: ".5", gMorfLuz: "0" };
  const passaAjustes = () => { const d = D(fa); if (!d) return; const x = d.getElementById("gMorfDur"); if (x) x.value = $("r-dur").value;
    for (const [id, v] of Object.entries(FIXOS)) { const e = d.getElementById(id); if (e) e.value = v; } };
  $("r-dur").addEventListener("input", () => { $("o-dur").textContent = fmtDur(+$("r-dur").value); passaAjustes(); });

  /* ------------------------------------------------------------------ a cromática: a cor do evento na sala (11/12)
     A intensidade e o evento vão para o gerador (window.__crom); os pontos e a onda são calculados lá, e a
     transição pela Malha e a exportação já saem com a cor. O evento fica guardado (é o mesmo da Cromática). */
  const C2 = f => { try { return f.contentWindow.__crom || null; } catch { return null; } };
  const p2 = n => String(n).padStart(2, "0");
  function pintaTons() { const c = C2(fa); if (c) $("c-tons").innerHTML = c.pal.tons.map(t => `<i style="background:${t.hex}" title="${t.hex}"></i>`).join(""); }
  /* (12/12) os sliders: o fio se enche de matéria até o ponto, e o quadradinho toma a cor da matéria ali */
  const TERRA = [110, 74, 48], FIM = [195, 158, 116];   // Terra · Ocre 72% com Cimento (a matéria dos botões)
  function pintaRegua(r) { const p = (+r.value - +r.min) / ((+r.max - +r.min) || 1);
    r.style.setProperty("--p", p.toFixed(4)); r.style.setProperty("--cor", `rgb(${TERRA.map((a, i) => Math.round(a + (FIM[i] - a) * p)).join(",")})`); }
  const reguas = () => document.querySelectorAll(".regua-dur input[type=range]");
  for (const r of reguas()) { r.addEventListener("input", () => pintaRegua(r)); pintaRegua(r); }

  /* a data e a hora em peças: dia, mês, ano, hora e minuto */
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const ev = { year: 2027, month: 7, day: 26, hour: 20, minute: 0 };
  const diasNoMes = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  const LIM = { day: () => [1, diasNoMes(ev.year, ev.month)], month: () => [1, 12], year: () => [1900, 2200], hour: () => [0, 23], minute: () => [0, 59] };
  const PASSO = { minute: 5 };
  const texto = k => k === "month" ? MESES[ev.month - 1] : k === "year" ? String(ev.year) : p2(ev[k]);
  function pintaGiros() { for (const g of document.querySelectorAll(".giro")) { const k = g.dataset.k, [a, b] = LIM[k]();
    g.textContent = texto(k); g.setAttribute("aria-valuenow", ev[k]); g.setAttribute("aria-valuemin", a); g.setAttribute("aria-valuemax", b);
    if (k === "month") g.setAttribute("aria-valuetext", MESES[ev.month - 1]); } }
  function gira(k, n, ciclico = true) { const [a, b] = LIM[k](), tam = b - a + 1; let v = ev[k] + n;
    if (k === "minute" && Math.abs(n) === PASSO.minute) v = Math.round(v / 5) * 5;
    v = ciclico && k !== "year" ? a + (((v - a) % tam) + tam) % tam : Math.min(b, Math.max(a, v));
    ev[k] = v; ev.day = Math.min(ev.day, diasNoMes(ev.year, ev.month)); pintaGiros(); mudaEvento(); }
  for (const g of document.querySelectorAll(".giro")) { const k = g.dataset.k, passo = () => PASSO[k] || 1;
    g.addEventListener("wheel", e => { e.preventDefault(); gira(k, (e.deltaY < 0 ? 1 : -1) * passo()); }, { passive: false });
    g.addEventListener("keydown", e => { const m = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key];
      if (m) { e.preventDefault(); gira(k, m * passo()); return; }
      if (/^\d$/.test(e.key) && k !== "month") { e.preventDefault(); const agora = performance.now();
        g._dig = agora - (g._t || 0) < 1200 ? (g._dig || "") + e.key : e.key; g._t = agora;
        const [a, b] = LIM[k](), v = +g._dig; if (v >= a && v <= b) { ev[k] = v; ev.day = Math.min(ev.day, diasNoMes(ev.year, ev.month)); pintaGiros(); mudaEvento(); }
        if (g._dig.length >= (k === "year" ? 4 : 2)) g._dig = ""; } });
    // arrastar para cima soma, para baixo subtrai: um passo a cada 8 px
    g.addEventListener("pointerdown", e => { g.setPointerCapture?.(e.pointerId); g.classList.add("ativo"); g.focus(); let y0 = e.clientY;
      const mv = ev2 => { const n = Math.trunc((y0 - ev2.clientY) / 8); if (n) { y0 -= n * 8; gira(k, n * passo()); } };
      const up = () => { g.classList.remove("ativo"); g.removeEventListener("pointermove", mv); g.removeEventListener("pointerup", up); g.removeEventListener("pointercancel", up); };
      g.addEventListener("pointermove", mv); g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up); }); }

  function camposDoEvento() { const c = C2(fa); if (!c) return; const e = c.evento;
    Object.assign(ev, { year: e.year, month: e.month, day: e.day, hour: e.hour, minute: e.minute }); pintaGiros();
    $("c-dur").value = e.duration; $("o-cdur").textContent = e.duration + " min"; $("c-blocos").value = e.blocks; $("o-cblocos").textContent = e.blocks;
    for (const r of reguas()) pintaRegua(r); pintaTons(); }
  const forcaCrom = () => $("bloco-crom").classList.contains("fechado") ? 0 : +$("r-crom").value;
  $("r-crom").addEventListener("input", () => { const v = +$("r-crom").value; $("o-crom").textContent = v ? v.toFixed(2).replace(".", ",") : "0";
    $("crom-ev").hidden = !(v > 0); C2(fa)?.set({ forca: forcaCrom() }); });
  // ocultar: o bloco fica só com o título e a cor sai da cena; mostrar devolve a intensidade que estava
  $("b-crom-ocultar").addEventListener("click", () => { const b = $("bloco-crom"), fechar = !b.classList.contains("fechado");
    b.classList.toggle("fechado", fechar); $("b-crom-ocultar").textContent = fechar ? "Mostrar" : "Ocultar";
    $("b-crom-ocultar").setAttribute("aria-expanded", String(!fechar)); C2(fa)?.set({ forca: forcaCrom() }); });
  function mudaEvento() { const c = C2(fa); if (!c) return;
    c.set({ evento: { ...ev, duration: +$("c-dur").value, blocks: +$("c-blocos").value } });
    $("o-cdur").textContent = $("c-dur").value + " min"; $("o-cblocos").textContent = $("c-blocos").value; pintaTons(); }
  for (const id of ["c-dur", "c-blocos"]) $(id).addEventListener("input", mudaEvento);
  // o gerador recarrega quando a cena muda de página: a cromática volta com ele
  fa.addEventListener("load", () => setTimeout(() => { const c = C2(fa); if (!c) return; c.set({ forca: forcaCrom() }); camposDoEvento(); }, 300));

  /* ------------------------------------------------------------------ a área de composição: a linha da passagem e as guias */
  const fatia = () => { const m = M(fa); if (!m || !m.MORF.on) return null; const F = m.FICA, dur = +$("r-dur").value, tot = 2 * F + dur;
    return { F, dur, tot, s: m.posMorf() }; };
  function pintaLinha() {
    const f = est.tipo === "malha" && est.para ? fatia() : null; $("linha-t").hidden = !f; if (!f) return;
    // o fio de matéria cobre a régua toda e enche até o momento atual; a ponta dele é o cursor
    const pp = Math.min(1, Math.max(0, f.s / f.tot)), cab = $("t-cab");
    $("t-pass").style.left = "0%"; $("t-pass").style.width = "100%";
    $("t-pass").style.setProperty("--p", (pp * 100).toFixed(2) + "%");
    cab.style.left = `max(12px, ${(pp * 100).toFixed(2)}%)`;   // a ponta não sai da régua no começo
    $("t-regua").setAttribute("aria-valuenow", Math.round(f.s / f.tot * 100));
    const m = M(fa), p = m.MORF.pausa, naB = (m.MORF.pos ?? 0) >= .5;
    $("t-a").setAttribute("aria-current", String(!naB)); $("t-b").setAttribute("aria-current", String(naB)); $("t-tocar").textContent = !p ? "Pausar" : m.proxDir() < 0 ? "Voltar" : "Tocar"; $("t-tocar").setAttribute("aria-pressed", String(!p));
  }
  $("t-tocar").onclick = () => D(fa)?.getElementById("gMorfPausa")?.click();
  // as pontas da linha levam a cada cena, parada, para enquadrar
  $("t-a").onclick = () => { const f = fatia(); if (f) M(fa).irPara(0); };
  $("t-b").onclick = () => { const f = fatia(); if (f) M(fa).irPara(f.tot); };
  $("b-outra-b").onclick = () => { const f = fatia(); if (!f) return; M(fa).novoEnquadramentoB(); M(fa).irPara(f.tot); };
  function irNa(e) { const f = fatia(); if (!f) return; const b = $("t-regua").getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)); M(fa).irPara(x * f.tot); }
  $("t-regua").addEventListener("pointerdown", e => { $("t-regua").setPointerCapture(e.pointerId); $("t-regua").classList.add("arrasta"); irNa(e); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) $("t-regua").addEventListener(ev, () => $("t-regua").classList.remove("arrasta"));
  $("t-regua").addEventListener("pointermove", e => { if (e.buttons) irNa(e); });
  $("t-regua").addEventListener("keydown", e => { const f = fatia(); if (!f || !/Arrow(Left|Right)/.test(e.key)) return; e.preventDefault();
    M(fa).irPara(Math.min(f.tot, Math.max(0, f.s + (e.key === "ArrowRight" ? .1 : -.1)))); });
  $("t-guias").onclick = () => { const on = $("guias").dataset.ligada !== "true"; $("guias").dataset.ligada = String(on); $("t-guias").setAttribute("aria-pressed", String(on)); };
  // as guias em cima do quadro desenhado (o canvas do gerador, dentro do iframe)
  function pintaGuias() {
    const alvo = !$("tela").hidden ? $("tela") : D(fa)?.getElementById("cv"), g = $("guias"); if (!alvo) return;
    const pb = $("tela").parentElement.getBoundingClientRect(); let r = alvo.getBoundingClientRect();
    if (alvo !== $("tela")) { const fb2 = fa.getBoundingClientRect(); r = { left: r.left + fb2.left, top: r.top + fb2.top, width: r.width, height: r.height }; }
    else { const k = Math.min(r.width / alvo.width, r.height / alvo.height), w = alvo.width * k, h = alvo.height * k; r = { left: r.left + (r.width - w) / 2, top: r.top + (r.height - h) / 2, width: w, height: h }; }
    Object.assign(g.style, { left: (r.left - pb.left) + "px", top: (r.top - pb.top) + "px", width: r.width + "px", height: r.height + "px" });
  }
  (function quadroDaComposicao() { requestAnimationFrame(quadroDaComposicao); try { pintaLinha(); pintaGuias(); } catch { /* o gerador ainda abrindo */ } })();
  function marcaDestino() {
    document.querySelectorAll("#b-primeira .card, #b-generativa .card").forEach(b => b.setAttribute("aria-pressed", String(!!est.para && b.dataset.id === est.para.id)));
  }

  /* ------------------------------------------------------------------ os botões da cena: apertam os do gerador */
  const doA = sel => D(fa)?.querySelector(sel);
  $("b-outra").onclick = () => doA("#gOutra")?.click();
  $("seg-animar").onclick = e => { const b = e.target.closest("button"); if (b) doA(b.dataset.v === "girar" ? "#gGirar" : "#gMov")?.click(); };
  // o fundo: as seis cores da marca lado a lado; o gerador só sabe passar à próxima, então passa até chegar
  const FUNDOS = [["subsolo", "Subsolo", "#0A0A0A"], ["cal", "Cal", "#F7F7F5"], ["cimento", "Cimento", "#B8B5AF"], ["ocre", "Ocre", "#C7955D"], ["terra", "Terra", "#6E4A30"], ["corten", "Corten", "#A54E1F"]];
  $("seg-fundo").innerHTML = FUNDOS.map(([id, nome, hex]) => `<button type="button" data-v="${id}" aria-pressed="false" title="${nome}" aria-label="${nome}"><i style="background:${hex}"></i></button>`).join("");
  $("seg-fundo").onclick = e => { const b = e.target.closest("button"), t = T(fa); if (!b || !t) return;
    for (let k = 0; k < FUNDOS.length && t.estado.fundoCor !== b.dataset.v; k++) doA("#gFundo button")?.click(); };
  $("seg-imagem").onclick = async e => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.v === "propria") return $("arq").click();
    const g = G(fa); if (!g || !g.GER.propria) return; const c = cenaDe(g);
    try { if (c) await irPara(fa, c); } catch (err) { console.error(err); estado(err.message, true); } };
  $("arq").onchange = () => {
    const f = $("arq").files[0], inp = doA("#gArquivo"); $("arq").value = ""; if (!f || !inp) return;
    const dt = new DataTransfer(); dt.items.add(f); inp.files = dt.files; inp.dispatchEvent(new Event("change"));
  };
  $("seg-formato").innerHTML = FORMATOS.map(f => `<button type="button" data-f="${f}" aria-pressed="false">${f}</button>`).join("");
  $("seg-formato").onclick = e => { const b = e.target.closest("button"); if (b) doA(`#gFormatos [data-f="${b.dataset.f}"]`)?.click(); };
  $("seg-tipo").onclick = e => { const b = e.target.closest("button"); if (!b || b.dataset.v === est.tipo) return; const antes = est.tipo; est.tipo = b.dataset.v;
    $("seg-tipo").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.v === est.tipo))); vista();
    if (antes === "malha" || est.tipo === "malha" || !est.ids) transicao(); else montar(); };
  /* a saída da Malha: o quê (a transição, só a origem ou só o destino) e o arquivo (MP4 ou PNG). Escolher Origem ou Destino
     leva o palco até a cena, para ver o que vai sair */
  est.alvo = "trans"; est.arq = "mp4";
  const NOMES_ALVO = { trans: "passagem", A: "origem", B: "destino" };
  function marcaSaida() {
    $("seg-alvo").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === est.alvo)));
    $("seg-arq").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === est.arq)));
  }
  $("seg-alvo").onclick = e => { const b = e.target.closest("button"); if (!b) return; est.alvo = b.dataset.v; marcaSaida();
    const m = M(fa); if (m?.MORF.on) { if (est.alvo === "A") m.irPara(0); else if (est.alvo === "B") m.irPara(m.tot()); } };
  $("seg-arq").onclick = e => { const b = e.target.closest("button"); if (!b) return; est.arq = b.dataset.v; marcaSaida(); };
  const rotuloSaida = () => est.alvo === "trans" && est.arq === "png" ? "Baixar este momento da passagem · PNG" : `Baixar ${est.alvo === "trans" ? "a passagem" : "só a " + NOMES_ALVO[est.alvo]} · ${est.arq.toUpperCase()}`;
  $("baixar").onclick = () => {
    if (!est.para) return doA("#gPng")?.click();
    if (est.tipo !== "malha") return exportar();
    if (est.arq === "png") return M(fa)?.png(est.alvo === "trans" ? null : est.alvo);
    exportarMalha(est.alvo === "trans" ? null : est.alvo);
  };

  /* ------------------------------------------------------------------ o estado da origem, a cada instante */
  function sincroniza() {
    const g = G(fa), t = T(fa); if (!g || g.GER.atual < 0) return;
    const c = cenaDe(g), propria = g.GER.propria, d = D(fa);
    document.querySelectorAll("#a-primeira .card, #a-generativa .card").forEach(b => b.setAttribute("aria-pressed", String(!propria && !!c && b.dataset.id === c.id)));
    $("seg-imagem").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.v === "propria") === !!propria)));
    $("seg-animar").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(!!(b.dataset.v === "girar" ? g.GIRO.on : g.MOVI.on))));
    $("seg-fundo").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(!!t && b.dataset.v === t.estado.fundoCor)));
    $("seg-formato").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.f === g.GER.formato)));
    if (!est.exportando) $("baixar").textContent = !est.para ? (d?.getElementById("gPng")?.textContent || "Baixar PNG") : est.tipo === "malha" ? rotuloSaida() : "Baixar a passagem · MP4";
    $("info").textContent = c ? `${c.dnome} · ${propria ? "sua imagem com " + c.nome : c.nome} · enquadramento nº ${g.GER.n} · ${g.GER.formato}${est.para ? " → " + est.para.dnome + " · " + est.para.nome : ""}` : "";
    const msg = d?.getElementById("msg");
    if (!est.para && !est.ocupado && msg && msg.textContent !== est.msgA) { est.msgA = msg.textContent; estado(msg.textContent, msg.classList.contains("erro")); }
    const chave = [c && c.id, g.GER.n, propria, g.MOVI.on, g.GIRO.on, t && t.estado.fundoCor, g.GER.formato].join("|");
    if (chave !== est.chave) {
      const antes = est.chave; est.chave = chave;
      if (c && !propria) guardaMiniatura(g, c);
      if (antes && est.para) transicao();
    }
  }

  /* ------------------------------------------------------------------ a transição */
  function vista() {
    const ha = !!est.para && est.tipo !== "malha";   // a Malha toca no próprio gerador
    const malha = !!est.para && est.tipo === "malha";
    $("b-sem").hidden = $("bloco-pass").hidden = !est.para;
    $("campos-b").hidden = $("campo-dur").hidden = $("campo-alvo").hidden = $("campo-arq").hidden = !malha;
    $("n-saida").textContent = est.para ? "5" : "4";
    fa.classList.toggle("oculto", ha); tela.hidden = !ha;
    if (!ha) { $("aviso").hidden = true; est.msgA = ""; }
  }
  const brilho = async url => { const im = await K.carregar(url), k = document.createElement("canvas"); k.width = 32; k.height = 32;
    const x = k.getContext("2d"); x.drawImage(im, 0, 0, 32, 32); const p = x.getImageData(0, 0, 32, 32).data; let l = 0;
    for (let i = 0; i < p.length; i += 4) l += .2126 * p[i] + .7152 * p[i + 1] + .0722 * p[i + 2]; return l / (p.length / 4) / 255; };
  async function sequencia(r) { const urls = r.quadros.map(b => URL.createObjectURL(b)); return { urls, fps: r.fps, claro: await brilho(urls[0]) > .5, nome: r.nome }; }
  function soltaSeqs() { for (const s of Object.values(est.seqs)) s.urls.forEach(u => URL.revokeObjectURL(u)); est.seqs = {}; }

  // fb só abre na primeira transição, já na cena de destino
  function abreB(c, formato) { if (!fb.getAttribute("src")) fb.src = `/gerador/gerador-de-cenas/?gerador&base=${encodeURIComponent(c.base)}&f=${formato.replace(":", "x")}${c.dir !== "generativa" ? "&dir=" + c.dir : ""}`; }

  async function transicao() {
    vista();
    if (!est.para) { M(fa)?.desligarMorf(); if (est.motor) { est.motor.soltar(); est.motor = null; } soltaSeqs(); est.ids = null; progresso(null); return; }
    if (est.ocupado || est.exportando) { est.pendente = true; return; }
    est.ocupado = true; const minha = ++est.versao;
    try {
      if (est.tipo === "malha") {
        if (est.motor) { est.motor.soltar(); est.motor = null; } soltaSeqs(); est.ids = null;
        const gA = await pronto(fa), destino = est.para, origem = cenaDe(gA), m = M(fa);
        estado("abrindo a cena de destino…");
        passaAjustes(); const luz = D(fa)?.getElementById("gMorfLuz"); if (luz) luz.value = 0;   // a Malha sem luz (11/12)
        await m.prepararMorf({ id: destino.id, dir: destino.dir, base: destino.base, nome: destino.nome });
        $("t-a").textContent = origem ? (origem.dir === "primeira" ? "P · " : "G · ") + origem.nome : "A";
        $("t-b").textContent = (destino.dir === "primeira" ? "P · " : "G · ") + destino.nome;
        if (minha !== est.versao || est.para !== destino) return;
        m.paraNoComeco();   // fica na cena A; o Tocar leva até a B e para
        est.nomes = [origem ? `${origem.base}-${origem.dir}` : "cena", `${destino.base}-${destino.dir}`];
        estado(`transição pronta · Malha · ${origem ? origem.dnome + " · " + origem.nome : "cena"} → ${destino.dnome} · ${destino.nome}`);
        return;
      }
      M(fa)?.desligarMorf();
      if (!est.ids) { $("aviso").hidden = false; $("aviso").textContent = "preparando a transição…"; }
      const gA = await pronto(fa), formato = gA.GER.formato, destino = est.para, origem = cenaDe(gA);
      estado("tirando a cena de origem…"); progresso(0);
      const ra = await gA.quadros({ formato, seg: SEG, fps: 30, aoProgresso: p => { estado(`tirando a cena de origem: ${Math.round(p * 100)}%`); progresso(p / 2); } });
      estado("abrindo a cena de destino…"); abreB(destino, formato);
      const gB = await irPara(fb, destino), dB = D(fb), tA = T(fa), tB = T(fb);
      if (gB.MOVI.on !== gA.MOVI.on) dB.getElementById("gMov").click();
      if (gB.GIRO.on !== gA.GIRO.on) dB.getElementById("gGirar").click();
      for (let k = 0; k < 8 && tB && tA && tB.estado.fundoCor !== tA.estado.fundoCor; k++) dB.querySelector("#gFundo button")?.click();
      const rb = await gB.quadros({ formato, seg: SEG, fps: 30, aoProgresso: p => { estado(`tirando a cena de destino: ${Math.round(p * 100)}%`); progresso(.5 + p / 2); } });
      if (minha !== est.versao || est.para !== destino) return;
      soltaSeqs();
      est.seqs = { [K.novoId()]: await sequencia(ra) }; const idA = Object.keys(est.seqs)[0];
      const idB = K.novoId(); est.seqs[idB] = await sequencia(rb); est.ids = [idA, idB];
      est.nomes = [origem ? `${origem.base}-${origem.dir}` : "cena", `${destino.base}-${destino.dir}`];
      await montar();
    } catch (err) { console.error(err); estado(err.message || "não foi possível fazer a transição", true); }
    finally { est.ocupado = false; progresso(null); $("aviso").hidden = true; if (est.pendente) { est.pendente = false; transicao(); } }
  }

  function projeto() {
    const [a, b] = est.ids;
    const e = id => ({ id, nome: id, imagem: "seq:" + id, base: est.seqs[id].claro ? "claro" : "escuro", dur: FICA, frase: "", zoom: 3, enquadra: 50, veu: 0 });
    const tr = { tipo: est.tipo, dur: DUR[est.tipo], forca: 100, giro: 1, dir: 1, densidade: 3 };
    return { versao: 1, laco: false, estados: [e(a), e(b)], transicoes: { [a]: tr, [b]: { ...tr } },
             logo: { versao: "auto", campos: 0, linha: null }, texto: { esq: "", dir: "" }, imagens: {}, seqs: est.seqs };
  }
  const formatoSaida = () => S.formato((G(fa)?.GER.formato || "4:5").replace(":", "x"));
  async function montar() {
    if (!est.ids) return;
    const F = formatoSaida(); est.P = projeto();
    if (est.motor) est.motor.soltar();
    est.motor = K.criar(F.w, F.h, { ss: 1 }); tela.width = F.w; tela.height = F.h;
    const falhas = await est.motor.preparar(est.P);
    if (falhas.length) estado("Não abriu: " + falhas.join(", "), true);
    else estado(`transição pronta · ${est.tipo === "luz" ? "Luz" : "Nuvem"} · ${F.w} × ${F.h} · ${est.motor.linha(est.P).dur.toFixed(1).replace(".", ",")} s`);
    est.t0 = performance.now();
  }

  function laco(agora) {
    requestAnimationFrame(laco);
    if (!est.para || !est.motor || est.exportando) return;
    const dur = est.motor.linha(est.P).dur, t = ((agora - est.t0) / 1000) % (dur + .4);
    tx.drawImage(est.motor.quadro(est.P, Math.min(t, dur - 1e-3)), 0, 0);
  }

  async function exportar() {
    if (est.exportando || est.ocupado || !est.motor) return;
    est.exportando = true; const bt = $("baixar"); bt.disabled = true; progresso(0);
    const F = formatoSaida(), fps = 30, dur = est.motor.linha(est.P).dur, n = Math.max(1, Math.round(dur * fps)), quadros = Array.from({ length: n }, (_, i) => i);
    let mx = null;
    try {
      mx = K.criar(F.w, F.h, { ss: 2 }); await mx.preparar(est.P);
      const r = await S.paraVideo({ canvas: mx.canvas, fps, quadros, bitrate: 24_000_000,
        aoDesenhar: i => { mx.quadro(est.P, i / fps); },
        aoProgresso: (p, i) => { progresso(p); bt.textContent = "Exportando… " + Math.round(p * 100) + "%"; estado(`exportando: quadro ${i + 1} de ${n}`); if (i % 6 === 0) tx.drawImage(mx.canvas, 0, 0); } });
      const nome = S.nome("transicao", F.id, [...est.nomes, est.tipo], r.ext);
      S.baixar(r.blob, nome); estado((r.exato ? "exportado: " : "exportado em tempo real: ") + nome);
    } catch (err) { console.error(err); estado("não foi possível exportar: " + err.message, true); }
    finally { if (mx) mx.soltar(); est.exportando = false; bt.disabled = false; progresso(null); est.t0 = performance.now(); if (est.pendente) { est.pendente = false; transicao(); } }
  }

  // a Malha: os quadros saem do gerador já no tamanho de saída e viram o vídeo aqui, pela mesma saída comum
  // lado: null, a passagem; "A" ou "B", só a cena de origem ou de destino (com o giro e o Movimento, se ligados)
  async function exportarMalha(lado = null) {
    if (est.exportando || est.ocupado || !M(fa)?.MORF.on) return;
    est.exportando = true; const bt = $("baixar"); bt.disabled = true; progresso(0);
    const g = G(fa), F = formatoSaida(), fps = 30, m = M(fa);
    try {
      const r = await g.quadrosMorf({ formato: g.GER.formato, fps, fixo: lado === "A" ? 0 : lado === "B" ? m.tot() : null,
        aoProgresso: p => { progresso(p / 2); bt.textContent = "Exportando… " + Math.round(p * 50) + "%"; estado(`desenhando a passagem: ${Math.round(p * 100)}%`); } });
      tela.width = F.w; tela.height = F.h;
      const v = await S.paraVideo({ canvas: tela, fps, quadros: r.quadros.map((_, i) => i), bitrate: 24_000_000,
        aoDesenhar: async i => { const b = await createImageBitmap(r.quadros[i]); tx.drawImage(b, 0, 0, tela.width, tela.height); b.close(); },
        aoProgresso: (p, i) => { progresso(.5 + p / 2); bt.textContent = "Exportando… " + Math.round(50 + p * 50) + "%"; estado(`gravando: quadro ${i + 1} de ${r.quadros.length}`); } });
      const nome = lado ? S.nome("cena", F.id, [est.nomes[lado === "A" ? 0 : 1]], v.ext) : S.nome("transicao", F.id, [...est.nomes, "malha"], v.ext);
      S.baixar(v.blob, nome); estado((v.exato ? "exportado: " : "exportado em tempo real: ") + nome);
    } catch (err) { console.error(err); estado("não foi possível exportar: " + err.message, true); }
    finally { est.exportando = false; bt.disabled = false; progresso(null); if (est.pendente) { est.pendente = false; transicao(); } }
  }

  /* ------------------------------------------------------------------ começo */
  pronto(fa).then(g => { fotos(g); camposDoEvento(); C2(fa)?.set({ forca: forcaCrom() }); setInterval(sincroniza, 250); sincroniza(); requestAnimationFrame(laco); })
    .catch(err => { console.error(err); estado(err.message, true); });
})();
