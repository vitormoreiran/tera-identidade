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
import { PASSOS, REGRAS } from "./telas-grid";
import { REGRAS_GRAFISMO } from "./telas-aplicacao";
import { SECOES, paginasDe } from "@/lib/sistema/itens";
import { POSSIBILIDADE_PALETTE } from "@/components/deck/blocos";
import { CAPITULOS } from "@/lib/defesa-conteudo";
import PECAS from "@/lib/sistema/pecas-oficiais.json";
import { ACONTECIMENTOS, CREDITOS, LUZES, MATERIA, NOTA_CMYK, PACOTE } from "@/lib/sistema/livro-dados";

const PDF = "/sistema/pdf/", LOGO = "/brand/oficial/tera-bradesco_logo_", PEC = "/sistema/oficial/pecas/";
const COMP = "/sistema/oficial/composicoes/tera-bradesco_composicao_", GRAF = "/sistema/oficial/grafismos/tera-bradesco_grafismo_";
const KIT = "/fonts/tera-fontes.css";
const VOZ = '"Gantari", "Wix Madefor Text", system-ui, sans-serif', INFO = '"Wix Madefor Text", system-ui, sans-serif', TERA = '"Tera VF"';
const LARG = 1920 - 2 * MX, TOPO = 300, ALT = 650;          // a área útil: 1664 × 650, de 300 a 950
const FIO = "1px solid rgba(127,127,127,.32)";
const LUZ_H = "linear-gradient(90deg, #DC9CB9, #B6C08F)";
/* os acontecimentos: o gradiente Luz da Entrega 2, na ordem em que foi mostrado */
const ACONTECE_H = "linear-gradient(90deg, #EE2F58 0%, #46A2B7 38%, #FFAE0D 72%, #F93406 100%)";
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

const MOVIMENTOS: [string, string, string][] = [
  ["barra-de-luz", "Barra de luz · 13,7 s", "Para a sala e as telas em espera. A luz dá a volta nas paredes, apaga e acende a logo, que não sai do lugar."],
  ["aparecimento", "Aparecimento · 3,6 s", "Para abrir e fechar vídeos. As letras se abrem no próprio lugar, na ordem da leitura."],
  ["acento-abre", "Acento · Abre · 10,6 s", "Para passar de um conteúdo a outro. O acento cresce, sem mudar de forma, até virar a página seguinte."],
];

