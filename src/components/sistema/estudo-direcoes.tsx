"use client";

/* Três direções visuais para a mesma folha (05 · a fusão), para escolher o
   caminho do livro. Cada uma põe o sistema da marca em ação:
     A · a matriz      a folha é a grade 1:1 (32 × 18 módulos de 60 px), a diagonal de 45° é a exceção,
                       a Tera-VF nos títulos e a luz da sala dentro da letra
     B · a luz na forma a sala no escuro; a luz aparece só por dentro da logo oficial
     C · as chapas     a folha em faixas deslocadas, como o movimento Chapas
   Os textos são os aprovados (o fluxograma e a matriz da Entrega 2). */

import { BRANCO, Cabeca, FH, FW, Folha, MX, PRETO, UNIVERS, rotuloEstilo } from "./folhas";

const U = 60;                                       // o módulo
const TERA = "'Tera VF', var(--font-univers), sans-serif";
const SALA = "/brand/capa-sala.jpg";
const ENTRADA = "/sistema/folhas/sala-orbita.jpg";
const LOGO_V = "/brand/oficial/tera-bradesco_logo_vertical_branco.svg";
const LOGO_H = "/brand/oficial/tera-bradesco_logo_horizontal_branco.svg";

function FonteTera() {
  return <style>{`@font-face{font-family:'Tera VF';src:url('/manual/lab/assets/fonts/Tera-VF.ttf') format('truetype');font-weight:100 900;font-display:block}`}</style>;
}

const grade = (a = 0.07): React.CSSProperties => ({
  backgroundImage: `linear-gradient(rgba(247,247,245,${a}) 1px, transparent 1px), linear-gradient(90deg, rgba(247,247,245,${a}) 1px, transparent 1px)`,
  backgroundSize: `${U}px ${U}px`,
});

