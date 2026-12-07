"use client";

/* O brand book em PDF: 32 folhas de 1920 × 1080, uma por página do livro (a 1 é
   a capa, a 2 o sumário, a 31 os arquivos e créditos) e a contracapa. O contrato
   pede de 24 a 32 páginas.

   As regras da diagramação, sem exceção:
   · uma ideia por página, no máximo três figuras, na mesma grade (margem de 128);
   · todo texto é texto (nunca dentro de imagem), com 16 px ou mais; as únicas
     letras dentro das figuras são as cotas dos desenhos;
   · as figuras são os arquivos de verdade (a logo, as peças, os grafismos, as
     composições); a paleta, as letras e os usos são desenhados aqui; só os
     desenhos cotados e os mockups vêm do livro, recortados sem a legenda
     (public/sistema/pdf);
   · arquivo e pacote ficam só na p. 31;
   · nada do processo: o livro diz a regra, não como se chegou nela.
   Abre em /livro-pdf; o PDF sai da impressão dessa página. */

import { Folha, Cabeca, MX, BRANCO, PRETO, rotuloEstilo } from "./folhas";
import { ERROS } from "./telas-logo";
import { GERADOR, POSTS, REGRAS_TEXTURA, TEXTURAS, postSrc } from "./telas-aplicacao";
import { GRID_FIXO } from "./telas-grid";
import { SECOES, paginasDe } from "@/lib/sistema/itens";
import { POSSIBILIDADE_PALETTE } from "@/components/deck/blocos";
import PECAS from "@/lib/sistema/pecas-oficiais.json";
import { ACONTECIMENTOS_FAIXA, CREDITOS, MATERIA, NOTA_CMYK, PACOTE } from "@/lib/sistema/livro-dados";
import { ACERVO_QUADRO, CENA_BASE, PRANCHAS, REGRAS_CENA, REGRAS_MOVIMENTO } from "@/lib/sistema/acervo";

const G18 = "/sistema/pdf/grid/";   // as figuras do grid (scripts/grid-novo)
/* o que fica fixo no grid */
/* GRID_FIXO vem de ./telas-grid: as mesmas regras no livro e no site */
const PDF = "/sistema/pdf/", LOGO = "/brand/oficial/tera-bradesco_logo_", PEC = "/sistema/oficial/pecas/";
const COMP = "/sistema/oficial/composicoes/tera-bradesco_composicao_", GRAF = "/sistema/oficial/grafismos/tera-bradesco_grafismo_";
const KIT = "/fonts/tera-fontes.css";
const VOZ = '"Gantari", "Wix Madefor Text", system-ui, sans-serif', INFO = '"Wix Madefor Text", system-ui, sans-serif', TERA = '"Tera VF"';
const LARG = 1920 - 2 * MX, TOPO = 300, ALT = 650;          // a área útil: 1664 × 650, de 300 a 950
const FIO = "1px solid rgba(127,127,127,.32)";
/* os acontecimentos: uma faixa que só os ilustra (não são cores de aplicação) */
const ACONTECE_H = `linear-gradient(90deg, ${ACONTECIMENTOS_FAIXA.join(", ")})`;
type Peca = { a: string; c: string; g: string; t: string; s: string; W: number; H: number };
const PS = PECAS as Peca[];
const peca = (prefixo: string) => PS.find(p => p.a.startsWith(prefixo))!;

/* ------------------------------------------------------------ a folha */
const secaoDe = (n: string) => SECOES.find(s => s.paginas.some(p => p.n === n));
/* o título é o da página no índice do livro (itens.ts): o site e o PDF dizem o mesmo */
const tituloDe = (n: string) => { const t = secaoDe(n)?.paginas.find(p => p.n === n)?.titulo.replace(/^O conceito · /, "") ?? ""; return t.charAt(0).toUpperCase() + t.slice(1); };
function Pagina({ n, titulo = tituloDe(n), claro = false, children }: { n: string; titulo?: string; claro?: boolean; children: React.ReactNode }) {
  const tinta = claro ? PRETO : BRANCO;
  return (
    <Folha n={n} fundo={claro ? BRANCO : PRETO} tinta={tinta}>
      <Cabeca num={n.padStart(2, "0")} kicker={secaoDe(n)?.nome ?? ""} tinta={tinta} />
      <h2 className="absolute" style={{ left: MX, top: 156, fontSize: 56, fontWeight: 300, lineHeight: 1.05, letterSpacing: "-0.02em" }}>{titulo}</h2>
      <div className="absolute" style={{ left: MX, top: TOPO, width: LARG, height: ALT }}>{children}</div>
    </Folha>
  );
}