/* p. 23 · as animações da sala, com os quadros parados de cada uma (scripts/movimento-sala) */
const SALA_MOV: [string, string, string][] = [
  ["planta-em-volume", "Planta · 19,6 s", "As telas se abrem e voltam a ser sala; a imagem seguinte sobe em colunas. Também plana, aberta como no papel."],
  ["friso", "Friso · 15 s", "Uma frase por vez no fundo. Na troca, sai pela esquerda e a seguinte chega pela direita, dobrando a quina."],
  ["letreiro", "Letreiro · 20,3 s", "De dentro da sala, uma frase grande corre pelas três paredes, por cima da imagem."],
  ["maquete", "Maquete · 23,3 s", "A sala vista de fora. A câmera entra até a parede encher o quadro; a maquete gira para a seguinte."],
];
const REGRAS_MOV = [
  ["O conteúdo", "anda nos quadrados: a imagem entra em colunas, a frase para sempre no mesmo lugar do grid"],
  ["A sala", "dobra e desdobra: as telas abrem como no papel e voltam a ser sala"],
  ["A câmera", "muda a vista: de frente, de dentro ou de fora, como maquete"],
  ["A logo", "assina de frente, inteira; na sala pode andar pelas paredes, sempre inteira e sem distorção"],
  ["Os formatos", "16:9, 9:16, 4:5 e 1:1, em ciclo e sem som"],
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
        {MOVIMENTOS.map(([id, nome, sobre]) => (
          <div key={id} className="grid items-center" style={{ gridTemplateColumns: "330px repeat(4, 1fr)", columnGap: 12 }}>
            <div style={{ paddingRight: 28 }}>
              <p style={{ fontSize: 21 }}>{nome}</p>
              <p style={{ marginTop: 6, fontSize: 16, fontWeight: 300, lineHeight: 1.4, opacity: 0.7 }}>{sobre}</p>
            </div>
            {[1, 2, 3, 4].map(k => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={k} src={`${PDF}mov-${id}-${k}.jpg`} alt="" style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block", outline: "1px solid rgba(247,247,245,.1)" }} />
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
          ["A voz", "Gantari", <span key="m" style={{ fontFamily: VOZ, fontWeight: 500, fontSize: 54, lineHeight: 1.15 }}>Nome do<br />espetáculo</span>, "O que a peça diz: o título, o nome do artista, do espetáculo, da sala. Em caixa baixa, com a inicial maiúscula."],
          ["A informação", "Wix Madefor Text", <span key="i" style={{ fontFamily: INFO, fontSize: 50, lineHeight: 1.2 }}>Seg, 14h<br />às 20h</span>, "Onde, quando, como: o serviço, as datas, os horários, os rótulos, os créditos."]] as [string, string, React.ReactNode, string][]).map(([p, nome, amostra, uso]) => (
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
  /* 14 · a Gantari e a Wix Madefor Text, em uso */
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
            ["2", "O título", "Gantari, em caixa baixa: 2u na programação, 3u no evento, 4u sobre a imagem e no comunicado, 6u quando a peça é só tipografia."],
            ["3", "O peso", "Medium até 3u, Regular acima: quanto maior, mais leve. Entrelinha de 1½ da altura da maiúscula."],
            ["4", "A data", "Wix Madefor Text, 1u, a 3u do título. Números com ponto: 20.12.2026 · 20h."],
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
      <div className="grid h-full" style={{ gridTemplateRows: "1fr 150px auto", rowGap: 28 }}>
        <div className="grid" style={{ gridTemplateColumns: "repeat(6, 1fr)" }}>
          {POSSIBILIDADE_PALETTE.map(c => (
            <div key={c.name} className="flex flex-col justify-end" style={{ background: c.hex, color: c.text === "text-preto" ? PRETO : BRANCO, padding: 22, outline: c.hex === "#0A0A0A" ? "1px solid rgba(247,247,245,.16)" : undefined }}>
              <p style={{ fontSize: 22, fontWeight: 300 }}>{c.name}</p>
              <p style={{ ...rotuloEstilo(12), opacity: 0.7, marginTop: 6 }}>{c.role} · {c.hex}</p>
            </div>
          ))}
        </div>
        <div className="grid" style={{ gridTemplateColumns: "2fr 1fr", columnGap: 20 }}>
          <div className="flex flex-col justify-end" style={{ background: LUZ_H, color: PRETO, padding: 22 }}>
            <p style={{ fontSize: 22, fontWeight: 300 }}>Luz</p>
            <p style={{ ...rotuloEstilo(12), opacity: 0.85, marginTop: 6 }}>{LUZES.map(l => `${l[0]} ${l[1]}`).join(" · ")}</p>
          </div>
          <div className="flex flex-col justify-end" style={{ background: ACONTECE_H, color: PRETO, padding: 22 }}>
            <p style={{ fontSize: 22, fontWeight: 300 }}>Acontecimentos</p>
            <p style={{ ...rotuloEstilo(11), opacity: 0.85, marginTop: 6, lineHeight: 1.6 }}>{ACONTECIMENTOS.map(l => l[1]).join(" · ")}</p>
          </div>
        </div>
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr 1fr", columnGap: 40 }}>
          <Texto><b style={{ fontWeight: 500 }}>Matéria</b> é a base e domina: o fundo, a logo, os campos e o texto.</Texto>
          <Texto><b style={{ fontWeight: 500 }}>Luz</b> são dois tons, o rosa e o verde, na imagem e nas telas; nunca na logo. Sobre eles, o texto é preto.</Texto>
          <Texto><b style={{ fontWeight: 500 }}>Acontecimentos</b> são as cores que a luz faz quando encontra a matéria: a interferência, a irradiação. Aparecem na imagem, como detalhe; nunca predominam, nunca na logo nem no texto.</Texto>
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
        {[...MATERIA.map(c => [c.hex, `${c.name} · ${c.role.toLowerCase()}`, c.hex, c.rgb, c.cmyk]), ...LUZES.map(([nome, hex, rgb, cmyk]) => [hex, `${nome} · luz`, hex, rgb, cmyk]), ...ACONTECIMENTOS.map(([nome, hex, rgb, cmyk]) => [hex, `${nome} · acontecimento`, hex, rgb, cmyk])].map(([cor, nome, hex, rgb, cmyk]) => (
          <div key={nome} className="grid items-center" style={{ gridTemplateColumns: "60px 1.4fr 1fr 1.3fr 1.3fr", columnGap: 20, borderTop: FIO, padding: "7px 0" }}>
            <span style={{ width: 28, height: 28, background: cor, outline: "1px solid rgba(247,247,245,.2)" }} />
            <span style={{ fontSize: 19 }}>{nome}</span>
            <span style={{ fontSize: 19, fontWeight: 300 }}>{hex}</span>
            <span style={{ fontSize: 19, fontWeight: 300 }}>{rgb}</span>
            <span style={{ fontSize: 19, fontWeight: 300 }}>{cmyk}</span>
          </div>
        ))}
      </div>
      <Texto estilo={{ marginTop: 20 }}>{NOTA_CMYK}</Texto>
    </Pagina>
  ),
  /* 18 · a matriz: as três figuras e o fecho */
  "18": () => (
    <Pagina n="18">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1fr 1fr", columnGap: 40, gridTemplateRows: "1fr auto" }}>
        {[["056f", "Toda superfície da sala é uma grade de quadrados.", CAPITULOS[0].legendas[0]],
          ["058f", "A sala inteira converge para um ponto.", CAPITULOS[1].legendas[0]],
          ["060f", "Numa grade 1:1, o 45° é o que dá profundidade.", CAPITULOS[2].legendas[0].replace(" em vermelho", "")]].map(([n, f, l]) => (
          <div key={n} className="flex flex-col">
            <Frase tam={30} estilo={{ minHeight: 72 }}>{f}</Frase>
            <Img src={`${PDF}${n}.jpg`} h={300} estilo={{ marginTop: 24, alignItems: "center" }} />
            <Texto estilo={{ marginTop: 18, fontSize: 17 }}>{l}</Texto>
          </div>
        ))}
        <p className="tera-voz" style={{ gridColumn: "1 / 4", marginTop: 30, fontSize: 30, fontWeight: 300 }}>O quadrado dá a regra. A diagonal dá a exceção.</p>
      </div>
    </Pagina>
  ),
  /* 19 · a construção de uma peça: os nove passos, grandes */
  "19": () => (
    <Pagina n="19">
      <div className="grid h-full content-between" style={{ gridTemplateColumns: "repeat(5, 1fr)", columnGap: 24 }}>
        {PASSOS.map(([t, m], i) => (
          <div key={t}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/sistema/oficial/construcao/passo-${String(i + 1).padStart(2, "0")}.jpg`} alt={t} style={{ height: 262, display: "block" }} />
            <p style={{ marginTop: 8, fontSize: 17 }}><span style={{ opacity: 0.45, marginRight: 8 }}>{i + 1}</span>{t}<span style={{ opacity: 0.55 }}>{m ? ` · ${m}` : ""}</span></p>
          </div>
        ))}
        <div className="flex flex-col justify-end">
          <Texto>Uma peça montada passo a passo: o módulo, a margem e os campos; depois as partes, de baixo para cima, cada uma a uma medida da anterior. A imagem fica com o que sobra e para numa linha do grid.</Texto>
        </div>
      </div>
    </Pagina>
  ),
  /* 20 · as regras do grid */
  "20": () => (
    <Pagina n="20">
      <div className="grid h-full" style={{ gridTemplateColumns: "0.8fr 1.6fr", columnGap: 96 }}>
        <div className="flex flex-col justify-between">
          <Frase tam={44}>O lado menor de qualquer peça tem <Sub>54 módulos</Sub>.</Frase>
          <Texto>Num post de 1080 px, u vale 20 px e o Téra tem 120 px; num cartaz de 1000 mm, u vale 18,5 mm.</Texto>
        </div>
        <Regras colunas="130px 210px 1fr" tam={18} linhas={REGRAS} />
      </div>
    </Pagina>
  ),
  /* 21 · os formatos: o grid em cada um */
  "21": () => {
    const f = (prefixo: string) => PS.find(p => p.c === "formatos" && p.a.startsWith(prefixo))!;
    const Formato = ({ p, h }: { p: Peca; h: number }) => (
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${PEC}${p.a}`} alt={p.t} style={{ height: h, display: "block" }} />
        <p style={{ marginTop: 8, fontSize: 17 }}>{p.t}<span style={{ opacity: 0.55 }}> · {p.s.split(" · ").pop()}</span></p>
      </div>
    );
    return (
      <Pagina n="21">
        <div className="flex h-full flex-col justify-between">
          <div className="flex items-end justify-between">
            <div className="flex items-end" style={{ gap: 24 }}>{["01-", "02-", "03-", "06-"].map(x => <Formato key={x} p={f(x)} h={380} />)}</div>
            <div className="flex flex-col" style={{ gap: 18 }}>{["04-", "05-"].map(x => <Formato key={x} p={f(x)} h={170} />)}</div>
          </div>
          <Frase tam={34}>Margem de 3u e, por dentro, campos de 6u: a altura do Téra. Só campos inteiros, contados de baixo e da esquerda: no lado menor, sempre 8. O que sobra vira margem.</Frase>
        </div>
      </Pagina>
    );
  },
  /* 22 · as composições: os quatro arranjos */
  "22": () => {
    const NOMES = [["poster", "4-5", "Sobre a imagem", "A imagem cheia, com véu no pé; a logo no alto, o título de 4u e o serviço embaixo."], ["evento", "4-5", "Evento", "A imagem em cima; a logo, o título de 3u, a data e o serviço, montados de baixo para cima."],
      ["tipografia", "4-5", "Tipografia", "Sem imagem: a logo no alto e o título de 6u embaixo, com uma linha de texto."], ["comunicado", "a-1-2", "Comunicado", "Uma faixa de imagem, o título de 4u e o texto: rótulo em 2 campos, texto em 6."],
      ["programacao", "4-5", "Programação", "Uma linha a cada campo e meio: o dia em 2 campos, o nome de 2u no resto."], ["assinatura", "4-5", "Assinatura", "Só a logo, com o Téra de 12u, no centro."]];
    return (
      <Pagina n="22">
        {/* as seis com a mesma altura: a coluna acompanha a proporção da peça */}
        <div className="grid h-full content-center" style={{ gridTemplateColumns: NOMES.map(x => x[1] === "4-5" ? ".8fr" : ".7073fr").join(" "), columnGap: 24 }}>
          {NOMES.map(([a, f, t, d]) => (
            <div key={t}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${PEC}composicao-${a}-${f}.jpg`} alt={t} style={{ width: "100%", display: "block", outline: "1px solid rgba(247,247,245,.16)" }} />
              <Leg t={t}>{d}</Leg>
            </div>
          ))}
        </div>
      </Pagina>
    );
  },
  /* 23 · o movimento na sala: as regras e as quatro animações */
  "23": () => (
    <Pagina n="23">
      <div className="grid h-full" style={{ gridTemplateColumns: "400px 1fr", columnGap: 56 }}>
        <div className="flex flex-col justify-between">
          <Frase tam={40}>A sala é o lugar do movimento.</Frase>
          <Regras colunas="120px 1fr" tam={17} linhas={REGRAS_MOV} />
        </div>
        <div className="flex h-full flex-col justify-between">
          {SALA_MOV.map(([id, nome, sobre]) => (
            <div key={id} className="grid items-center" style={{ gridTemplateColumns: "250px repeat(4, 1fr)", columnGap: 12 }}>
              <div style={{ paddingRight: 20 }}>
                <p style={{ fontSize: 19 }}>{nome}</p>
                <p style={{ marginTop: 4, fontSize: 16, fontWeight: 300, lineHeight: 1.35, opacity: 0.7 }}>{sobre}</p>
              </div>
              {[1, 2, 3, 4].map(k => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={k} src={`${PDF}mov-${id}-${k}.jpg`} alt="" style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block" }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </Pagina>
  ),
  /* 24 · os grafismos e as regras */
  "24": () => (
    <Pagina n="24">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1fr 1fr", columnGap: 32, gridTemplateRows: "auto 1fr" }}>
        {[["grade", "A grade"], ["diagonal-45", "A diagonal"], ["sala", "A sala"]].map(([g, t]) => (
          <div key={g}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${GRAF}${g}_branco.svg`} alt={t} style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "contain", background: "#111110", display: "block" }} />
            <Leg t={t} />
          </div>
        ))}
        <div style={{ gridColumn: "1 / 4", alignSelf: "end" }}>
          <Regras colunas="180px 190px 1fr" tam={17} linhas={REGRAS_GRAFISMO} />
        </div>
      </div>
    </Pagina>
  ),
  /* 25 · a direção de imagem */
  "25": () => (
    <Pagina n="25">
      <div className="grid h-full" style={{ gridTemplateColumns: "1fr 1.1fr", columnGap: 64 }}>
        <div className="flex flex-col justify-between">
          <Frase tam={44}>O sistema não escolhe a imagem: abre lugar para ela.</Frase>
          <Regras colunas="150px 1fr" tam={17} linhas={[
            ["O que entra", "a sala e a obra: a arquitetura do subsolo e o que acontece dentro dela"],
            ["A cor", "vem da obra e da luz da sala; nas peças de serviço, a sala em preto e branco deixa a cor para o evento"],
            ["Sob o texto", "um véu de preto, do pé para cima, para a logo e o título em branco"],
            ["Na peça", "a imagem cheia ou no alto, cortada para cobrir o campo, sem bordas nem molduras"],
            ["Créditos", "sempre junto da imagem"]]} />
        </div>
        <Img src={`${PDF}083.jpg`} h={ALT} estilo={{ alignItems: "center" }} />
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
          <Leg t="A logo acesa na parede">A sala vista de um ponto só e a Tela 1 acesa no fundo, onde as arestas se encontram. A parede leva a luz da paleta e a logo branca.</Leg>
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
      <div className="grid h-full" style={{ gridTemplateColumns: "1.5fr 1fr", columnGap: 48 }}>
        <div className="flex flex-col justify-end">
          <Img src={`${PDF}092f.jpg`} h={520} />
          <Leg t="9:16">O movimento da logo abre ou fecha a sequência; no story de evento, a informação fica entre as faixas que a interface cobre (14% em cima, 35% embaixo).</Leg>
        </div>
        <div className="flex flex-col justify-end">
          <Img src={`${PDF}093f.jpg`} h={520} />
          <Leg t="4:5">A peça do grid no carrossel; animado, o movimento da logo em 1080 × 1350.</Leg>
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
