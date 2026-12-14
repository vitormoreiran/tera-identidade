/* saida.js — a saída comum das ferramentas (Matéria, Cromática e Sala):
   os mesmos formatos, um exportador de vídeo e a mesma regra de nome.

   Os formatos são os mesmos em todas, com o mesmo id, o mesmo rótulo e o
   mesmo tamanho; o 32:17 é a tela de fundo da Sala, 32 × 17 módulos de
   480 mm. Cada ferramenta pode desenhar maior (escala), nunca em outra razão.

   O nome do arquivo é sempre
       tera_<ferramenta>_<formato>_<o que é>.<extensão>
   em minúsculas e sem acento, com "-" dentro de cada parte e "_" entre elas:
       tera_sala_9x16_chapado_0-250.mp4
       tera_cromatica_4x5_evento-xyz_laco-8s.mp4
       tera_materia_16x9_rajada_4s.mp4

   O exportador desenha quadro a quadro. Dois caminhos, porque nenhum dos dois
   serve para tudo:

   MP4   H.264 pelo WebCodecs, com o contêiner escrito aqui. Cada quadro leva
         o carimbo i/fps, então o vídeo dura exatamente quadros ÷ fps, por
         mais que cada quadro demore para desenhar. É o arquivo pronto para
         postar. Sem WebCodecs, cai no MediaRecorder em tempo real (MP4 ou
         WebM), em que os carimbos vêm do relógio: serve para aprovar.

   PNG   Sequência exata dentro de um .zip. Cada quadro é desenhado, lido e
         gravado sem relógio nenhum no meio — o quadro 137 é o quadro 137.
         É o que vai para composição, e é o único que faz sentido para os
         modos de profundidade e de máscara, que existem para virar canal
         em outro software. */