/* ------------------------------------------------------ os elementos */
const Rot = ({ children, estilo }: { children: React.ReactNode; estilo?: React.CSSProperties }) => (
  <p style={{ ...rotuloEstilo(13), opacity: 0.55, ...estilo }}>{children}</p>
);
const Frase = ({ children, tam = 44, estilo }: { children: React.ReactNode; tam?: number; estilo?: React.CSSProperties }) => (
  <p className={tam >= 28 ? "tera-voz" : undefined} style={{ fontSize: tam, fontWeight: 300, lineHeight: 1.12, letterSpacing: "-0.018em", textWrap: "balance", ...estilo }}>{children}</p>
);
const Texto = ({ children, estilo }: { children: React.ReactNode; estilo?: React.CSSProperties }) => (
  <p style={{ fontSize: 18, fontWeight: 300, lineHeight: 1.5, opacity: 0.75, textWrap: "pretty", ...estilo }}>{children}</p>
);
/* a legenda de uma figura: o nome e a regra */
const Leg = ({ t, children, estilo }: { t: string; children?: React.ReactNode; estilo?: React.CSSProperties }) => (
  <div style={{ marginTop: 18, ...estilo }}>
    <p style={{ fontSize: 19, fontWeight: 400 }}>{t}</p>
    {children && <Texto estilo={{ marginTop: 6 }}>{children}</Texto>}
  </div>
);
const Sub = ({ children }: { children: React.ReactNode }) => <span style={{ borderBottom: "2px solid currentColor", paddingBottom: 2 }}>{children}</span>;
/* uma imagem inteira numa caixa de altura fixa, alinhada embaixo */
function Img({ src, h, estilo, alt = "" }: { src: string; h: number; estilo?: React.CSSProperties; alt?: string }) {
  return (
    <div className="flex items-end" style={{ height: h, ...estilo }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} style={{ display: "block", maxWidth: "100%", maxHeight: "100%" }} />
    </div>
  );
}
/* uma tabela de regras: o quê, a medida (opcional) e a regra */
function Regras({ linhas, colunas = "200px 220px 1fr", tam = 18, meioRotulo = true }: { linhas: string[][]; colunas?: string; tam?: number; meioRotulo?: boolean }) {
  return (
    <div style={{ borderBottom: FIO }}>
      {linhas.map(l => (
        <div key={l[0]} className="grid items-baseline" style={{ gridTemplateColumns: colunas, columnGap: 28, borderTop: FIO, padding: "12px 0" }}>
          <span style={{ fontSize: tam }}>{l[0]}</span>
          {l.length > 2 && <span style={meioRotulo ? { ...rotuloEstilo(13), opacity: 0.6 } : { fontSize: tam }}>{l[1]}</span>}
          <span style={{ fontSize: tam, fontWeight: 300, opacity: 0.75, lineHeight: 1.4 }}>{l[l.length - 1]}</span>
        </div>
      ))}
    </div>
  );
}
const Logo = ({ v = "vertical", cor = "preto", w }: { v?: "vertical" | "horizontal"; cor?: "preto" | "branco"; w: number | string }) =>
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`${LOGO}${v}_${cor}.svg`} alt="Téra Bradesco" style={{ width: w, display: "block" }} />;

/* ---------------------------------------------------------- as folhas */
/* p. 2 · o sumário, com cada seção levando à página dela */
function Sumario() {
  return (
    <Folha n="2">
      <Cabeca num="02" kicker="Sumário" />
      <p className="tera-voz absolute" style={{ left: MX, top: 190, fontSize: 96, fontWeight: 300, lineHeight: 1, letterSpacing: "-0.025em" }}>Da matéria à luz.</p>
      <div className="absolute grid" style={{ left: MX, right: MX, top: 470, gridTemplateColumns: "repeat(4, 1fr)", columnGap: 48, rowGap: 110 }}>
        {SECOES.map((s, i) => (
          <a key={s.id} href={`#p${s.paginas[0].n === "1" ? "3" : s.paginas[0].n}`} style={{ borderTop: "1px solid rgba(247,247,245,.18)", paddingTop: 22, color: "inherit", textDecoration: "none" }}>
            <div className="flex items-baseline justify-between">
              <span style={{ fontSize: 15, opacity: 0.45 }}>{String(i + 1).padStart(2, "0")}</span>
              <span style={{ ...rotuloEstilo(13), opacity: 0.45 }}>{paginasDe(s).replace("p. ", "")}</span>
            </div>
            <p className="tera-voz" style={{ marginTop: 18, fontSize: 46, fontWeight: 300, lineHeight: 1.05, letterSpacing: "-0.015em" }}>{s.nome}</p>
          </a>
        ))}
      </div>
    </Folha>
  );
}
/* p. 4 · o manifesto */
function Manifesto() {
  return (
    <Folha n="4" fundo={BRANCO} tinta={PRETO}>
      <Cabeca num="04" kicker="Manifesto" tinta={PRETO} />
      <p className="tera-voz absolute" style={{ left: MX, top: 220, width: 1240, fontSize: 112, fontWeight: 300, lineHeight: 1.04, letterSpacing: "-0.025em" }}>
        Uma identidade para espetáculos que ainda não existem.
      </p>
      <div className="absolute grid" style={{ left: MX, width: 1240, top: 660, gridTemplateColumns: "1fr 1fr", columnGap: 72, fontSize: 25, lineHeight: 1.55, opacity: 0.75 }}>
        <p>Téra nasce para receber artistas, linguagens e obras de diferentes naturezas. Por isso, sua identidade não define uma estética fechada: estabelece um sistema reconhecível, capaz de se transformar a cada espetáculo.</p>
        <p>Esse sistema junta as duas palavras do conceito. A matéria vem da arquitetura: as grades da sala, os painéis de LED, a terra que ficou nos pilares. Ela dá a forma. A luz vem da obra que muda a cada espetáculo, e dá a cor.</p>
      </div>
    </Folha>
  );
}

const MOVIMENTOS: [string, string, string, string[]?][] = [
  ["logo-pelo-espaco", "Logo pelo espaço · 12,8 s", "A logo entra pela parede, para no centro, reta e inteira, e sai pela outra parede. A curva é só a perspectiva do espaço: a logo não se deforma.", ["Entrada", "Fixo", "Saída"]],
  ["aparecimento", "Aparecimento · 3,6 s", "Para abrir e fechar vídeos. As letras se abrem no próprio lugar, na ordem da leitura."],
  ["acento-abre", "Acento · Abre · 10,6 s", "Para passar de um conteúdo a outro. O acento cresce, sem mudar de forma, até virar a página seguinte."],
];