/* A · a matriz */
export function DirecaoMatriz() {
  return (
    <Folha n="5">
      <FonteTera />
      <div className="absolute inset-0" style={grade(0.075)} />
      <div className="absolute flex items-center" style={{ left: 2 * U, top: 1 * U + 22, gap: 22 }}>
        <span style={{ fontSize: 16, opacity: 0.45 }}>05</span>
        <span style={{ width: 52, height: 1, background: BRANCO, opacity: 0.3 }} />
        <span style={{ ...rotuloEstilo(14), opacity: 0.55 }}>A fusão</span>
      </div>
      {/* o título na Tera-VF, nas linhas da grade; a segunda linha é preenchida pela luz da sala */}
      <p className="absolute" style={{ left: 2 * U, top: 3 * U, fontFamily: TERA, fontSize: 2 * U + 4, lineHeight: `${2 * U}px`, fontWeight: 400, textTransform: "uppercase", letterSpacing: "0.01em" }}>
        Matéria é a moldura.
      </p>
      <p className="absolute" style={{ left: 2 * U, top: 5 * U + 10, fontFamily: TERA, fontSize: 2 * U + 4, lineHeight: `${2 * U}px`, fontWeight: 400, textTransform: "uppercase", letterSpacing: "0.01em",
        backgroundImage: `url(${SALA})`, backgroundSize: "1300px auto", backgroundPosition: "center 42%", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
        Luz é o que a preenche.
      </p>
      {/* a matéria: a coluna da regra, encaixada em módulos */}
      <div className="absolute grid" style={{ left: 2 * U, top: 10 * U, width: 13 * U, gridTemplateColumns: "1fr 1fr", columnGap: U }}>
        {[["Matéria", "O módulo de 1 × 1 m das chapas gradeadas, a emenda dos gabinetes, o formato da tela de LED, a terra que ficou nos pilares: tudo o que é sólido, imutável, geométrico."],
          ["Luz", "A matéria escoa, entra por uma fresta e preenche as letras por dentro. A onda, o orgânico, as artes de cada espetáculo: tudo o que muda a cada obra."]].map(([t, d]) => (
          <div key={t} style={{ borderTop: `2px solid ${BRANCO}`, paddingTop: 16 }}>
            <p style={{ ...rotuloEstilo(13), opacity: 0.8 }}>{t}</p>
            <p style={{ marginTop: 14, fontSize: 19, lineHeight: 1.5, opacity: 0.68, fontWeight: 300 }}>{d}</p>
          </div>
        ))}
      </div>
      {/* a luz: a sala dentro de um campo de 14 × 7 módulos, a grade por cima e a diagonal */}
      <div className="absolute overflow-hidden" style={{ left: 17 * U, top: 10 * U, width: 13 * U, height: 6 * U }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={SALA} alt="A sala" className="h-full w-full object-cover" />
        <div className="absolute inset-0" style={grade(0.22)} />
        <svg className="absolute inset-0" width={13 * U} height={6 * U}><line x1={0} y1={6 * U} x2={6 * U} y2={0} stroke={BRANCO} strokeWidth={2} /></svg>
        <span className="absolute" style={{ left: 3 * U, top: 2 * U, width: U, height: U, background: BRANCO }} />
      </div>
      <p className="absolute" style={{ left: 17 * U, top: 16 * U + 14, ...rotuloEstilo(12), opacity: 0.5 }}>O quadrado dá a regra. A diagonal dá a exceção.</p>
      <p className="absolute" style={{ left: 2 * U, top: 15 * U + 18, width: 13 * U, fontSize: 24, lineHeight: 1.4, fontWeight: 300, opacity: 0.85 }}>
        A sala é uma matriz de quadrados vista de um ponto só. A marca é essa matriz vista de frente.
      </p>
    </Folha>
  );
}

/* B · a luz na forma */
export function DirecaoLuz() {
  const mascara: React.CSSProperties = {
    WebkitMaskImage: `url(${LOGO_V})`, maskImage: `url(${LOGO_V})`, WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat",
    WebkitMaskSize: "980px auto", maskSize: "980px auto", WebkitMaskPosition: "820px 230px", maskPosition: "820px 230px",
  };
  return (
    <Folha n="5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={SALA} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ filter: "brightness(.16) grayscale(.6)" }} />
      <div className="absolute inset-0" style={mascara}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={SALA} alt="A sala, por dentro da logo" className="h-full w-full object-cover" style={{ filter: "brightness(1.15) saturate(1.1)" }} />
      </div>
      <Cabeca num="05" kicker="A fusão" />
      <div className="absolute" style={{ left: MX, top: 300, width: 640 }}>
        <p style={{ fontSize: 76, fontWeight: 300, lineHeight: 1.04, letterSpacing: "-0.02em" }}>Matéria é a moldura.</p>
        <p style={{ marginTop: 6, fontSize: 76, fontWeight: 300, lineHeight: 1.04, letterSpacing: "-0.02em", opacity: 0.55 }}>Luz é o que a preenche.</p>
        <p style={{ marginTop: 56, fontSize: 24, lineHeight: 1.45, fontWeight: 300, opacity: 0.8 }}>
          A sala é uma matriz de quadrados vista de um ponto só. A marca é essa matriz vista de frente.
        </p>
        <p style={{ marginTop: 28, ...rotuloEstilo(12), opacity: 0.5, lineHeight: 1.8 }}>Terra é memória. Luz é o presente.</p>
      </div>
    </Folha>
  );
}

/* C · as chapas */
export function DirecaoChapas() {
  const faixas = 9, alto = FH / faixas;
  const desloca = [0, -2, 1, -1, 3, 0, -3, 2, -1];
  return (
    <Folha>
      {Array.from({ length: faixas }, (_, i) => (
        <div key={i} className="absolute overflow-hidden" style={{ left: 0, width: FW, top: i * alto, height: alto - 6 }}>
          <div className="absolute" style={{ left: desloca[i] * U, top: -i * alto, width: FW, height: FH,
            backgroundImage: `url(${i % 2 ? ENTRADA : SALA})`, backgroundSize: "cover", backgroundPosition: "center", filter: i % 2 ? "grayscale(1) brightness(.75)" : "brightness(.8)" }} />
        </div>
      ))}
      <div className="absolute" style={{ left: 0, width: FW, top: 3 * alto, height: 3 * alto - 6, background: PRETO }} />
      <div className="absolute flex items-center" style={{ left: MX, top: 3 * alto + 26, gap: 22 }}>
        <span style={{ fontSize: 16, opacity: 0.45 }}>05</span>
        <span style={{ width: 52, height: 1, background: BRANCO, opacity: 0.3 }} />
        <span style={{ ...rotuloEstilo(14), opacity: 0.55 }}>A fusão</span>
      </div>
      <FonteTera />
      <p className="absolute" style={{ left: MX, top: 3 * alto + 76, fontFamily: TERA, fontSize: 92, lineHeight: "104px", textTransform: "uppercase" }}>Matéria é a moldura.</p>
      <p className="absolute" style={{ left: MX + 2 * U, top: 3 * alto + 180, fontFamily: TERA, fontSize: 92, lineHeight: "104px", textTransform: "uppercase" }}>Luz é o que a preenche.</p>
      <p className="absolute" style={{ right: MX, top: 3 * alto + 300, width: 640, fontSize: 22, lineHeight: 1.4, fontWeight: 300, opacity: 0.82, textAlign: "right" }}>
        A sala é uma matriz de quadrados vista de um ponto só. A marca é essa matriz vista de frente.
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={LOGO_H} alt="Téra Bradesco" className="absolute" style={{ right: MX, bottom: 40, width: 360 }} />
    </Folha>
  );
}

export function EstudoDirecoes() {
  return (
    <main className="flex flex-col gap-10 bg-[#1a1a19] p-10" style={{ fontFamily: UNIVERS }}>
      {[["A · A matriz", <DirecaoMatriz key="a" />], ["B · A luz na forma", <DirecaoLuz key="b" />], ["C · As chapas", <DirecaoChapas key="c" />]].map(([t, el]) => (
        <section key={t as string} data-direcao={t as string}>
          <p className="mb-3 text-[15px] text-white/70">{t}</p>
          <div className="mx-auto max-w-[1440px]">{el}</div>
        </section>
      ))}
    </main>
  );
}