(function (raiz) {
  "use strict";

  const FORMATOS = [
    { id: "9x16",  rotulo: "9:16",  w: 1080, h: 1920, nota: "vertical" },
    { id: "4x5",   rotulo: "4:5",   w: 1080, h: 1350, nota: "retrato" },
    { id: "1x1",   rotulo: "1:1",   w: 1080, h: 1080, nota: "quadrado" },
    { id: "16x9",  rotulo: "16:9",  w: 1920, h: 1080, nota: "horizontal" },
    { id: "32x17", rotulo: "32:17", w: 1920, h: 1020, nota: "parede" },
  ];
  const formato = id => FORMATOS.find(f => f.id === id || f.rotulo === id) || null;

  /* ── o nome do arquivo ───────────────────────────────────────────────── */

  const slug = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 42);
  // nome("sala", "9x16", ["chapado", "0-250"], "mp4") → tera_sala_9x16_chapado_0-250.mp4
  function nome(ferramenta, idFormato, partes, ext) {
    const f = formato(idFormato);
    return ["tera", ferramenta, f ? f.id : slug(idFormato || "livre"), ...(partes || []).map(slug)]
      .filter(Boolean).join("_") + "." + ext;
  }

  /* ── zip (método "store", sem compressão) ─────────────────────────────
     PNG já vem comprimido; recomprimir só gastaria tempo. */

  const TABELA_CRC = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = TABELA_CRC[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function horaDOS(d) {
    return {
      hora: ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF,
      data: (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF,
    };
  }

  function Zip() {
    const entradas = [];
    let deslocamento = 0;
    const partes = [];
    const { hora, data } = horaDOS(new Date());

    function adicionar(nome, bytes) {
      const nomeBytes = new TextEncoder().encode(nome);
      const crc = crc32(bytes);
      const cab = new DataView(new ArrayBuffer(30 + nomeBytes.length));
      cab.setUint32(0, 0x04034b50, true);
      cab.setUint16(4, 20, true); cab.setUint16(6, 0, true); cab.setUint16(8, 0, true);
      cab.setUint16(10, hora, true); cab.setUint16(12, data, true);
      cab.setUint32(14, crc, true);
      cab.setUint32(18, bytes.length, true);
      cab.setUint32(22, bytes.length, true);
      cab.setUint16(26, nomeBytes.length, true); cab.setUint16(28, 0, true);
      new Uint8Array(cab.buffer, 30).set(nomeBytes);

      partes.push(new Uint8Array(cab.buffer), bytes);
      entradas.push({ nomeBytes, crc, tam: bytes.length, deslocamento });
      deslocamento += cab.buffer.byteLength + bytes.length;
    }

    function fechar() {
      const central = [];
      let tamCentral = 0;
      for (const e of entradas) {
        const c = new DataView(new ArrayBuffer(46 + e.nomeBytes.length));
        c.setUint32(0, 0x02014b50, true);
        c.setUint16(4, 20, true); c.setUint16(6, 20, true);
        c.setUint16(8, 0, true);  c.setUint16(10, 0, true);
        c.setUint16(12, hora, true); c.setUint16(14, data, true);
        c.setUint32(16, e.crc, true);
        c.setUint32(20, e.tam, true); c.setUint32(24, e.tam, true);
        c.setUint16(28, e.nomeBytes.length, true);
        c.setUint16(30, 0, true); c.setUint16(32, 0, true);
        c.setUint16(34, 0, true); c.setUint16(36, 0, true);
        c.setUint32(38, 0, true);
        c.setUint32(42, e.deslocamento, true);
        new Uint8Array(c.buffer, 46).set(e.nomeBytes);
        central.push(new Uint8Array(c.buffer));
        tamCentral += c.buffer.byteLength;
      }
      const fim = new DataView(new ArrayBuffer(22));
      fim.setUint32(0, 0x06054b50, true);
      fim.setUint16(4, 0, true); fim.setUint16(6, 0, true);
      fim.setUint16(8, entradas.length, true); fim.setUint16(10, entradas.length, true);
      fim.setUint32(12, tamCentral, true);
      fim.setUint32(16, deslocamento, true);
      fim.setUint16(20, 0, true);
      return new Blob([...partes, ...central, new Uint8Array(fim.buffer)],
                      { type: "application/zip" });
    }

    return { adicionar, fechar, get quantidade() { return entradas.length; } };
  }

  /* ── vídeo ───────────────────────────────────────────────────────────── */

  const TIPOS_MP4 = [
    "video/mp4;codecs=avc1.640028",
    "video/mp4;codecs=avc1.42E01E",
    "video/mp4",
  ];
  const temWebCodecs = () => typeof VideoEncoder === "function" && typeof VideoFrame === "function";

  // o que vai sair: MP4 exato (WebCodecs), MP4 ou WebM em tempo real (MediaRecorder), ou nada
  function tipoDeVideo() {
    return temWebCodecs() ? "video/mp4;codecs=avc1.640028" : tipoDoGravador();
  }
  function tipoDoGravador() {
    if (typeof MediaRecorder === "undefined") return null;
    for (const t of TIPOS_MP4) if (MediaRecorder.isTypeSupported(t)) return t;
    for (const t of ["video/webm;codecs=vp9", "video/webm;codecs=vp8"]) {
      if (MediaRecorder.isTypeSupported(t)) return t;
    }
    return null;
  }

  const esperar = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));
  /* Devolver a vez sem relógio: com a aba em segundo plano o navegador segura
     os setTimeout (um por segundo, ou menos), e uma exportação de minutos
     virava horas — parecia travada. Uma mensagem para si mesmo não é segurada. */
  const canal = new MessageChannel(), filaVez = [];
  canal.port1.onmessage = () => { const r = filaVez.shift(); if (r) r(); };
  const vez = () => new Promise(r => { filaVez.push(r); canal.port2.postMessage(0); });

  /* O MP4 exato: cada quadro vira um VideoFrame com o carimbo i/fps e passa
     pelo codificador H.264 do navegador; o contêiner é escrito aqui. Não há
     relógio: um quadro que leva 300 ms para desenhar dura 1/30 s no vídeo. */
  async function paraVideo(op) {
    if (temWebCodecs()) {
      const config = await configH264(op.canvas.width, op.canvas.height, op.fps, op.bitrate);
      if (config) return paraMp4(op, config);
    }
    return paraVideoEmTempoReal(op);
  }

  // o nível do H.264 cresce com a área: 4.0 até 1080p, 5.1 até 4K, 5.2 acima
  async function configH264(w, h, fps, bitrate) {
    const blocos = Math.ceil(w / 16) * Math.ceil(h / 16);
    const niveis = blocos <= 8192 ? ["28", "32", "33"] : blocos <= 36864 ? ["33", "34"] : ["34"];
    for (const n of niveis) {
      const config = { codec: "avc1.6400" + n, width: w, height: h, framerate: fps,
                       bitrate: bitrate || 16_000_000, avc: { format: "avc" } };
      try { if ((await VideoEncoder.isConfigSupported(config)).supported) return config; } catch (e) {}
    }
    return null;
  }

  async function paraMp4(op, config) {
    const { canvas, fps, quadros, aoDesenhar, aoProgresso, cancelado } = op;
    const amostras = [];          // {dados, chave}
    let descricao = null, falha = null;
    const codificador = new VideoEncoder({
      output: (pedaco, meta) => {
        if (meta && meta.decoderConfig && meta.decoderConfig.description) {
          descricao = new Uint8Array(meta.decoderConfig.description.slice
            ? meta.decoderConfig.description.slice(0) : meta.decoderConfig.description);
        }
        const dados = new Uint8Array(pedaco.byteLength);
        pedaco.copyTo(dados);
        amostras.push({ dados, chave: pedaco.type === "key" });
      },
      error: e => { falha = e; },
    });
    codificador.configure(config);
    const us = 1e6 / fps;
    for (let i = 0; i < quadros.length; i++) {
      if (falha) throw falha;
      if (cancelado && cancelado()) break;
      // pode ser assíncrono (um <video> posto no quadro); pode devolver os pixels do
      // quadro já lidos ({dados, largura, altura, formato}), em vez de copiar o canvas
      const px = await aoDesenhar(quadros[i]);
      const tempo = { timestamp: Math.round(i * us), duration: Math.round(us) };
      const vf = px && px.dados
        ? new VideoFrame(px.dados, { ...tempo, format: px.formato || "RGBA", codedWidth: px.largura, codedHeight: px.altura })
        : new VideoFrame(canvas, tempo);
      codificador.encode(vf, { keyFrame: i % Math.round(fps * 2) === 0 });
      vf.close();
      if (aoProgresso) aoProgresso((i + 1) / quadros.length, quadros[i]);
      // não deixa a fila crescer sem limite, e devolve a vez para a interface
      // a fila andou? o evento "dequeue" avisa (sem ele, o navegador mais antigo espera pelo relógio)
      while (codificador.encodeQueueSize > 4)
        await ("ondequeue" in codificador ? new Promise(r => codificador.addEventListener("dequeue", r, {once: true})) : esperar(4));
      if (i % 4 === 3) await vez();
    }
    await codificador.flush();
    codificador.close();
    if (falha) throw falha;
    if (!descricao || !amostras.length) throw new Error("o codificador não devolveu nenhum quadro");
    const blob = mp4({ largura: config.width, altura: config.height, fps, descricao, amostras });
    return { blob, ext: "mp4", tipo: "video/mp4;codecs=" + config.codec, exato: true };
  }

  /* O contêiner MP4 mínimo para uma trilha H.264 de quadro constante:
     ftyp, mdat com as amostras em sequência, e moov com a tabela delas. */
  function mp4({ largura, altura, fps, descricao, amostras }) {
    const escala = Math.round(fps * 1000), delta = 1000;          // 30 fps → 30000 / 1000
    const duracao = amostras.length * delta;
    const u32 = v => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
    const u16 = v => [(v >>> 8) & 255, v & 255];
    const txt = s => [...s].map(c => c.charCodeAt(0));
    const junta = partes => {
      const n = partes.reduce((a, p) => a + p.length, 0), o = new Uint8Array(n);
      let k = 0; for (const p of partes) { o.set(p, k); k += p.length; }
      return o;
    };
    const caixa = (tipo, ...partes) => {
      const corpo = junta(partes.map(p => p instanceof Uint8Array ? p : new Uint8Array(p)));
      return junta([new Uint8Array([...u32(corpo.length + 8), ...txt(tipo)]), corpo]);
    };
    const cheia = (tipo, versao, flags, ...partes) => caixa(tipo, [versao, ...u32(flags).slice(1)], ...partes);
    const matriz = [...u32(0x10000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x10000), ...u32(0),
                    ...u32(0), ...u32(0), ...u32(0x40000000)];

    const ftyp = caixa("ftyp", txt("isom"), u32(512), txt("isom"), txt("iso2"), txt("avc1"), txt("mp41"));
    const inicioDados = ftyp.length + 8;
    const tamanhoDados = amostras.reduce((a, s) => a + s.dados.length, 0);
    const mdat = junta([new Uint8Array([...u32(tamanhoDados + 8), ...txt("mdat")]), ...amostras.map(s => s.dados)]);

    const mvhd = cheia("mvhd", 0, 0, u32(0), u32(0), u32(escala), u32(duracao), u32(0x10000), u16(0x100),
                       new Array(10).fill(0), matriz, new Array(24).fill(0), u32(2));
    const tkhd = cheia("tkhd", 0, 3, u32(0), u32(0), u32(1), u32(0), u32(duracao), new Array(8).fill(0),
                       u16(0), u16(0), u16(0), u16(0), matriz, u32(largura * 65536), u32(altura * 65536));
    const mdhd = cheia("mdhd", 0, 0, u32(0), u32(0), u32(escala), u32(duracao), u16(0x55c4), u16(0));
    const hdlr = cheia("hdlr", 0, 0, u32(0), txt("vide"), new Array(12).fill(0), txt("VideoHandler"), [0]);
    const vmhd = cheia("vmhd", 0, 1, u16(0), u16(0), u16(0), u16(0));
    const dinf = caixa("dinf", cheia("dref", 0, 0, u32(1), cheia("url ", 0, 1)));
    const nome32 = new Array(32).fill(0);
    const avc1 = caixa("avc1", new Array(6).fill(0), u16(1), u16(0), u16(0), new Array(12).fill(0),
                       u16(largura), u16(altura), u32(0x480000), u32(0x480000), u32(0), u16(1), nome32,
                       u16(0x18), u16(0xffff), caixa("avcC", descricao));
    const stsd = cheia("stsd", 0, 0, u32(1), avc1);
    const stts = cheia("stts", 0, 0, u32(1), u32(amostras.length), u32(delta));
    const chaves = [];
    amostras.forEach((s, i) => { if (s.chave) chaves.push(...u32(i + 1)); });
    const stss = cheia("stss", 0, 0, u32(chaves.length / 4), chaves);
    const stsc = cheia("stsc", 0, 0, u32(1), u32(1), u32(amostras.length), u32(1));
    const tamanhos = [];
    for (const s of amostras) tamanhos.push(...u32(s.dados.length));
    const stsz = cheia("stsz", 0, 0, u32(0), u32(amostras.length), tamanhos);
    const stco = cheia("stco", 0, 0, u32(1), u32(inicioDados));
    const stbl = caixa("stbl", stsd, stts, stss, stsc, stsz, stco);
    const moov = caixa("moov", mvhd, caixa("trak", tkhd, caixa("mdia", mdhd, hdlr, caixa("minf", vmhd, dinf, stbl))));
    return new Blob([ftyp, mdat, moov], { type: "video/mp4" });
  }

  /* Sem WebCodecs: MediaRecorder, em TEMPO REAL. Os carimbos vêm do relógio,
     não do contador de quadros; o passo fica travado no relógio para o vídeo
     sair na velocidade certa, e um desenho mais lento que 1/fps atrasa o
     vídeo junto. Serve para aprovar. */
  async function paraVideoEmTempoReal(op) {
    const { canvas, fps, quadros, aoDesenhar, aoProgresso, bitrate, cancelado } = op;
    const tipo = tipoDoGravador();
    if (!tipo) throw new Error("este navegador não grava vídeo");

    const stream = canvas.captureStream(0);
    const trilha = stream.getVideoTracks()[0];
    if (!trilha || typeof trilha.requestFrame !== "function") {
      throw new Error("captura quadro a quadro indisponível neste navegador");
    }

    const pedacos = [];
    const gravador = new MediaRecorder(stream, {
      mimeType: tipo,
      videoBitsPerSecond: bitrate || 16_000_000,
    });
    gravador.ondataavailable = e => { if (e.data.size) pedacos.push(e.data); };
    const terminou = new Promise(r => { gravador.onstop = r; });

    gravador.start();
    const passo = 1000 / fps;
    const t0 = performance.now();

    for (let i = 0; i < quadros.length; i++) {
      if (cancelado && cancelado()) break;
      await aoDesenhar(quadros[i]);           // pode ser assíncrono (um <video> posto no quadro)
      trilha.requestFrame();
      if (aoProgresso) aoProgresso((i + 1) / quadros.length, quadros[i]);
      await esperar(t0 + (i + 1) * passo - performance.now());
    }

    // um respiro para o último quadro entrar antes de fechar
    await esperar(passo * 2);
    gravador.stop();
    trilha.stop();
    await terminou;

    const ext = tipo.startsWith("video/mp4") ? "mp4" : "webm";
    return { blob: new Blob(pedacos, { type: tipo }), ext, tipo };
  }

  /* Sequência PNG. Sem relógio: desenha, lê, guarda, repete. O .zip é montado
     na memória: passado do limite, a aba caía sem aviso. Pelo tamanho do
     primeiro quadro, a sequência para antes, com o que fazer. */
  const LIMITE_ZIP = 900 * 1048576;
  async function paraSequencia(op) {
    const { canvas, quadros, aoDesenhar, aoProgresso, prefixo, cancelado } = op;
    const zip = Zip();
    const largura = String(Math.max(4, String(quadros[quadros.length - 1] || 0).length));

    for (let i = 0; i < quadros.length; i++) {
      if (cancelado && cancelado()) break;
      const q = quadros[i];
      await aoDesenhar(q);
      const blob = await new Promise(r => canvas.toBlob(r, "image/png"));
      const bytes = new Uint8Array(await blob.arrayBuffer());
      if (i === 0 && bytes.length * quadros.length > LIMITE_ZIP) {
        const mb = Math.round(bytes.length * quadros.length / 1048576);
        throw new Error(`a sequência teria uns ${mb} MB, mais do que o navegador aguenta: diminua a duração ou a escala, ou exporte em MP4`);
      }
      zip.adicionar(`${prefixo}_${String(q).padStart(+largura, "0")}.png`, bytes);
      if (aoProgresso) aoProgresso((i + 1) / quadros.length, q);
      if (i % 4 === 3) await vez();     // devolve a vez para a interface
    }
    return { blob: zip.fechar(), ext: "zip", quantidade: zip.quantidade };
  }

  /* O endereço do arquivo fica de pé por 5 minutos. Com o "perguntar onde
     salvar" do navegador ligado, o download só começa quando a pessoa escolhe
     a pasta; antes, o endereço caía em segundos e o download falhava. */
  function baixar(blob, nome) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = nome; a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5 * 60_000);
  }

  raiz.TeraSaida = { FORMATOS, formato, nome, slug, tipoDeVideo, paraVideo, paraSequencia, baixar, Zip, crc32 };
})(window);