const PAGINAS: Record<string, () => React.ReactNode> = {
  /* 1 · a capa: a logo oficial, vertical, branca, sobre o preto (sem a logo de grãos) */
  "1": () => (
    <Folha>
      <div className="absolute" style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}><Logo cor="branco" w={640} /></div>
      <p className="absolute text-center" style={{ left: 0, right: 0, top: 112, ...rotuloEstilo(15), opacity: 0.6 }}>Brand book</p>
      <p className="absolute text-center" style={{ left: 0, right: 0, bottom: 112, ...rotuloEstilo(13), opacity: 0.55 }}>Identidade visual · 2026</p>
    </Folha>
  ),
  "2": () => <Sumario />,
  /* 3 · o conceito, numa página: as cinco afirmações do livro */
  "3": () => (
    <Pagina n="3">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1fr", columnGap: 96, gridTemplateRows: "1fr 1fr auto", rowGap: 28 }}>
        {([[<>Terra, prodígio, escala.<br />O nome já diz o que o lugar é.</>, "O nome · terra, teras, tera"],
          [<>A terra saiu.<br />No lugar dela, <Sub>entrou luz</Sub>.</>, "A obra · o subsolo escavado, as quatro faces de LED"],
          [<>Espetáculo é o ato de olhar.<br />Multidimensional é poder <Sub>mudar de estado</Sub>.</>, "A categoria · espetáculo, multidimensional"],
          [<>Da matéria à luz.<br /><span style={{ opacity: 0.45 }}>Da luz à matéria.</span></>, "O conceito"]] as [React.ReactNode, string][]).map(([f, base], k) => (
          <div key={k} style={{ borderTop: "1px solid rgba(247,247,245,.18)", paddingTop: 22 }}>
            <Rot>{base}</Rot>
            <Frase tam={38} estilo={{ marginTop: 16 }}>{f}</Frase>
          </div>
        ))}
        <div className="grid items-end" style={{ gridColumn: "1 / 3", gridTemplateColumns: "1fr 1fr", columnGap: 96, borderTop: "1px solid rgba(247,247,245,.5)", paddingTop: 26 }}>
          <Frase tam={52}>Matéria é a moldura.<br />Luz é o que a preenche.</Frase>
          <Texto estilo={{ fontSize: 22 }}>A fusão. A sala é uma matriz de quadrados vista de um ponto só; a marca é essa matriz vista de frente.</Texto>
        </div>
      </div>
    </Pagina>
  ),
  "4": () => <Manifesto />,

  /* 5 · as duas versões, grandes */
  "5": () => (
    <Pagina n="5">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1.45fr", columnGap: 32 }}>
        {[["vertical", BRANCO, "preto", "56%", "A vertical", "Quando a logo é a peça: aberturas, fechos, a fachada e a Tela 1 em repouso. O BRADESCO embaixo, na largura do Téra."],
          ["horizontal", "#151514", "branco", "70%", "A horizontal", "Nas peças com informação, apoiada na margem esquerda, e onde a altura é pouca: faixas, rodapés, papelaria, assinatura de e-mail."]].map(([v, f, c, w, t, s]) => (
          <div key={v} className="flex flex-col">
            <div className="flex items-center justify-center" style={{ height: 520, background: f }}><Logo v={v as "vertical"} cor={c as "preto"} w={w} /></div>
            <Leg t={t}>{s}</Leg>
          </div>
        ))}
      </div>
    </Pagina>
  ),
  /* 6 · os três desenhos que explicam a logo */
  "6": () => (
    <Pagina n="6" claro>
      <div className="grid h-full content-center" style={{ gridTemplateColumns: "1fr 1fr 1.3fr", columnGap: 40 }}>
        {[["013f", "O módulo", "O traço do Téra é um sexto da altura dele: u. Tudo na logo, e nas peças, se mede nele."],
          ["014f", "As medidas", "Letras de 4,3u (o T, 4,75u), a 0,65u uma da outra. O acento a 0,65u do Téra; o BRADESCO a 1,5u."],
          ["017f", "O acento", "O contorno do ícone da Casa Bradesco, vértice por vértice, reduzido a 30%, com 1,5u de altura."]].map(([n, t, s]) => (
          <div key={n} className="flex flex-col"><Img src={`${PDF}${n}.jpg`} h={300} /><Leg t={t}>{s}</Leg></div>
        ))}
      </div>
    </Pagina>
  ),
  /* 7 · preta ou branca */
  "7": () => (
    <Pagina n="7">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1fr", columnGap: 32, gridTemplateRows: "468px 1fr" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${PDF}018.jpg`} alt="As versões" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${PDF}019.jpg`} alt="Sobre a imagem" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <Leg t="Preta sobre claro, branca sobre escuro">A logo é sempre de uma cor só.</Leg>
        <Leg t="Branca sobre a imagem, com véu">A cor mora na imagem, nunca na logo.</Leg>
      </div>
    </Pagina>
  ),
  /* 8 · a proteção e o mínimo */
  "8": () => (
    <Pagina n="8" claro>
      <div className="grid h-full content-center" style={{ gridTemplateColumns: "0.8fr 1.25fr 1.15fr", columnGap: 40 }}>
        {[["021f", "A área de proteção", "3u em volta, o acento incluído: meia altura do Téra. Nada entra nessa área."],
          ["022f", "Na horizontal", "A mesma regra: 3u do Téra em volta."],
          ["023f", "O tamanho mínimo", "O Téra com 24 px na vertical e 18 px na horizontal; no impresso, 6 mm e 4,5 mm."]].map(([n, t, s]) => (
          <div key={n} className="flex flex-col"><Img src={`${PDF}${n}.jpg`} h={300} /><Leg t={t}>{s}</Leg></div>
        ))}
      </div>
    </Pagina>
  ),
  /* 9 · os movimentos em quadros */
  "9": () => (
    <Pagina n="9">
      <div className="flex h-full flex-col justify-between">
        {MOVIMENTOS.map(([id, nome, sobre, fases]) => (
          <div key={id} className="grid items-center" style={{ gridTemplateColumns: "330px repeat(4, 1fr)", columnGap: 12 }}>
            <div style={{ paddingRight: 28 }}>
              <p style={{ fontSize: 21 }}>{nome}</p>
              <p style={{ marginTop: 6, fontSize: 16, fontWeight: 300, lineHeight: 1.4, opacity: 0.7 }}>{sobre}</p>
            </div>
            {(fases ?? ["", "", "", ""]).map((fase, i) => (
              <div key={i}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${PDF}mov-${id}-${i + 1}.jpg`} alt="" style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block", outline: "1px solid rgba(247,247,245,.1)" }} />
                {fase && <p style={{ marginTop: 8, fontSize: 16, opacity: 0.7 }}>{fase}</p>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </Pagina>
  ),
  /* 10 · com a Casa e com o Bradesco */
  "10": () => (
    <Pagina n="10" claro>
      <div className="grid h-full content-center" style={{ gridTemplateColumns: "1fr 1fr", columnGap: 56 }}>
        {[["033f", "Com a Casa Bradesco", "Ao lado, na altura do Téra e na faixa dele, a 3u: a área de proteção da logo."],
          ["034f", "Com o Bradesco", "Na mesma altura da logo, pela base, a 1½ h, a distância do manual do banco."]].map(([n, t, s]) => (
          <div key={n} className="flex flex-col"><Img src={`${PDF}${n}.jpg`} h={330} /><Leg t={t}>{s}</Leg></div>
        ))}
        <p style={{ gridColumn: "1 / 3", marginTop: 40, fontSize: 19 }}>As três juntas, não. <span style={{ fontWeight: 300, opacity: 0.75 }}>Com a Casa, o Bradesco não entra: a Casa já o traz.</span></p>
      </div>
    </Pagina>
  ),
  /* 11 · os usos corretos, desenhados aqui */
  "11": () => (
    <Pagina n="11">
      <div className="grid h-full" style={{ gridTemplateColumns: "repeat(4, 1fr) 1.15fr", columnGap: 24 }}>
        {[[BRANCO, "preto", "Preta sobre o Branco Cal"], [PRETO, "branco", "Branca sobre o Preto Subsolo"], ["#B8B5AF", "preto", "Preta sobre o Cinza Cimento"], ["imagem", "branco", "Branca sobre a imagem, com véu"]].map(([f, c, t]) => (
          <div key={t} className="flex flex-col justify-end">
            <div className="relative flex items-center justify-center overflow-hidden" style={{ height: 470, background: f === "imagem" ? "url(/sistema/oficial/sala.jpg) 60% 50% / cover" : f, outline: f === PRETO ? "1px solid rgba(247,247,245,.16)" : undefined }}>
              {f === "imagem" && <div className="absolute inset-0" style={{ background: "linear-gradient(0deg, rgba(10,10,10,.8) 0%, rgba(10,10,10,.55) 45%, rgba(10,10,10,0) 100%)" }} />}
              <div className="relative"><Logo cor={c as "preto"} w={190} /></div>
            </div>
            <Leg t={t} />
          </div>
        ))}
        <div className="flex flex-col justify-end" style={{ paddingLeft: 24 }}>
          <div className="flex items-center" style={{ gap: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${COMP}avatar-preto.jpg`} alt="Avatar preto" style={{ width: 150, height: 150, borderRadius: "50%" }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${COMP}avatar-branco.jpg`} alt="Avatar branco" style={{ width: 150, height: 150, borderRadius: "50%" }} />
          </div>
          <Leg t="No avatar redondo">A vertical com 72% do diâmetro. A 110 px, o Téra fica com 24 px, o mínimo.</Leg>
          <Leg t="Sobre as cores da paleta" estilo={{ marginTop: 40 }}>Só a versão com contraste de 4,5:1 ou mais: preta no Branco Cal, no Cimento e no Ocre; branca no Subsolo, na Terra e no Corten.</Leg>
        </div>
      </div>
    </Pagina>
  ),
  /* 12 · os doze usos incorretos, desenhados aqui */
  "12": () => (
    <Pagina n="12" claro>
      <div className="grid h-full content-between" style={{ gridTemplateColumns: "repeat(6, 1fr)", columnGap: 20 }}>
        {ERROS.map(([leg, desenho]) => (
          <div key={leg} className="flex flex-col">
            <div className="relative flex items-center justify-center overflow-hidden" style={{ height: 220, background: "#EDEDEA" }}>{desenho()}</div>
            <p style={{ marginTop: 10, fontSize: 16, lineHeight: 1.3, minHeight: 42 }}><span style={{ color: "#c8322a", marginRight: 6 }}>×</span>{leg}</p>
          </div>
        ))}
      </div>
    </Pagina>
  ),
  /* 13 · as três letras e os três papéis */
  "13": () => (
    <Pagina n="13">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1fr 1fr", columnGap: 56 }}>
        {([["O nome", "Tera-VF", <span key="t" style={{ fontFamily: TERA, fontVariationSettings: '"wght" 300', fontSize: 150, lineHeight: 1 }}>TÉRA</span>, "A letra da logo e do movimento. Desenha só o nome; não compõe títulos nem texto. Variável, de peso 100 a 900."],
          ["A voz", "Téra Voz", <span key="m" style={{ fontFamily: VOZ, fontWeight: 500, fontSize: 54, lineHeight: 1.15 }}>Nome do<br />espetáculo</span>, "O que a peça diz: o título, o nome do artista, do espetáculo, da sala. Em caixa baixa, com a inicial maiúscula."],
          ["A informação", "Téra Texto", <span key="i" style={{ fontFamily: INFO, fontSize: 50, lineHeight: 1.2 }}>Seg, 14h<br />às 20h</span>, "Onde, quando, como: o serviço, as datas, os horários, os rótulos, os créditos."]] as [string, string, React.ReactNode, string][]).map(([p, nome, amostra, uso]) => (
          <div key={nome} className="flex flex-col" style={{ borderTop: "1px solid rgba(247,247,245,.25)", paddingTop: 22 }}>
            <Rot>{p}</Rot>
            <p className="tera-voz" style={{ marginTop: 8, fontSize: 30, fontWeight: 300 }}>{nome}</p>
            <div className="flex flex-1 items-center">{amostra}</div>
            <Texto>{uso}</Texto>
          </div>
        ))}
      </div>
    </Pagina>
  ),
  /* 14 · a Téra Voz (Gantari) e a Téra Texto (Wix Madefor Text), em uso */
  "14": () => (
    <Pagina n="14" claro>
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1fr", columnGap: 96 }}>
        <div className="flex flex-col justify-between">
          <div style={{ fontFamily: VOZ, fontWeight: 500 }}>
            <p style={{ fontSize: 80, lineHeight: 1.02, fontWeight: 400 }}>Nome do artista</p>
            <p style={{ fontSize: 46, marginTop: 14 }}>Nome do espetáculo</p>
            <p style={{ fontSize: 22, marginTop: 30, opacity: 0.6, lineHeight: 1.5 }}>Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm<br />Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz<br />àáâãéêíóôõúç 0123456789</p>
          </div>
          <Regras colunas="160px 1fr" linhas={[["Caixa", "baixa, com a inicial maiúscula"], ["Tamanho", "de 2u a 6u, medido na altura da maiúscula"], ["Peso", "Medium até 3u; acima, Regular"], ["Entrelinha", "1½ da altura da maiúscula"]]} />
        </div>
        <div className="flex flex-col justify-between">
          <div className="grid" style={{ fontFamily: INFO, gridTemplateColumns: "1fr 1fr", columnGap: 32, rowGap: 26 }}>
            {[["Local", "Casa Bradesco", "Rua Itapeva, 538"], ["Funcionamento", "Seg, 14h às 20h", "Ter a dom, 9h às 20h"], ["Entrada gratuita", "Programação em", "@terasaopaulo"]].map(([r, a, b]) => (
              <div key={r}><p style={{ fontSize: 22, fontWeight: 500 }}>{r}</p><p style={{ fontSize: 30, lineHeight: 1.35, marginTop: 4 }}>{a}<br />{b}</p></div>
            ))}
            <p style={{ gridColumn: "1 / 3", fontSize: 22, opacity: 0.6, lineHeight: 1.5 }}>Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm<br />0123456789 · 20.12.2026 · 20h</p>
          </div>
          <Regras colunas="160px 1fr" linhas={[["Texto", "Regular, 1u; entrelinha de 1½u no serviço e de 2u no texto longo"], ["Rótulo", "Medium, ¾u, com a inicial maiúscula"], ["Regra", "o rótulo é a pergunta, o texto a resposta: sem dois-pontos"]]} />
        </div>
      </div>
    </Pagina>
  ),
  /* 15 · a hierarquia, sobre uma peça */
  "15": () => (
    <Pagina n="15">
      <div className="grid h-full" style={{ gridTemplateColumns: "460px 1fr", columnGap: 80 }}>
        <Img src={`${PEC}composicao-evento-a-1-2.jpg`} h={ALT} alt="Cartaz série A" />
        <div className="flex flex-col">
          <Regras colunas="44px 220px 1fr" tam={19} meioRotulo={false} linhas={[
            ["1", "A logo", "Téra de 6u na peça com informação; 12u quando a logo é a peça. Sempre com 3u livres em volta."],
            ["2", "O título", "Téra Voz, em caixa baixa: 2u na programação, 3u no evento, 4u sobre a imagem e no comunicado, 6u quando a peça é só tipografia."],
            ["3", "O peso", "Medium até 3u, Regular acima: quanto maior, mais leve. Entrelinha de 1½ da altura da maiúscula."],
            ["4", "A data", "Téra Texto, 1u, a 3u do título. Números com ponto: 20.12.2026 · 20h."],
            ["5", "O serviço", "Em colunas: o rótulo de ¾u é a pergunta, o texto de 1u a resposta."],
            ["6", "A régua", "Quando há realização e patrocínio: no pé, da esquerda para a direita, as marcas com 2u."]]} />
          <Texto estilo={{ marginTop: 28 }}>Tudo apoiado na margem esquerda, montado de baixo para cima em vãos de 3u. Entre o bloco do título e o serviço, um campo inteiro: 6u. Só a assinatura fica no centro.</Texto>
        </div>
      </div>
    </Pagina>
  ),
  /* 16 · a paleta, desenhada */
  "16": () => (
    <Pagina n="16">
      {/* a terra domina; os acontecimentos são uma linha, o espectro da luz, sem códigos */}
      <div className="grid h-full" style={{ gridTemplateRows: "1fr 40px auto", rowGap: 24 }}>
        <div className="grid" style={{ gridTemplateColumns: "repeat(6, 1fr)" }}>
          {POSSIBILIDADE_PALETTE.map(c => (
            <div key={c.name} className="flex flex-col justify-end" style={{ background: c.hex, color: c.text === "text-preto" ? PRETO : BRANCO, padding: 22, outline: c.hex === "#0A0A0A" ? "1px solid rgba(247,247,245,.16)" : undefined }}>
              <p style={{ fontSize: 22, fontWeight: 300 }}>{c.name}</p>
              <p style={{ ...rotuloEstilo(12), opacity: 0.7, marginTop: 6 }}>{c.role} · {c.hex}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-col">
          <div style={{ height: 4, background: ACONTECE_H }} />
          <p style={{ marginTop: 14, ...rotuloEstilo(12), opacity: 0.6 }}>Acontecimentos</p>
        </div>
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr 1fr", columnGap: 64 }}>
          <Texto><b style={{ fontWeight: 500 }}>Da matéria à luz.</b> A paleta segue o conceito: a matéria dá a forma, a luz dá a cor. Por isso ela tem duas partes, e uma domina a outra. A matéria é a moldura; a luz é o que acontece nela.</Texto>
          <Texto><b style={{ fontWeight: 500 }}>Matéria</b> é a paleta da marca. As seis cores têm nome de material: cal, subsolo, cimento, terra, aço corten, ocre. Branco Cal e Preto Subsolo são a base; os outros quatro, os acentos. Ela domina: o fundo, a logo, os campos e o texto. Só ela tem código (p. 17).</Texto>
          <Texto><b style={{ fontWeight: 500 }}>Acontecimentos</b> são as cores que a luz faz quando encontra a matéria: azuis, verdes, rosas, a interferência, a irradiação. A linha mostra o espectro, não especifica cores: não há código. Aparecem na imagem, como detalhe; nunca predominam, nunca na logo nem no texto.</Texto>
        </div>
      </div>
    </Pagina>
  ),
  /* 17 · os códigos */
  "17": () => (
    <Pagina n="17">
      <div style={{ borderBottom: FIO }}>
        <div className="grid" style={{ gridTemplateColumns: "60px 1.4fr 1fr 1.3fr 1.3fr", columnGap: 20, padding: "0 0 12px" }}>
          {["", "Cor", "HEX", "RGB", "CMYK"].map(h => <span key={h} style={{ ...rotuloEstilo(12), opacity: 0.55 }}>{h}</span>)}
        </div>
        {MATERIA.map(c => [c.hex, `${c.name} · ${c.role.toLowerCase()}`, c.hex, c.rgb, c.cmyk]).map(([cor, nome, hex, rgb, cmyk]) => (
          <div key={nome} className="grid items-center" style={{ gridTemplateColumns: "60px 1.4fr 1fr 1.3fr 1.3fr", columnGap: 20, borderTop: FIO, padding: "11px 0" }}>
            <span style={{ width: 30, height: 30, background: cor, outline: "1px solid rgba(247,247,245,.2)" }} />
            <span style={{ fontSize: 19 }}>{nome}</span>
            <span style={{ fontSize: 19, fontWeight: 300 }}>{hex}</span>
            <span style={{ fontSize: 19, fontWeight: 300 }}>{rgb}</span>
            <span style={{ fontSize: 19, fontWeight: 300 }}>{cmyk}</span>
          </div>
        ))}
      </div>
      <Texto estilo={{ marginTop: 28 }}>{NOTA_CMYK} Os acontecimentos não têm código: vêm da luz, na imagem.</Texto>
    </Pagina>
  ),
  /* 18 · o grid: a peça em campos inteiros, a logo em 5 × 1 e a imagem sangrando */
  "18": () => (
    <Pagina n="18">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 520px 560px", columnGap: 64 }}>
        <div className="flex flex-col justify-between">
          <Frase tam={40}>Tudo parte do campo. A logo ocupa campos inteiros; a imagem vai até a borda.</Frase>
          <Texto>Cada formato tem um número inteiro de campos, e a margem é meio campo, igual nos quatro lados. Num post de 1080 × 1350 px são 8 × 10 campos de 135 px. O u, a medida do texto, é um sexto do campo. O texto se empilha de baixo para cima, a meio campo de distância.</Texto>
        </div>
        <div className="flex flex-col justify-end">
          <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 10, width: 420 }}>
            {["1-campo", "2-imagem", "3-logo", "4-peca"].map(q => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={q} src={`${G18}apresentacao-sobre-${q}.jpg`} alt="" style={{ display: "block", width: "100%" }} />
            ))}
          </div>
          <Leg t="A construção, em movimento">O campo, a imagem, a logo e a peça pronta. O vídeo está no site, na p. 18.</Leg>
        </div>
        <div className="flex flex-col justify-end">
          <Img src={`${G18}logo-detalhe.jpg`} h={200} />
          <Leg t="A logo em 5 × 1 campos">A logo oficial tem 1920 × 386 px, quase 5:1. Ocupa cinco campos de largura e um de altura e encosta nas linhas dos quatro lados. No cabeçalho, ocupa 2½ × ½.</Leg>
        </div>
      </div>
    </Pagina>
  ),
  /* 19 · as regras do grid */
  "19": () => (
    <Pagina n="19">
      <div className="flex h-full justify-between">
        <div style={{ width: 720 }}><Regras colunas="110px 150px 1fr" tam={16} linhas={GRID_FIXO} /></div>
        <div className="flex items-end" style={{ gap: 24 }}>
          {["emcima", "comunicado"].map(x => <Img key={x} src={`${G18}comp-${x}-grid.jpg`} h={560} />)}
        </div>
      </div>
    </Pagina>
  ),
  /* 20 · a imagem grande */
  "20": () => (
    <Pagina n="20">
      <div className="flex h-full items-start justify-between">
        {[["sobre", "Sobre a imagem", "A imagem ocupa a peça inteira. A logo no alto; título, texto e serviço embaixo."],
          ["emcima", "Imagem em cima", "A imagem ocupa a largura toda, até meio da peça. O texto no claro."],
          ["programacao", "Programação", "A imagem no alto; a lista em linhas de meio campo."]].map(([a, t, d]) => (
          <div key={a} style={{ width: 448 }}><Img src={`${G18}comp-${a}.jpg`} h={560} /><Leg t={t}>{d}</Leg></div>
        ))}
      </div>
    </Pagina>
  ),
  /* 21 · o elemento sozinho */
  "21": () => (
    <Pagina n="21">
      <div className="flex h-full items-start justify-between">
        {[["tipo", "Tipografia", "Só o título, grande, no claro. A logo pequena no cabeçalho."],
          ["comunicado", "Comunicado", "Título e texto no claro, separados por fios."]].map(([a, t, d]) => (
          <div key={a} style={{ width: 448 }}><Img src={`${G18}comp-${a}.jpg`} h={560} /><Leg t={t}>{d}</Leg></div>
        ))}
        <div style={{ width: 640 }}><Img src={`${G18}comp-tela.jpg`} h={560} /><Leg t="Tela · 16:9">A imagem na tela inteira; a logo e a informação embaixo.</Leg></div>
      </div>
    </Pagina>
  ),
  /* 22 · a marca expandida: o carrossel e o story */
  "22": () => (
    <Pagina n="22">
      <div className="flex h-full items-end justify-between">
        <div style={{ width: 1248 }}><Img src={`${G18}comp-carrossel.jpg`} h={520} /><Leg t="Carrossel · três páginas, um grid só">O título e a imagem atravessam as páginas; o texto, não. Cada página tem o seu cabeçalho.</Leg></div>
        <div style={{ width: 292 }}><Img src={`${G18}comp-story.jpg`} h={520} /><Leg t="Story · 9:16">A imagem até o meio; o título embaixo.</Leg></div>
      </div>
    </Pagina>
  ),
  /* 23 · o acervo de movimento (06/12): as regras e as 4 pranchas × 3 variantes, num quadro parado de cada */
  "23": () => (
    <Pagina n="23">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1040px", columnGap: 56 }}>
        <div className="flex flex-col justify-between">
          <Frase tam={36}>Um movimento só, contínuo, sobre a matéria.</Frase>
          <Regras colunas="110px 1fr" tam={16} linhas={REGRAS_MOVIMENTO} />
        </div>
        <div className="flex h-full flex-col justify-between">
          {PRANCHAS.map(P => (
            <div key={P.id} className="grid items-start" style={{ gridTemplateColumns: "180px repeat(3, 240px)", columnGap: 28 }}>
              <div style={{ paddingTop: 2 }}>
                <p style={{ ...rotuloEstilo(13), opacity: 0.55 }}>{String(P.n).padStart(2, "0")}</p>
                <p style={{ marginTop: 6, fontSize: 19 }}>{P.nome}</p>
              </div>
              {P.vars.map(V => (
                <div key={V.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${ACERVO_QUADRO}${V.id}_16x9.jpg`} alt="" style={{ width: 240, height: 135, objectFit: "cover", display: "block" }} />
                  <p style={{ marginTop: 6, fontSize: 15 }}>{P.n}{V.letra} · {V.nome} <span style={{ opacity: 0.5 }}>· {V.dur}</span></p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Pagina>
  ),
  /* 24 · os grafismos: as texturas da Matéria e o gerador (06/12) */
  "24": () => (
    <Pagina n="24">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1fr 1fr", columnGap: 32, gridTemplateRows: "auto 1fr" }}>
        {TEXTURAS.map((src, k) => (
          <div key={src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="Textura feita na Matéria" style={{ width: "100%", aspectRatio: "2 / 1", objectFit: "cover", display: "block" }} />
            {k === 0 && <Leg t="As texturas">A matéria da sala em relevo, desfeita em pontos e luz.</Leg>}
            {k === 1 && <Leg t="O gerador">Faz outra a cada vez, perto de uma base, sem repetir.</Leg>}
            {k === 2 && <Leg t="Onde">{GERADOR.replace("https://", "").replace("/webapp", " /webapp")}</Leg>}
          </div>
        ))}
        <div style={{ gridColumn: "1 / 4", alignSelf: "end" }}>
          <Regras colunas="180px 250px 1fr" tam={17} linhas={REGRAS_TEXTURA} />
        </div>
      </div>
    </Pagina>
  ),
  /* 25 · a direção de imagem */
  "25": () => (
    <Pagina n="25">
      <div className="grid h-full" style={{ gridTemplateColumns: "560px 1fr", columnGap: 64 }}>
        <div className="flex flex-col justify-between">
          <Frase tam={40}>O sistema não escolhe a imagem: abre lugar para ela.</Frase>
          <Regras colunas="150px 1fr" tam={17} linhas={[
            ["O que entra", "a sala e a obra: a arquitetura do subsolo e o que acontece dentro dela"],
            ["A cor", "vem da obra e da luz da sala; nas peças de serviço, a sala em preto e branco deixa a cor para o evento"],
            ["Sob o texto", "um véu de preto, do pé para cima, para a logo e o título em branco"],
            ["Na peça", "a imagem cheia ou no alto, cortada para cobrir o campo, sem bordas nem molduras"],
            ["Créditos", "sempre junto da imagem"]]} />
        </div>
        <div className="flex flex-col justify-between">
          <div>
            <Rot>A cena da Matéria · {CENA_BASE.base} · {CENA_BASE.n}</Rot>
            <div className="grid" style={{ marginTop: 14, gridTemplateColumns: "repeat(3, 1fr)", columnGap: 12 }}>
              {PRANCHAS.find(P => P.id === "cena")!.vars.map(V => (
                <div key={V.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${ACERVO_QUADRO}${V.id}_16x9.jpg`} alt="" style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block" }} />
                  <p style={{ marginTop: 8, fontSize: 16 }}>{V.nome}</p>
                  <p style={{ marginTop: 2, fontSize: 15, fontWeight: 300, lineHeight: 1.35, opacity: 0.7 }}>{V.sobre}</p>
                </div>
              ))}
            </div>
          </div>
          <Regras colunas="104px 150px 1fr" tam={15} linhas={REGRAS_CENA.filter(r => !["As câmeras", "Sob o texto"].includes(r[0]))} />
          <p style={{ fontSize: 15, fontWeight: 300, lineHeight: 1.45, opacity: 0.75 }}>
            As configurações de cada cena (base, variação, câmera e movimento) estão no pacote, em JSON, e reabrem na Matéria: {CENA_BASE.abrir.replace("https://", "")}
          </p>
        </div>
      </div>
    </Pagina>
  ),
  /* 26 · o key visual */
  "26": () => (
    <Pagina n="26">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1fr", columnGap: 32 }}>
        <div className="flex flex-col">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${PDF}085.jpg`} alt="Key visual" style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block" }} />
          <Leg t="A logo acesa na parede">A sala vista de um ponto só e a Tela 1 acesa no fundo, onde as arestas se encontram. A parede leva a luz, em ocre e cimento, e a logo branca.</Leg>
        </div>
        <div className="flex flex-col">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${PDF}086.jpg`} alt="Key visual animado" style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block" }} />
          <Leg t="Animado">A parede recebe o movimento da logo. A cor está na imagem, nunca na logo.</Leg>
        </div>
      </div>
    </Pagina>
  ),
  /* 27 · o painel 32K */
  "27": () => (
    <Pagina n="27">
      <div className="grid h-full" style={{ gridTemplateColumns: "1.75fr 1fr", columnGap: 48 }}>
        <Img src={`${PDF}089.jpg`} h={ALT} estilo={{ alignItems: "center" }} />
        <div className="flex flex-col justify-center">
          <Regras colunas="150px 1fr" tam={17} linhas={[
            ["Proporção", "32:17, a da parede: 32 × 17 quadrados de 48 cm, 15,36 × 8,16 m"],
            ["A logo", "o Téra de 12u (1,81 m) quando ela é a peça; 6u (91 cm) com informação"],
            ["O grid", "u = 15,1 cm; as peças da Tela 1 seguem o grid, em 32:17"],
            ["Movimento", "em laço; termina sempre na logo inteira"]]} />
        </div>
      </div>
    </Pagina>
  ),
  /* 28 · OOH digital */
  "28": () => (
    <Pagina n="28">
      <div className="flex h-full flex-col justify-end">
        <Img src={`${PDF}091f.jpg`} h={520} estilo={{ justifyContent: "center", background: "#0d0d0d" }} />
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <Leg t="Totem · 1080 × 1920">O movimento da logo em 9:16, em laço; na rua, a logo fica no centro, longe da borda.</Leg>
          <Leg t="Tela de rua · 1920 × 1080">A horizontal onde a tela é larga.</Leg>
        </div>
      </div>
    </Pagina>
  ),
  /* 29 · redes: 9:16 e 4:5 */
  "29": () => (
    <Pagina n="29">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1.25fr", columnGap: 48 }}>
        <div className="flex flex-col justify-end">
          <Img src={`${PDF}092f.jpg`} h={470} />
          <Leg t="9:16">O movimento da logo abre ou fecha a sequência; no story de evento, a informação fica entre as faixas que a interface cobre (14% em cima, 35% embaixo).</Leg>
        </div>
        <div className="flex flex-col justify-end" style={{ gap: 14 }}>
          {POSTS.map(([id, nome, , n]) => (
            <div key={id} className="flex items-end" style={{ gap: 10 }}>
              {Array.from({ length: n }, (_, k) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={k} src={postSrc(id, k + 1)} alt={`${nome}, ${k + 1} de ${n}`} style={{ height: 165, aspectRatio: "4 / 5", display: "block" }} />
              ))}
              <p style={{ fontSize: 17, marginLeft: 8, opacity: .75 }}>{nome}</p>
            </div>
          ))}
          <Leg t="4:5 · os três primeiros posts" estilo={{ marginTop: 4 }}>Carrosséis no grid; o fundo é sempre imagem, nunca o preto.</Leg>
        </div>
      </div>
    </Pagina>
  ),
  /* 30 · as aplicações */
  "30": () => {
    const linha1 = ["28-", "29-", "32-", "35-", "42-"].map(peca), linha2 = ["34-", "37-", "40-", "25-"].map(peca);
    const fila = (ps: Peca[], h: number) => (
      <div className="flex items-end" style={{ gap: 22 }}>
        {ps.map(p => (
          <div key={p.a} style={{ flex: `${p.W / p.H} 1 0` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${PEC}${p.a}`} alt={p.t} style={{ width: "100%", maxHeight: h, objectFit: "contain", objectPosition: "left bottom", display: "block" }} />
            <p style={{ marginTop: 8, fontSize: 16 }}>{p.t}</p>
          </div>
        ))}
      </div>
    );
    return (
      <Pagina n="30">
        <div className="flex h-full flex-col justify-between">{fila(linha1, 330)}{fila(linha2, 220)}</div>
      </Pagina>
    );
  },
  /* 31 · arquivos e créditos */
  "31": () => (
    <Pagina n="31">
      <div className="grid h-full" style={{ gridTemplateColumns: "1.7fr 1fr", columnGap: 96 }}>
        <Regras colunas="230px 1fr" tam={18} linhas={PACOTE} />
        <div className="flex flex-col" style={{ gap: 36 }}>
          {CREDITOS.map(([r, t]) => (
            <div key={r}><Rot>{r}</Rot><Texto estilo={{ marginTop: 8, fontSize: 20 }}>{t}</Texto></div>
          ))}
        </div>
      </div>
    </Pagina>
  ),
  /* 32 · a contracapa */
  "32": () => (
    <Folha>
      <div className="absolute" style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}><Logo cor="branco" w={300} /></div>
    </Folha>
  ),
};

export const PAGINAS_PDF = Object.keys(PAGINAS).sort((a, b) => Number(a) - Number(b));

export function LivroPdf() {
  return (
    <main className="tera-letra" style={{ background: PRETO }}>
      <link rel="stylesheet" href={KIT} />
      <style>{`@page { size: 1920px 1080px; margin: 0; } html, body { margin: 0; background: ${PRETO}; } .folha-pdf { width: 1920px; height: 1080px; break-after: page; overflow: hidden; } .folha-pdf:last-child { break-after: auto; } .fixed.bottom-5.right-5 { display: none !important; }`}</style>
      {PAGINAS_PDF.map(n => <div key={n} id={`p${n}`} className="folha-pdf" data-folha={n}>{PAGINAS[n]()}</div>)}
    </main>
  );
}
