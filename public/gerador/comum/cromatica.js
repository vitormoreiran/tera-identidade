/* A cromática do evento fora da Cromática (11/12/2026).
   A mesma conta de tera_cromatica_v7.html: a cor de filme fino tirada do espectro (CIE 1931),
   a data decide onde no espectro o evento vive, a duração quanto ele varre, os blocos viram
   tons e pontos programados (a hélice). Aqui só o que o gerador de cenas precisa para levar
   o evento para dentro da sala: o espectro em tabela e a paleta com os pontos.
   A Cromática não usa este arquivo (ela tem a cópia dela); se a conta mudar lá, muda aqui. */
(() => {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const gam = u => u <= 0.0031308 ? 12.92 * u : 1.055 * Math.pow(u, 1 / 2.4) - 0.055;
  const lin = u => u <= 0.04045 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4);

  function gLobe(x, mu, s1, s2) { const s = x < mu ? s1 : s2, t = (x - mu) / s; return Math.exp(-0.5 * t * t); }
  const xBar = l => 1.056 * gLobe(l, 599.8, 37.9, 31.0) + 0.362 * gLobe(l, 442.0, 16.0, 26.7) - 0.065 * gLobe(l, 501.1, 20.4, 26.2);
  const yBar = l => 0.821 * gLobe(l, 568.8, 46.9, 40.5) + 0.286 * gLobe(l, 530.9, 16.3, 31.1);
  const zBar = l => 1.217 * gLobe(l, 437.0, 11.8, 36.0) + 0.681 * gLobe(l, 459.0, 26.0, 13.8);
  let YSUM = 0; for (let l = 380; l <= 730; l += 5) YSUM += yBar(l);
  const xyzToLin = (X, Y, Z) => [3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z,
    -0.9692660 * X + 1.8760108 * Y + 0.0415560 * Z, 0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z];
  function interferenceLin(opd) {
    let X = 0, Y = 0, Z = 0;
    for (let l = 380; l <= 730; l += 5) { const I = 0.5 + 0.5 * Math.cos(2 * Math.PI * (opd / l)); X += I * xBar(l); Y += I * yBar(l); Z += I * zBar(l); }
    let c = xyzToLin(X / YSUM, Y / YSUM, Z / YSUM); const m = Math.min(c[0], c[1], c[2]); if (m < 0) c = c.map(v => v - m); return c;
  }
  const SPEC_N = 512, OPD_LO = 260, OPD_HI = 2600, SPEC = [];
  { let mx = 0; for (let i = 0; i < SPEC_N; i++) { const c = interferenceLin(OPD_LO + (OPD_HI - OPD_LO) * (i / (SPEC_N - 1))); SPEC.push(c); mx = Math.max(mx, ...c); }
    for (const c of SPEC) { c[0] /= mx; c[1] /= mx; c[2] /= mx; } }
  const specAt0 = opd => SPEC[clamp(Math.round((opd - OPD_LO) / (OPD_HI - OPD_LO) * (SPEC_N - 1)), 0, SPEC_N - 1)];

  /* OS ACONTECIMENTOS (12/12): a física decide o MATIZ, a marca decide a claridade e o croma. Cada espessura
     do filme dá a cor de interferência dela; dessa cor fica só o matiz, e ela é refeita no giro dos
     Acontecimentos da paleta (OKLCH L 0,74 · C 0,13, a mesma vivacidade do Aço Corten, a faixa da p. 17).
     Assim o evento continua tendo a sua cor pela data e pela duração, mas toda cor que aparece é um Acontecimento. */
  const AC_L = 0.74, AC_C = 0.13;
  function oklchToLinear(L, C, H) {
    const h = H * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h);
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b, m_ = L - 0.1055613458 * a - 0.0638541728 * b, s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  }
  function matiz(c) {
    const r = Math.max(c[0], 0), g = Math.max(c[1], 0), b = Math.max(c[2], 0);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    return ((Math.atan2(B, A) * 180 / Math.PI) % 360 + 360) % 360;
  }
  const acontecimento = H => { let C = AC_C, c; for (let k = 0; k < 12; k++) { c = oklchToLinear(AC_L, C, H); if (Math.min(...c) >= -1e-4 && Math.max(...c) <= 1 + 1e-4) break; C *= 0.92; } return c.map(v => clamp(v, 0, 1)); };
  /* (12/12) A CURVA DO ESPECTRO, SUAVE. O matiz do filme fino gira depressa e, onde a cor de interferência é quase
     branca, ele é instável: tirado ponto a ponto, saltava. Aqui o matiz é a média do entorno, pesada pelo croma (as
     cores fortes mandam), e desenrolado para nunca saltar de 359 para 0. O croma da física também fica: onde o filme
     é pálido, o Acontecimento é mais pálido, como na Cromática. */
  const oklab = c => { const r = Math.max(c[0], 0), g = Math.max(c[1], 0), b = Math.max(c[2], 0);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s]; };
  const LAB = SPEC.map(oklab), SIG = 7;   // ~32 de espessura de cada lado
  const HU = new Float64Array(SPEC_N), CR = new Float64Array(SPEC_N), VC = new Float64Array(SPEC_N);
  for (let i = 0; i < SPEC_N; i++) { let a = 0, b = 0, w = 0, cc = 0;
    for (let j = Math.max(0, i - 3 * SIG); j <= Math.min(SPEC_N - 1, i + 3 * SIG); j++) { const g = Math.exp(-0.5 * ((j - i) / SIG) ** 2), C = Math.hypot(LAB[j][1], LAB[j][2]);
      a += g * LAB[j][1]; b += g * LAB[j][2]; cc += g * C; w += g; }
    HU[i] = Math.atan2(b, a) * 180 / Math.PI; CR[i] = cc / w; VC[i] = Math.hypot(a, b) / w; }
  for (let i = 1; i < SPEC_N; i++) { let d = HU[i] - HU[i - 1]; d -= 360 * Math.round(d / 360); HU[i] = HU[i - 1] + d; }
  // segunda passada só no matiz: onde a cor média é quase cinza o matiz gira solto; ali ele segue as cores fortes vizinhas
  { const H2 = new Float64Array(SPEC_N), S2 = 16;
    for (let i = 0; i < SPEC_N; i++) { let s = 0, w = 0;
      for (let j = Math.max(0, i - 3 * S2); j <= Math.min(SPEC_N - 1, i + 3 * S2); j++) { const g = Math.exp(-0.5 * ((j - i) / S2) ** 2) * VC[j] ** 3; s += g * HU[j]; w += g; }
      H2[i] = s / w; }
    HU.set(H2); }
  const CRMAX = Math.max(...CR);
  const em = opd => { const x = clamp((opd - OPD_LO) / (OPD_HI - OPD_LO) * (SPEC_N - 1), 0, SPEC_N - 1), i = Math.floor(x), k = x - i, j = Math.min(i + 1, SPEC_N - 1);
    return [HU[i] + (HU[j] - HU[i]) * k, (CR[i] + (CR[j] - CR[i]) * k) / CRMAX]; };
  /* o tom numa espessura, e a LUZ DA HORA: como na Cromática (hora = luz da sala), o sol vai de -1 (madrugada) a 1
     (13h). Ele clareia e aviva o Acontecimento de dia e o assenta de noite, sem mudar o matiz */
  const tomAt = (opd, sol = 0) => { const [h, k] = em(opd);
    const L = AC_L + 0.05 * sol, C0 = AC_C * (0.42 + 0.58 * k) * (0.88 + 0.12 * sol);
    let C = C0, c; for (let n = 0; n < 12; n++) { c = oklchToLinear(L, C, h); if (Math.min(...c) >= -1e-4 && Math.max(...c) <= 1 + 1e-4) break; C *= 0.92; }
    return c.map(v => clamp(v, 0, 1)); };
  const AC = SPEC.map((_, i) => tomAt(OPD_LO + (OPD_HI - OPD_LO) * i / (SPEC_N - 1)));
  const specAt = opd => AC[clamp(Math.round((opd - OPD_LO) / (OPD_HI - OPD_LO) * (SPEC_N - 1)), 0, SPEC_N - 1)];
  const hex = c => "#" + c.map(v => Math.round(clamp(gam(clamp(v, 0, 1)), 0, 1) * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
  // a tabela para a GPU: RGBA 8 bits, já em sRGB (o shader converte de volta)
  const tabela = new Uint8Array(SPEC_N * 4);
  AC.forEach((c, i) => { for (let k = 0; k < 3; k++) tabela[i * 4 + k] = Math.round(clamp(gam(clamp(c[k], 0, 1)), 0, 1) * 255); tabela[i * 4 + 3] = 255; });

  const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
  const dayOfYear = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 86400000);
  const HELIX_R = 0.52;

  // o evento de exemplo da Cromática, quando nenhum foi guardado
  const PADRAO = { nome: "Evento sem nome", year: 2027, month: 7, day: 26, hour: 20, minute: 0, duration: 90, blocks: 4 };
  const CHAVE = "tera:cromatica:evento";
  function evento() { try { const e = JSON.parse(localStorage.getItem(CHAVE) || "null"); if (e && e.year) return { ...PADRAO, ...e }; } catch { /* sem evento guardado */ } return { ...PADRAO }; }

  /* a paleta e os pontos. Os pontos são a hélice da Cromática vista de frente: o ângulo de entrada
     vem da data, o passo do quanto de espectro a duração varre, cada bloco é uma estação */
  function paleta(d) {
    const total = isLeap(d.year) ? 366 : 365, doy = dayOfYear(d.year, d.month, d.day), f = doy / total;
    const sol = Math.cos(2 * Math.PI * (((d.hour ?? 20) * 60 + (d.minute ?? 0)) - 13 * 60) / 1440);   // hora = luz da sala
    const n = clamp(d.blocks | 0, 1, 8), z = (clamp(d.duration, 30, 240) - 30) / 210;
    const range = 260 + 700 * z, opd0 = OPD_LO + range / 2 + (OPD_HI - OPD_LO - range) * f;
    const theta0 = 2 * Math.PI * f, dTheta = (range / (OPD_HI - OPD_LO)) * 2 * Math.PI * 2.2;
    const tons = [];
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1), opd = opd0 + (t - 0.5) * range, th = theta0 + (i - (n - 1) / 2) * dTheta;
      const x = HELIX_R * Math.cos(th), y = n === 1 ? 0 : (t - 0.5) * 1.85;
      // no quadro: x da hélice para a largura, a altura dos atos de baixo para cima
      tons.push({ opd, hex: hex(tomAt(opd, sol)), u: 0.5 + x * 0.72, v: 0.5 - y * 0.36, frente: 0.5 + 0.5 * Math.sin(th) });
    }
    return { f, z, n, sol, opd0, range, tons, OPD_LO, OPD_HI };
  }
  const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const legenda = d => `${d.day} ${MES[d.month - 1]} ${d.year} · ${d.hour}h${d.minute ? String(d.minute).padStart(2, "0") : ""} · ${d.duration} min · ${d.blocks} ${d.blocks === 1 ? "bloco" : "blocos"}`;

  /* (12/12) O GRADIENTE DO EVENTO é a rampa da Cromática: o próprio espectro entre a primeira e a última espessura do
     evento, nos Acontecimentos. Um dia depois a janela anda um pouco no espectro, então a cor muda devagar ao longo
     das semanas; a hora muda a luz. Devolve RGBA 8 bits, em sRGB. */
  function gradiente(pal, N = 256) {
    const a = pal.opd0 - pal.range / 2, out = new Uint8Array(N * 4);
    for (let i = 0; i < N; i++) { const c = tomAt(a + pal.range * i / (N - 1), pal.sol || 0); for (let k = 0; k < 3; k++) out[i * 4 + k] = Math.round(clamp(gam(c[k]), 0, 1) * 255); out[i * 4 + 3] = 255; }
    return out;
  }

  window.TeraCromatica = { evento, paleta, legenda, tabela, gradiente, SPEC_N, OPD_LO, OPD_HI, CHAVE, PADRAO, specAt0 };
})();
