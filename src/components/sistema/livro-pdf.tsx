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
import { FERRAMENTAS_SITE, GRAFISMOS, TEXTURAS } from "./telas-aplicacao";
import { GRID_FIXO } from "./telas-grid";
import { SECOES, paginasDe } from "@/lib/sistema/itens";
import { POSSIBILIDADE_PALETTE } from "@/components/deck/blocos";
import { ACONTECIMENTOS_FAIXA, CREDITOS, MATERIA, NOTA_CMYK, PACOTE } from "@/lib/sistema/livro-dados";
import { ACERVO_QUADRO, APLICACAO_SITE, cenaDe, fotoDe, KV_SITE, PRANCHAS_SITE, RECEITA_IMAGEM, REGRAS_IMAGEM, REGRAS_KV_SITE, REGRAS_MOVIMENTO } from "@/lib/sistema/acervo";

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
  <p style={{ fontSize: 21, fontWeight: 300, lineHeight: 1.45, opacity: 0.8, textWrap: "pretty", ...estilo }}>{children}</p>
);
/* a legenda de uma figura: o nome e a regra */
const Leg = ({ t, children, estilo }: { t: string; children?: React.ReactNode; estilo?: React.CSSProperties }) => (
  <div style={{ marginTop: 18, ...estilo }}>
    <p style={{ fontSize: 23, fontWeight: 400 }}>{t}</p>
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
function Regras({ linhas, colunas = "200px 220px 1fr", tam = 20, meioRotulo = true }: { linhas: string[][]; colunas?: string; tam?: number; meioRotulo?: boolean }) {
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
    <Folha n="4">
      <Cabeca num="04" kicker="Manifesto" />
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
  ["assinatura", "Assinatura", "A principal: na sala, nas telas e nas redes. A logo atravessa a sala num movimento só, sem parar e sem voltar.", ["Entrada", "Meio", "Saída"]],
  ["aparecimento", "Aparecimento", "Para abrir e fechar vídeos. As letras surgem no lugar, na ordem da leitura."],
  ["acento-abre", "Acento", "Para passar de um conteúdo a outro. O acento cresce até cobrir a tela e abrir o seguinte."],
];

/* um desenho no seu quadro (páginas claras): todos do mesmo tamanho, sem encostar no vizinho */
function Quadro({ src, alt, h = 420 }: { src: string; alt: string; h?: number }) {
  return (
    <div className="flex items-center justify-center" style={{ height: h, padding: 44, background: "rgba(10,10,10,.045)" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", mixBlendMode: "multiply" }} />
    </div>
  );
}
/* uma peça chapada, no tamanho dado */
function Foto({ src, w, h }: { src: string; w: number; h: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" style={{ width: w, height: h, objectFit: "cover", display: "block", flex: "none" }} />;
}
const APQ = "/media/aplicacoes-assinatura/tera-bradesco_aplicacao-assinatura_";
/* o texto corrido das páginas: grande, sem letra miúda */
const P_GRANDE: React.CSSProperties = { fontSize: 23, fontWeight: 300, lineHeight: 1.45, opacity: 0.85, textWrap: "pretty" };
/* p. 23 · o que cada prancha do acervo faz, numa frase */
const PRANCHA_SOBRE: Record<string, string> = { texto: "Como a frase entra, troca e sai.", transicao: "Como uma cena passa à outra.", cena: "A imagem de fundo, vista por três câmeras." };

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
  /* 3 · o conceito: a frase à esquerda, as três afirmações à direita e, embaixo, as frases do cliente (09/12: o percurso das entregas saiu; fica no site como registro) */
  "3": () => (
    <Pagina n="3">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1fr", columnGap: 96, gridTemplateRows: "1fr auto" }}>
        <Frase tam={76} estilo={{ lineHeight: 1.04 }}>Da matéria à luz.<br /><span style={{ opacity: 0.4 }}>Da luz à matéria.</span></Frase>
        <div className="flex flex-col" style={{ gap: 26 }}>
          {[<>Terra, prodígio, escala. O nome já diz o que o lugar é.</>,
            <>A terra saiu. No lugar dela, <Sub>entrou luz</Sub>.</>,
            <>Espetáculo é o ato de olhar. Multidimensional é poder <Sub>mudar de estado</Sub>.</>].map((f, k) => (
            <Frase key={k} tam={30}>{f}</Frase>
          ))}
        </div>
        {/* 09/12: no lugar do percurso, as frases do cliente; as entregas anteriores ficam no site, como registro */}
        <div className="grid" style={{ gridColumn: "1 / 3", gridTemplateColumns: "1fr 1fr", columnGap: 96, borderTop: FIO, paddingTop: 24 }}>
          <div>
            <p style={{ ...rotuloEstilo(14), opacity: 0.6 }}>A frase</p>
            <Frase tam={30} estilo={{ marginTop: 12 }}>Espetáculos multidimensionais.</Frase>
            <p style={{ marginTop: 12, fontSize: 21, fontWeight: 300, lineHeight: 1.4, opacity: 0.75 }}>Um lugar para espetáculos que ainda não existem.</p>
          </div>
        </div>
      </div>
    </Pagina>
  ),
  "4": () => <Manifesto />,

  /* 5 · as duas versões, grandes */
  "5": () => (
    <Pagina n="5">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1.45fr", columnGap: 32 }}>
        {[["vertical", BRANCO, "preto", "56%", "A vertical", "Para formatos altos ou quadrados, quando a logo aparece sozinha: story, post, cartaz, totem, avatar. O BRADESCO fica embaixo, na largura do Téra."],
          ["horizontal", "#151514", "branco", "70%", "A horizontal", "Para as peças com informação, sempre apoiada na margem esquerda, e para formatos largos: telas, faixas, rodapés, papelaria, assinatura de e-mail."]].map(([v, f, c, w, t, s]) => (
          <div key={v} className="flex flex-col">
            <div className="flex items-center justify-center" style={{ height: 480, background: f }}><Logo v={v as "vertical"} cor={c as "preto"} w={w} /></div>
            <Leg t={t}>{s}</Leg>
          </div>
        ))}
      </div>
    </Pagina>
  ),
  /* 6 · os três desenhos que explicam a logo, cada um no seu quadro */
  "6": () => (
    <Pagina n="6" claro>
      <div className="grid h-full content-start" style={{ gridTemplateColumns: "1fr 1fr 1fr", columnGap: 32 }}>
        {[["013f", "O traço", "Toda a logo se mede pelo traço, a espessura das letras do Téra. O Téra tem seis traços de altura."],
          ["014f", "As medidas", "Cada letra tem 4,3 traços de largura (o T, 4,75) e fica a 0,65 traço da vizinha. O BRADESCO fica 1,5 traço abaixo do Téra."],
          ["017f", "O acento", "O acento é o contorno do ícone da Casa Bradesco, em tamanho reduzido. Tem 1,5 traço de altura e fica a 0,65 traço do Téra."]].map(([n, t, s]) => (
          <div key={n}><Quadro src={`${PDF}${n}.jpg`} alt={t} /><Leg t={t}>{s}</Leg></div>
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
        <Leg t="Preta sobre claro, branca sobre escuro">A logo tem sempre uma cor só: a que der mais contraste com o fundo.</Leg>
        <Leg t="Sobre a imagem, com véu">Sobre foto ou vídeo, a logo leva um véu: um degradê da cor do fundo que escurece ou clareia a imagem atrás dela. Branca sobre o véu escuro, preta sobre o claro. A cor fica na imagem, nunca na logo.</Leg>
      </div>
    </Pagina>
  ),
  /* 8 · a proteção e o mínimo, cada um no seu quadro */
  "8": () => (
    <Pagina n="8" claro>
      <div className="grid h-full content-start" style={{ gridTemplateColumns: "1fr 1fr 1fr", columnGap: 32 }}>
        {[["021f", "A área de proteção", "Em volta da logo, um espaço livre de meia altura do Téra, contado também a partir do acento. Nenhum texto, borda ou outra marca entra nele."],
          ["022f", "Na horizontal", "A mesma regra: meia altura do Téra livre em volta."],
          ["023f", "O tamanho mínimo", "Menor que isso, a logo não se lê. O Téra com 24 px de altura na vertical e 18 px na horizontal; no impresso, 6 mm e 4,5 mm."]].map(([n, t, s]) => (
          <div key={n}><Quadro src={`${PDF}${n}.jpg`} alt={t} /><Leg t={t}>{s}</Leg></div>
        ))}
      </div>
    </Pagina>
  ),
  /* 9 · os movimentos: três quadros de cada */
  "9": () => (
    <Pagina n="9">
      <div className="flex h-full flex-col justify-between">
        {MOVIMENTOS.map(([id, nome, sobre, fases]) => (
          <div key={id} className="grid items-center" style={{ gridTemplateColumns: "500px repeat(3, 1fr)", columnGap: 12 }}>
            <div style={{ paddingRight: 48 }}>
              <p style={{ fontSize: 26 }}>{nome}</p>
              <p style={{ marginTop: 8, fontSize: 21, fontWeight: 300, lineHeight: 1.4, opacity: 0.8 }}>{sobre}</p>
            </div>
            {(fases ? [1, 2, 3] : [2, 3, 4]).map(q => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={q} src={`${PDF}mov-${id}-${q}.jpg`} alt="" style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block", outline: "1px solid rgba(247,247,245,.1)" }} />
            ))}
          </div>
        ))}
      </div>
    </Pagina>
  ),
  /* 10 · com a Casa e com o Bradesco; à direita, a regra que vale para as duas */
  "10": () => (
    <Pagina n="10" claro>
      <div className="grid h-full content-start" style={{ gridTemplateColumns: "1fr 1fr 1fr", columnGap: 32 }}>
        {[["033f", "Com a Casa Bradesco", "A Casa fica ao lado, na mesma altura do Téra, separada dele pela área de proteção."],
          ["034f", "Com o Bradesco", "O Bradesco fica ao lado, na mesma altura da logo e alinhado pela base. Entre os dois, pouco mais de um terço da altura da logo, como pede o manual do Bradesco."]].map(([n, t, s]) => (
          <div key={n}><Quadro src={`${PDF}${n}.jpg`} alt={t} /><Leg t={t}>{s}</Leg></div>
        ))}
        <div className="flex flex-col justify-center" style={{ height: 420, paddingLeft: 24 }}>
          <Frase tam={40}>As três marcas nunca aparecem juntas.</Frase>
          <p style={{ ...P_GRANDE, marginTop: 18 }}>A Casa Bradesco já traz o Bradesco.</p>
        </div>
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
          <Leg t="No avatar redondo">A logo vertical, ocupando quase três quartos do círculo. Num avatar de 110 px, o Téra chega ao tamanho mínimo.</Leg>
          <Leg t="Sobre as cores da paleta" estilo={{ marginTop: 40 }}>Só onde a logo se lê bem: preta no Branco Cal, no Cimento e no Ocre; branca no Subsolo, na Terra e no Corten.</Leg>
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
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1fr 1fr", columnGap: 64 }}>
        {([["Tera-VF", "a fonte exclusiva", <span key="t" style={{ fontFamily: TERA, fontVariationSettings: '"wght" 300', fontSize: 150, lineHeight: 1 }}>TÉRA</span>, "Só para a palavra TÉRA, na logo e nas animações dela. Nunca em títulos ou textos."],
          ["Téra Voz", "Gantari", <span key="m" style={{ fontFamily: VOZ, fontWeight: 500, fontSize: 60, lineHeight: 1.1 }}>Nome do<br />espetáculo</span>, "Para o que a peça anuncia: o título, o artista, o espetáculo."],
          ["Téra Texto", "Wix Madefor Text", <span key="i" style={{ fontFamily: INFO, fontSize: 54, lineHeight: 1.2 }}>Seg, 14h<br />às 20h</span>, "Para o que o público precisa saber: datas, horários, endereço e textos."]] as [string, string, React.ReactNode, string][]).map(([nome, fonte, amostra, uso]) => (
          <div key={nome} className="flex flex-col" style={{ borderTop: FIO, paddingTop: 24 }}>
            <p style={{ fontSize: 30 }}>{nome} <span style={{ fontWeight: 300, opacity: 0.5 }}>· {fonte}</span></p>
            <div className="flex flex-1 items-center">{amostra}</div>
            <p style={P_GRANDE}>{uso}</p>
          </div>
        ))}
      </div>
    </Pagina>
  ),
  /* 14 · a Téra Voz e a Téra Texto, em uso: a amostra e três regras de cada */
  "14": () => (
    <Pagina n="14" claro>
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1fr", columnGap: 96 }}>
        <div className="flex flex-col justify-between">
          <div style={{ fontFamily: VOZ }}>
            <p style={{ fontSize: 96, lineHeight: 1.02, fontWeight: 400 }}>Nome do artista</p>
            <p style={{ fontSize: 52, marginTop: 16, fontWeight: 500 }}>Nome do espetáculo</p>
          </div>
          <Regras colunas="190px 1fr" tam={21} linhas={[["Caixa", "Só a primeira letra maiúscula, como numa frase."], ["Peso", "Medium nos títulos pequenos, Regular nos grandes: quanto maior, mais leve."], ["Entrelinha", "1,5 vez a altura da maiúscula."]]} />
        </div>
        <div className="flex flex-col justify-between">
          <div className="grid" style={{ fontFamily: INFO, gridTemplateColumns: "1fr 1fr", columnGap: 32, rowGap: 28 }}>
            {[["Local", "Casa Bradesco", "Rua Itapeva, 538"], ["Funcionamento", "Seg, 14h às 20h", "Ter a dom, 9h às 20h"], ["Entrada gratuita", "Programação em", "@terasaopaulo"]].map(([r, a, b]) => (
              <div key={r}><p style={{ fontSize: 24, fontWeight: 500 }}>{r}</p><p style={{ fontSize: 32, lineHeight: 1.35, marginTop: 4 }}>{a}<br />{b}</p></div>
            ))}
          </div>
          <Regras colunas="190px 1fr" tam={21} linhas={[["Texto", "Regular. Entrelinha de 1,5 vez o tamanho; 2 vezes no texto longo."], ["Rótulo", "Medium, menor que o texto, só com a inicial maiúscula."], ["Sem dois-pontos", "O rótulo pergunta e o texto embaixo responde."]]} />
        </div>
      </div>
    </Pagina>
  ),
  /* 15 · a hierarquia, sobre uma peça */
  "15": () => (
    <Pagina n="15">
      <div className="grid h-full" style={{ gridTemplateColumns: "460px 1fr", columnGap: 96 }}>
        <Img src={`${PEC}composicao-evento-a-1-2.jpg`} h={ALT} alt="Cartaz série A" />
        <div className="flex flex-col justify-between">
          <Regras colunas="44px 200px 1fr" tam={22} meioRotulo={false} linhas={[
            ["1", "A logo", "Pequena no cabeçalho, média com informação, grande quando é a peça."],
            ["2", "O título", "Téra Voz: um terço de campo na programação, meio no evento, dois terços sobre a imagem, até um e meio quando a peça é só tipografia."],
            ["3", "A data", "Téra Texto, meio campo abaixo do título: 20.12.2026 · 20h."],
            ["4", "O serviço", "Em colunas: o rótulo pergunta, o texto responde."],
            ["5", "As marcas", "Realização e patrocínio no pé, em fila, com um terço de campo de altura."]]} />
          <p style={P_GRANDE}>Tudo à margem esquerda, montado de baixo para cima: meio campo entre os blocos e um campo antes do serviço. Só a linha fina de informação pode ir à direita.</p>
        </div>
      </div>
    </Pagina>
  ),
  /* 16 · a paleta: a Matéria e os Acontecimentos */
  "16": () => (
    <Pagina n="16">
      <div className="grid h-full" style={{ gridTemplateRows: "1fr 46px auto", rowGap: 24 }}>
        <div className="grid" style={{ gridTemplateColumns: "repeat(6, 1fr)" }}>
          {POSSIBILIDADE_PALETTE.map(c => (
            <div key={c.name} className="flex flex-col justify-end" style={{ background: c.hex, color: c.text === "text-preto" ? PRETO : BRANCO, padding: 24, outline: c.hex === "#0A0A0A" ? "1px solid rgba(247,247,245,.16)" : undefined }}>
              <p style={{ fontSize: 24, fontWeight: 300 }}>{c.name}</p>
              <p style={{ fontSize: 18, fontWeight: 300, opacity: 0.7, marginTop: 4 }}>{c.role.toLowerCase()}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-col">
          <div style={{ height: 4, background: ACONTECE_H }} />
          <p style={{ marginTop: 12, fontSize: 18, opacity: 0.6 }}>Acontecimentos</p>
        </div>
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", columnGap: 96 }}>
          <p style={P_GRANDE}><b style={{ fontWeight: 500 }}>Matéria.</b> As seis cores da marca, com nome de material. Branco Cal e Preto Subsolo são a base; as outras quatro, acentos. Só elas vão no fundo, na logo e no texto.</p>
          <p style={P_GRANDE}><b style={{ fontWeight: 500 }}>Acontecimentos.</b> As cores que a luz de cada obra faz sobre a matéria: azuis, verdes, rosas. Mudam a cada espetáculo, por isso não têm código, e aparecem só na imagem. A luz quente é a própria Matéria acesa.</p>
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
      <Texto estilo={{ marginTop: 28 }}>{NOTA_CMYK}</Texto>
    </Pagina>
  ),
  /* 18 · o grid: a frase, o texto e a peça se montando */
  "18": () => (
    <Pagina n="18">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 560px", columnGap: 120 }}>
        <div className="flex flex-col justify-between">
          <Frase tam={52}>Tudo parte do campo: a grade de LED da sala, vista de frente.</Frase>
          <p style={P_GRANDE}>Cada peça se divide em campos, e tudo se apoia nas linhas: a logo ocupa campos inteiros, o texto se empilha de baixo para cima e só a imagem vai até a borda. Em volta, uma margem de meio campo. Ao lado, a peça se monta: o campo, a imagem, a logo e a peça pronta.</p>
        </div>
        <div className="grid content-end" style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {["1-campo", "2-imagem", "3-logo", "4-peca"].map(q => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={q} src={`${G18}apresentacao-sobre-${q}.jpg`} alt="" style={{ display: "block", width: "100%", maxHeight: 319, objectFit: "contain", objectPosition: "left bottom" }} />
          ))}
        </div>
      </div>
    </Pagina>
  ),
  /* 19 · as regras do grid, com uma peça de exemplo */
  "19": () => (
    <Pagina n="19">
      <div className="flex h-full justify-between" style={{ gap: 72 }}>
        <div style={{ flex: 1 }}><Regras colunas="200px 1fr" tam={18} linhas={GRID_FIXO} /></div>
        <Img src={`${G18}comp-emcima-grid.jpg`} h={ALT} />
      </div>
    </Pagina>
  ),
  /* 20 · a imagem grande */
  "20": () => (
    <Pagina n="20">
      <div className="flex h-full items-start justify-between">
        {[["sobre", "Sobre a imagem", "A imagem ocupa a peça inteira. A logo no alto; título, texto e serviço embaixo."],
          ["emcima", "Imagem em cima", "A imagem ocupa a largura toda, até o meio da peça. O texto fica embaixo, sobre o fundo liso."],
          ["programacao", "Programação", "A imagem no alto; embaixo, a lista, um item por linha."]].map(([a, t, d]) => (
          <div key={a} style={{ width: 448 }}><Img src={`${G18}comp-${a}.jpg`} h={520} /><Leg t={t}>{d}</Leg></div>
        ))}
      </div>
    </Pagina>
  ),
  /* 21 · o elemento sozinho */
  "21": () => (
    <Pagina n="21">
      <div className="flex h-full items-start justify-between">
        {[["tipo", "Tipografia", "Só o título, grande, sobre o fundo liso, sem imagem. A logo pequena no cabeçalho."],
          ["comunicado", "Comunicado", "Título e texto sobre o fundo liso, sem imagem, separados por fios."]].map(([a, t, d]) => (
          <div key={a} style={{ width: 448 }}><Img src={`${G18}comp-${a}.jpg`} h={520} /><Leg t={t}>{d}</Leg></div>
        ))}
        <div style={{ width: 640 }}><Img src={`${G18}comp-tela.jpg`} h={520} /><Leg t="Tela horizontal">A imagem na tela inteira; a logo e a informação embaixo.</Leg></div>
      </div>
    </Pagina>
  ),
  /* 22 · a marca expandida: o carrossel e o story */
  "22": () => (
    <Pagina n="22">
      <div className="flex h-full items-end justify-between">
        <div style={{ width: 1248 }}><Img src={`${G18}comp-carrossel.jpg`} h={520} /><Leg t="Carrossel">Três páginas num grid só. O título e a imagem passam de uma página à outra; o texto, não. Cada página tem o seu cabeçalho.</Leg></div>
        <div style={{ width: 292 }}><Img src={`${G18}comp-story.jpg`} h={520} /><Leg t="Story">A imagem até o meio da tela; o título embaixo, no fundo liso.</Leg></div>
      </div>
    </Pagina>
  ),
  /* 23 · o acervo de movimento: as regras e um quadro de cada prancha */
  "23": () => (
    <Pagina n="23">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 840px", columnGap: 72 }}>
        <div className="flex flex-col justify-between">
          <Frase tam={40}>Um movimento só, contínuo, sobre a matéria.</Frase>
          <Regras colunas="140px 1fr" tam={18} linhas={REGRAS_MOVIMENTO} />
        </div>
        <div className="flex h-full flex-col justify-between">
          {PRANCHAS_SITE.map(P => (
            <div key={P.id} className="grid items-center" style={{ gridTemplateColumns: "370px 1fr", columnGap: 36 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${ACERVO_QUADRO}${P.vars[0].id}_16x9.jpg`} alt="" style={{ width: 370, height: 208, objectFit: "cover", display: "block" }} />
              <div>
                <p style={{ fontSize: 26 }}>{P.nome}</p>
                <p style={{ marginTop: 6, fontSize: 21, fontWeight: 300, lineHeight: 1.35, opacity: 0.8 }}>{PRANCHA_SOBRE[P.id]}</p>
                <p style={{ marginTop: 10, fontSize: 18, fontWeight: 300, opacity: 0.55 }}>{P.vars.map(V => V.nome).join(" · ")}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Pagina>
  ),
  /* 24 · dois assuntos, lado a lado: a textura (com o gerador) e os grafismos da matriz; uma legenda para cada */
  "24": () => (
    <Pagina n="24">
      <div className="grid h-full content-start" style={{ gridTemplateColumns: "1fr 1fr", columnGap: 96 }}>
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={TEXTURAS[1]} alt="Textura feita no Laboratório" style={{ width: "100%", height: 400, objectFit: "cover", display: "block" }} />
          <Leg t="As texturas">O grafismo da marca: a matéria da sala em relevo, desfeita em pontos e luz. O gerador faz uma nova a cada vez, parecida com o modelo escolhido, sem repetir. As cores da luz entram só como detalhe.</Leg>
        </div>
        <div>
          <div className="flex items-center justify-between" style={{ height: 400, gap: 40 }}>
            {GRAFISMOS.map(([f, n]) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={f} src={`${GRAF}${f}_branco.svg`} alt={n} style={{ display: "block", width: f === "diagonal-45" ? "22%" : "36%", height: "auto", opacity: 0.75 }} />
            ))}
          </div>
          <Leg t="Os grafismos da matriz">A grade da parede, 32 × 17 quadrados; a diagonal de 45°; a sala em perspectiva, com a logo no ponto de fuga. Em fio fino, na cor da logo, e nunca dentro da área de proteção.</Leg>
        </div>
      </div>
    </Pagina>
  ),
  /* 25 · a direção de imagem: em cima, a ideia e as regras; embaixo, a foto e a cena, lado a lado, nas três fotos de Carol Cerejo */
  "25": () => (
    <Pagina n="25">
      <div className="flex h-full flex-col justify-between">
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", columnGap: 96 }}>
          <div>
            <Frase tam={40}>Toda imagem passa pela matéria.</Frase>
            <p style={{ ...P_GRANDE, marginTop: 18 }}>Nenhuma foto entra crua: cada foto da sala vira uma cena, a matéria em fios e luz. Abaixo, o mesmo modelo em três fotos de Carol Cerejo.</p>
          </div>
          <Regras colunas="180px 1fr" tam={19} linhas={REGRAS_IMAGEM.filter(([a]) => ["De onde vem", "Escura ou clara", "Não usar"].includes(a))} />
        </div>
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr 1fr", columnGap: 40 }}>
          {RECEITA_IMAGEM.map(R => (
            <div key={R.id}>
              <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", columnGap: 8 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={fotoDe(R)} alt={`${R.foto}, foto de Carol Cerejo`} style={{ width: "100%", aspectRatio: "3 / 2", objectFit: "cover", display: "block" }} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cenaDe(R)} alt={`A cena do ${R.foto}`} style={{ width: "100%", aspectRatio: "3 / 2", objectFit: "cover", display: "block" }} />
              </div>
              <Leg t={R.foto}>A foto e a cena, com fios em {R.tom}.</Leg>
            </div>
          ))}
        </div>
      </div>
    </Pagina>
  ),
  /* 26 · em cima, o key visual com as duas expressões e as regras; embaixo, a logo sobre a primeira entrega (09/12, como no site) */
  "26": () => (
    <Pagina n="26">
      <div className="flex h-full flex-col justify-between">
        <div className="grid" style={{ gridTemplateColumns: "auto 1fr", columnGap: 72 }}>
          <div className="flex items-end" style={{ gap: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${KV_SITE.quadro}16x9.jpg`} alt="Key visual, 16:9" style={{ width: 640, height: 360, objectFit: "cover", display: "block" }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${KV_SITE.quadro}9x16.jpg`} alt="Key visual, 9:16" style={{ width: 202, height: 360, objectFit: "cover", display: "block" }} />
          </div>
          <div className="flex flex-col justify-between">
            <Frase tam={40}>A logo é a peça; a matéria, o fundo.</Frase>
            <Regras colunas="150px 1fr" tam={18} linhas={REGRAS_KV_SITE.filter(([a]) => a !== "A informação")} />
          </div>
        </div>
        <div className="grid items-end" style={{ gridTemplateColumns: "auto 1fr", columnGap: 72, borderTop: FIO, paddingTop: 24 }}>
          <div className="flex items-end" style={{ gap: 12 }}>
            {APLICACAO_SITE.primeira.map(([src, prop, nome]) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={`${src}.jpg`} alt={nome} style={{ height: 150, width: Math.round(150 * prop), objectFit: "cover", display: "block" }} />
            ))}
          </div>
          <Leg t="A logo sobre a primeira entrega" estilo={{ marginTop: 0 }}>A logo atravessa a imagem num movimento só, em branco, sobre as fotos da primeira entrega. A imagem fica parada e a câmera desliza devagar sobre ela.</Leg>
        </div>
      </div>
    </Pagina>
  ),
  /* 27 · o painel 32K: as peças da parede, chapadas (sem o desenho da sala), e as medidas */
  "27": () => (
    <Pagina n="27">
      <div className="flex h-full flex-col justify-between">
        <div className="flex justify-between">
          {[[`${KV_SITE.quadro}32x17.jpg`, "O key visual", "A imagem da primeira entrega e a textura, uma depois da outra; a logo grande e a informação no pé."],
            [`${APQ}escada-cal_32x17.jpg`, "A Assinatura", "A cena clara da Escada; a logo preta atravessa a parede num movimento só."]].map(([src, t, d]) => (
            <div key={t} style={{ width: 760 }}><Foto src={src} w={760} h={404} /><Leg t={t}>{d}</Leg></div>
          ))}
        </div>
        <div className="grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", columnGap: 32, borderTop: FIO }}>
          {[["A parede", "15,36 × 8,16 m: 32 × 17 quadrados de LED de 48 cm."],
            ["O grid", "O da tela horizontal; cada campo junta dois quadrados: 96 cm."],
            ["A logo", "Grande quando é a peça, com 9,6 m de largura."],
            ["O movimento", "Em laço, sempre terminando na logo inteira."]].map(([t, d]) => <Leg key={t} t={t}>{d}</Leg>)}
        </div>
      </div>
    </Pagina>
  ),
  /* 28 · OOH digital: as peças, sem aparelho nem moldura */
  "28": () => (
    <Pagina n="28">
      <div className="flex h-full items-start justify-between">
        {[[`${KV_SITE.quadro}9x16.jpg`, 292, "Totem", "O key visual na tela vertical. A logo no pé, longe das bordas."],
          [`${G18}comp-tela.jpg`, 924, "Tela de rua", "A tela de evento do grid: a imagem cheia, a logo e a informação embaixo."],
          [`${APQ}led-cal_9x16.jpg`, 292, "Totem claro", "A Assinatura sobre a Sala de LED clara."]].map(([src, w, t, d]) => (
          <div key={t as string} style={{ width: w as number }}><Foto src={src as string} w={w as number} h={520} /><Leg t={t as string}>{d}</Leg></div>
        ))}
      </div>
    </Pagina>
  ),
  /* 29 · as redes: os posts, os Reels e os Stories, todos claros (o grid do perfil ainda não está pronto, 09/12) */
  "29": () => (
    <Pagina n="29">
      <div className="flex h-full items-start justify-between">
        <div style={{ width: 1056 }}>
          <div className="flex" style={{ gap: 24 }}>
            {["escada-cimento", "led-cal", "escada-cal"].map(c => <Foto key={c} src={`${APQ}${c}_4x5.jpg`} w={336} h={420} />)}
          </div>
          <Leg t="Os posts">A cena clara e a logo preta, que atravessa a parede num movimento só. No Instagram, nunca o fundo preto.</Leg>
        </div>
        <div style={{ width: 236 }}><Foto src={`${APQ}led-cal_9x16.jpg`} w={236} h={420} /><Leg t="Reels">Inteiros na versão clara, com o movimento da logo.</Leg></div>
        <div style={{ width: 236 }}><Foto src={`${G18}comp-story.jpg`} w={236} h={420} /><Leg t="Stories">A informação longe do alto e do pé, onde o aplicativo põe os botões.</Leg></div>
      </div>
    </Pagina>
  ),
  /* 30 · o conjunto: as peças do sistema, com a imagem e as texturas, da parede ao post */
  "30": () => {
    const fila1: [string, number][] = [[`${KV_SITE.quadro}32x17.jpg`, 32 / 17], [`${G18}comp-tela.jpg`, 16 / 9], [`${KV_SITE.quadro}9x16.jpg`, 9 / 16], [`${APQ}led-cal_9x16.jpg`, 9 / 16], [`${G18}comp-story.jpg`, 9 / 16]];
    const fila2: [string, number][] = ["comp-sobre", "comp-emcima", "comp-programacao", "comp-tipo", "comp-comunicado"].map(c => [`${G18}${c}.jpg`, 0.8] as [string, number]).concat([[`${APQ}escada-cimento_4x5.jpg`, 0.8], [`${APQ}escada-cal_4x5.jpg`, 0.8]]);
    const fila = (ps: [string, number][], h: number) => (
      <div className="flex justify-between">{ps.map(([src, r]) => <Foto key={src} src={src} w={Math.round(h * r)} h={h} />)}</div>
    );
    return (
      <Pagina n="30">
        <div className="flex h-full flex-col justify-between">{fila(fila1, 290)}{fila(fila2, 290)}</div>
      </Pagina>
    );
  },
  /* 31 · arquivos e créditos */
  "31": () => (
    <Pagina n="31">
      <div className="grid h-full" style={{ gridTemplateColumns: "1.7fr 1fr", columnGap: 96 }}>
        <Regras colunas="220px 1fr" tam={16} linhas={[...PACOTE, ["O gerador", FERRAMENTAS_SITE.replace("https://", "")]]} />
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
