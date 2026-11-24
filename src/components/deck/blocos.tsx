"use client";

/* Os blocos de layout do deck das Entregas 1 e 2. Saíram de
   src/app/apresentacao/page.tsx para que as mesmas peças apareçam na
   apresentação e nas áreas do sistema da marca. */

import { useEffect, useRef, useState } from "react";
import { EditableImage, EditOverlay } from "@/components/editable";
import { DynamicFrameLayout } from "@/components/ui/dynamic-frame-layout";
import { makeFrames } from "@/components/media-frames";
import { SHELL, SECTION, LABEL } from "@/lib/deck";

export const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const LOWER = "abcdefghijklmnopqrstuvwxyz";
export const NUMS = "0123456789";
export const SYM = ".,:;!?@#%&/()[]{}+-=*";

// Cores de matéria  -  variáveis (03 a 14). HEX derivado do RGB fornecido.
export const MATERIAL = [
  { code: "03", name: "Azul Mineral", hex: "#3A8EAD", rgb: "58 / 142 / 173", cmyk: "66 / 18 / 0 / 32", pantone: "7704 C", tag: "profundidade / mineral / atmosfera", note: "Minerais, profundidade, água e atmosfera. Grande capacidade de expansão no LED." },
  { code: "04", name: "Ciano", hex: "#4BC3CE", rgb: "75 / 195 / 206", cmyk: "64 / 5 / 0 / 19", pantone: "3115 C", tag: "expansão / transparência / luz", note: "Extensão luminosa do universo mineral. Funciona bem no digital e imersivo." },
  { code: "05", name: "Verde Profundo", hex: "#5B9070", rgb: "91 / 144 / 112", cmyk: "37 / 0 / 22 / 44", pantone: "7736 C", tag: "regeneração / crescimento / matéria viva", note: "A dimensão orgânica como outro estado do sistema, não como natureza literal." },
  { code: "06", name: "Enxofre", hex: "#D7B52F", rgb: "215 / 181 / 47", cmyk: "0 / 16 / 78 / 16", pantone: "7754 C", tag: "energia / concentração / mineral", note: "Universo mineral e sulfúrico. Uma das cores de maior luminosidade." },
  { code: "07", name: "Âmbar", hex: "#DE8530", rgb: "222 / 133 / 48", cmyk: "0 / 40 / 78 / 13", pantone: "7572 C", tag: "calor / pressão / transformação", note: "Passagem entre o amarelo do enxofre e o vermelho do óxido." },
  { code: "08", name: "Óxido", hex: "#D65B43", rgb: "214 / 91 / 67", cmyk: "0 / 57 / 69 / 16", pantone: "7416 C", tag: "reação / oxidação / transformação", note: "A matéria depois de transformada. Substitui o marrom como terra literal." },
  { code: "09", name: "Violeta", hex: "#9069B8", rgb: "144 / 105 / 184", cmyk: "22 / 43 / 0 / 28", pantone: "7676 C", tag: "cristalização / espectro / concentração", note: "Cristalização e espectro. Afasta a identidade das cores literais da terra." },
  { code: "10", name: "Metal", hex: "#BFC2BE", rgb: "191 / 194 / 190", cmyk: "2 / 0 / 2 / 24", pantone: "Cool Gray 2 C", tag: "metal / reflexo / superfície", note: "Superfície, reflexo e materialidade industrial, sem estética cibernética." },
];

/* ---------------------------------------------------------------- */
/* Blocos de layout                                                 */
/* ---------------------------------------------------------------- */

export function Logo({
  className = "",
  invert = false,
}: {
  className?: string;
  invert?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/tera-logo.svg"
      alt="TÉRA"
      className={`inline-block h-auto ${invert ? "invert" : ""} ${className}`}
    />
  );
}

// Board da Entrega 02. É o PathDivider montado com outros dados: mídia em tela
// cheia + véu `bg-preto/65` + a palavra em `display-xl` por cima, no z-[5]. Por
// isso o nome sobrevive ao preenchimento  -  é assim que as capas de Matéria e
// Luz funcionam. O rótulo centrado em cima vem do TopicDivider; enquanto o board
// está vazio a "palavra" é o número, que é como ele é chamado ("edita o 11").
export function BlankBoard({ num, name }: { num: string; name?: string }) {
  return (
    <section className="relative grid h-screen w-full place-content-center overflow-hidden border-t border-white/10 bg-preto">
      <div className="absolute inset-0 overflow-hidden">
        <EditableImage
          group="images"
          id={`entrega2-${num}`}
          defaultSrc="/brand/board-vazio.svg"
          alt={name ? `${name}  -  board ${num}` : `Board ${num}  -  em branco`}
        />
      </div>
      <div className="absolute inset-0 bg-preto/65" />

      <div className="relative z-[5] px-8 text-center">
        {/* Os divisores do deck são de palavra única, e `display-xl` só cabe
            assim. Nome de mais de uma palavra desce para `display-lg`  -  a
            outra escala que o deck já tem  -  em vez de vazar da tela. */}
        <h2
          className={`font-futura ${
            (name ?? num).trim().includes(" ") ? "display-lg" : "display-xl"
          }`}
        >
          {name ?? num}
        </h2>
        <div className="mx-auto mt-10 h-px w-40 bg-white/40" />
      </div>
    </section>
  );
}

// Board de marca da Entrega 02. Mesma casca dos outros boards da entrega
// (tela cheia + rótulo centrado do TopicDivider); no lugar da palavra entra o
// desenho. Sempre `contain`: aqui o assunto é a medida do módulo, e recorte
// mataria o argumento.
export function MarcaBoard({ src, alt }: { src: string; alt: string }) {
  return (
    <section className="relative grid h-screen w-full place-content-center overflow-hidden border-t border-white/10 bg-preto px-8">
      <div className="text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="mx-auto max-h-[58vh] w-[82vw] max-w-[1280px] object-contain"
        />
      </div>
    </section>
  );
}

// Board de tratamentos: a tela dividida em três partes iguais, a mesma marca no
// meio de cada uma. Os três painéis usam UM mecanismo só  -  a marca como
// máscara  -  e mudam apenas o que preenche a letra e o que fica atrás:
//   1 · tinta preta sobre branco   2 · tinta branca sobre preto
//   3 · mídia dentro da letra, sobre o preto do próprio slide
// Máscara em vez de três arquivos coloridos: as cores saem dos tokens do deck
// e o terceiro painel vira um recorte de verdade, não uma imitação.
export function LogoTrioBoard({
  logo,
  razao,
  midiaId,
  midiaSrc,
  nome,
}: {
  logo: string;
  razao: string;
  midiaId: string;
  midiaSrc: string;
  nome: string;
}) {
  const mascara = {
    maskImage: `url(${logo})`,
    WebkitMaskImage: `url(${logo})`,
    maskSize: "contain",
    WebkitMaskSize: "contain",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskPosition: "center",
    aspectRatio: razao,
  } as const;

  return (
    <section className="relative h-screen w-full overflow-hidden border-t border-white/10 bg-preto">
      <div className="flex h-full w-full flex-col md:flex-row">
        <div className="flex flex-1 items-center justify-center bg-branco px-[9%]">
          <div className="w-full bg-preto" style={mascara} />
        </div>

        {/* O terceiro painel também é preto, então sem o fio a divisão entre os
            dois some e o board deixa de ler como três partes. É o mesmo
            `border-white/10` que separa as seções do deck. */}
        <div className="flex flex-1 items-center justify-center border-t border-white/10 bg-preto px-[9%] md:border-l md:border-t-0">
          <div className="w-full bg-branco" style={mascara} />
        </div>

        {/* O fundo aqui é o preto do slide: nada de painel próprio. A mídia
            aparece só dentro da letra, e o slot é editável como os outros. */}
        <div className="relative flex flex-1 items-center justify-center border-t border-white/10 px-[9%] md:border-l md:border-t-0">
          <div className="relative w-full overflow-hidden" style={mascara}>
            <EditableImage
              group="images"
              id={midiaId}
              defaultSrc={midiaSrc}
              alt={`${nome}  -  marca preenchida por mídia`}
            />
          </div>
          {/* fora da máscara: dentro dela a área clicável viraria a letra */}
          <EditOverlay group="images" id={midiaId} />
        </div>
      </div>
    </section>
  );
}

// Board de peças, em galeria justificada. Cada célula recebe a proporção da
// sua peça, então a peça a preenche por inteiro: sem corte e sem preto dentro
// da célula. Numa fileira as alturas são iguais e as larguras proporcionais à
// forma de cada peça  -  é assim que a fileira fecha na largura sem sobra.
//
// O bloco todo recebe a proporção que essas fileiras somam e é encaixado no
// board com `max` nos dois eixos. O navegador então escala o conjunto até
// encostar numa das bordas, mantendo tudo proporcional. Sobra preto de um lado
// só, nunca dentro nem entre as peças.
//
// Antes as células eram frações iguais do board, e uma foto em pé numa célula
// deitada aparecia como uma tira fina cercada de preto  -  parecia faltar
// imagem. A célula é que tem que obedecer à peça, não o contrário.
export type Peca = { id: string; src: string; alt: string; razao: number };

// Teto de dez peças por board: acima disso cada uma fica pequena demais para
// provar coisa alguma, então o excedente vai para o board seguinte.
export const PECAS_POR_BOARD = 10;

export function PecasBoard({
  pecas,
  respiro = false,
}: {
  pecas: Peca[];
  respiro?: boolean;
}) {
  if (pecas.length > PECAS_POR_BOARD) {
    const grupos: Peca[][] = [];
    for (let i = 0; i < pecas.length; i += PECAS_POR_BOARD) {
      grupos.push(pecas.slice(i, i + PECAS_POR_BOARD));
    }
    return (
      <>
        {grupos.map((g) => (
          <PecasBoard key={g[0].id} pecas={g} respiro={respiro} />
        ))}
      </>
    );
  }

  // Quantas fileiras. Fixo em duas, dez peças davam fileiras de soma 6,8 e o
  // bloco saía com proporção 3,4  -  muito mais deitado que a tela, então
  // encolhia até caber na largura e ocupava 28% do board. Com k fileiras a
  // proporção do bloco é (soma total / k) / k, então o k que aproxima o bloco
  // da tela é a raiz de (soma / 1,7). Para dez peças isso dá três fileiras e
  // a ocupação sobe para perto de 85%.
  const somaTotal = pecas.reduce((a, p) => a + p.razao, 0);
  const nLinhas = Math.max(
    1,
    Math.min(pecas.length, Math.round(Math.sqrt(somaTotal / 1.7))),
  );
  // Reparte na ordem dada, fechando cada fileira quando ela chega à soma alvo.
  const alvo = somaTotal / nLinhas;
  const fileiras: Peca[][] = [];
  let atual: Peca[] = [];
  let acumulado = 0;
  pecas.forEach((p, i) => {
    atual.push(p);
    acumulado += p.razao;
    const faltam = pecas.length - i - 1;
    const podeFechar = fileiras.length < nLinhas - 1;
    if (podeFechar && (acumulado >= alvo || faltam <= nLinhas - fileiras.length - 1)) {
      fileiras.push(atual);
      atual = [];
      acumulado = 0;
    }
  });
  if (atual.length > 0) fileiras.push(atual);
  // Fileira de largura 1 tem altura 1/soma-das-proporções.
  const alturas = fileiras.map(
    (f) => 1 / f.reduce((soma, p) => soma + p.razao, 0),
  );
  const somaAlturas = alturas.reduce((a, b) => a + b, 0);
  const blocoRazao = 1 / somaAlturas;

  return (
    <section
      className={`relative flex h-screen w-full items-center justify-center overflow-hidden border-t border-white/10 bg-preto ${
        respiro ? "p-6 md:p-12" : ""
      }`}
    >
      <div
        className={`flex max-h-full max-w-full flex-col ${respiro ? "gap-4 md:gap-6" : ""}`}
        style={{ aspectRatio: blocoRazao, width: "100%" }}
      >
        {fileiras.map((fila, i) => (
          <div
            key={i}
            className={`flex min-h-0 w-full ${respiro ? "gap-4 md:gap-6" : ""}`}
            /* Normalizado: fator de crescimento abaixo de 1 distribui só essa
               fração do espaço livre, e as fileiras encolhiam. Somando 1, o
               espaço é repartido inteiro. */
            style={{ flex: alturas[i] / somaAlturas }}
          >
            {fila.map((p) => (
              <figure
                key={p.id}
                className={`relative min-h-0 min-w-0 overflow-hidden ${
                  p.src === "/brand/board-vazio.svg"
                    ? "border border-white/10"
                    : ""
                }`}
                style={{
                  flex:
                    p.razao / fila.reduce((soma, q) => soma + q.razao, 0),
                }}
              >
                {/* `contain`, sempre. Peça de mockup não pode ser cortada:
                    ela existe para mostrar a aplicação inteira. A célula já
                    vem na proporção da peça, então na prática não sobra preto
                    -  e onde a proporção declarada diferir do arquivo por um
                    décimo, o erro aparece como fio de preto, nunca como corte. */}
                <EditableImage
                  group="images"
                  id={p.id}
                  defaultSrc={p.src}
                  alt={p.alt}
                  fit="contain"
                />
              </figure>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

// Os filmes do Logo 2. Os dois primeiros são o mesmo formato (1972 × 522) e
// dividem a linha de cima em partes iguais  -  mesma largura, mesma altura,
// mesmo vão  -  então saem do mesmo tamanho por construção, e não por ajuste.
// O terceiro fica embaixo e recebe toda a altura que sobra, que é o que o faz
// maior sem precisar de medida arbitrária.
//
// Um respiro só governa tudo: o `p-8` da borda é o mesmo `gap-8` entre os dois
// de cima e entre a linha e o de baixo. É por isso que o espaçamento lê igual
// em qualquer lugar do board.
export function FilmesLogo2() {
  const respiro = "gap-6 md:gap-8";
  return (
    <section
      className={`relative flex h-screen w-full flex-col overflow-hidden border-t border-white/10 bg-preto p-6 md:p-8 ${respiro}`}
    >
      <div className={`flex flex-col md:flex-row ${respiro}`}>
        {[
          { id: "logo2-filme-a", src: "/media/logo2-filme-a.mp4", alt: "TÉRA  -  filme da marca, corte 01" },
          { id: "logo2-filme-b", src: "/media/logo2-filme-b.mp4", alt: "TÉRA  -  filme da marca, corte 02" },
        ].map((f) => (
          <figure
            key={f.id}
            className="relative aspect-[1972/522] flex-1 overflow-hidden"
          >
            <EditableImage
              group="images"
              id={f.id}
              defaultSrc={f.src}
              alt={f.alt}
              fit="contain"
            />
          </figure>
        ))}
      </div>

      <figure className="relative min-h-0 w-full flex-1 overflow-hidden">
        <EditableImage
          group="images"
          id="logo2-filme-c"
          defaultSrc="/media/logo2-filme-c.mp4"
          alt="TÉRA  -  a marca em movimento"
          fit="contain"
        />
      </figure>
    </section>
  );
}

// O manual da marca, embutido inteiro. Sem barra de rolagem própria: o iframe
// entra com a altura completa do manual e é escalado para a largura do board,
// então quem rola é a apresentação  -  a seção se comporta como as outras, só
// que comprida, do mesmo jeito que o board da defesa.
//
// A medida é fixa (1440 × 12448, medido no site) porque o conteúdo é de outro
// domínio e não dá para ler a altura dele. Escalar a partir de uma medida
// conhecida é determinístico; deixar o iframe em 100% de largura faria a altura
// mudar com a tela e cortar o fim do manual.
// O manual é servido por este mesmo projeto, de public/manual — cópia de build
// de theforcex-code/tera-font, com o Poster Lab dentro. Antes ele vinha de um
// deploy separado, o que deixava as duas metades desencontradas: mudar a altura
// aqui exigia publicar lá. A variável ainda permite apontar para outro lugar.
export const MANUAL_URL =
  process.env.NEXT_PUBLIC_MANUAL_URL ?? "/manual/index.html";

export function ManualEmbutido() {
  const LARGURA = 1440;
  const ALTURA = 12448;
  const caixaRef = useRef<HTMLDivElement>(null);
  const [escala, setEscala] = useState(0);
  const [perto, setPerto] = useState(false);

  useEffect(() => {
    const el = caixaRef.current;
    if (!el) return;

    // Nunca acima de 1: ampliar passaria do tamanho em que o manual foi
    // desenhado e faria a seção crescer sem limite  -  numa tela de 1920 ela
    // ia a 20 mil px, dezessete telas de rolagem para um board só.
    const medir = () => setEscala(Math.min(el.clientWidth / LARGURA, 1));
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);

    // O iframe só existe quando o board está por perto. Um documento de outro
    // site com 15 370 px de altura é caro de compor mesmo parado, e mantê-lo
    // vivo durante o deck inteiro era o que mais pesava na rolagem. Duas telas
    // de margem dão tempo de ele carregar antes de aparecer.
    const io = new IntersectionObserver(
      ([e]) => setPerto(e.isIntersecting),
      { rootMargin: "200% 0px" },
    );
    io.observe(el);

    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <section className="relative w-full overflow-hidden border-t border-white/10 bg-preto">
      <div
        ref={caixaRef}
        className="relative mx-auto w-full"
        style={
          escala
            ? { height: ALTURA * escala, maxWidth: LARGURA }
            : { aspectRatio: `${LARGURA} / ${ALTURA}` }
        }
      >
        {perto && (
          <iframe
            src={MANUAL_URL}
            title="Manual Téra  -  construção e versões"
            width={LARGURA}
            height={ALTURA}
            scrolling="no"
            className="absolute left-0 top-0 border-0 bg-preto"
            style={{
              // O `html` do manual é transparente, então quem aparece atrás
              // dele é a tela padrão do iframe  -  branca, a menos que o
              // esquema de cor seja escuro.
              colorScheme: "dark",
              // Sem transform quando a escala é 1: `scale(1)` ainda cria
              // camada de composição, e para um elemento de 15 mil px isso
              // custa caro à toa.
              ...(escala < 1
                ? {
                    transformOrigin: "top left",
                    transform: `scale(${escala})`,
                  }
                : null),
            }}
          />
        )}
      </div>
    </section>
  );
}

// Board das variações: as três lado a lado, em células iguais, sem legenda.
// Célula igual e `contain` dentro dela: as três têm proporções diferentes
// (2,57 / 2,87 / 1,94), então "mesmo tamanho" é a célula  -  igualar a mancha
// exigiria cortar, e peça apresentada não se corta.
export function VariacoesBoard({
  pecas,
}: {
  pecas: {
    id: string;
    src: string;
    alt: string;
    /** Arquivo já em branco não inverte. */
    inverter?: boolean;
  }[];
}) {
  return (
    // `flex` e não `grid place-content-center`: a faixa do grid é dimensionada
    // pelo conteúdo, e aí o `w-full` do SHELL não tem contra o que resolver  -
    // as células flex-1 colapsavam para zero.
    <section className="relative flex h-screen w-full items-center justify-center overflow-hidden border-t border-white/10 bg-preto px-8 py-16">
      <div className={`${SHELL} flex flex-col items-stretch gap-12 md:flex-row md:gap-14`}>
        {pecas.map((p) => (
          <figure key={p.id} className="relative h-[18vh] flex-1 md:h-[26vh]">
            <EditableImage
              group="images"
              id={p.id}
              defaultSrc={p.src}
              alt={p.alt}
              fit="contain"
              invert={p.inverter ?? true}
            />
          </figure>
        ))}
      </div>
    </section>
  );
}


export function SectionHead({
  num,
  kicker,
  title,
  desc,
  center = false,
}: {
  num: string;
  kicker: string;
  title?: string;
  desc?: string;
  center?: boolean;
}) {
  return (
    <header className={`max-w-4xl ${center ? "mx-auto text-center" : ""}`}>
      <div className={`flex items-center gap-4 ${center ? "justify-center" : ""}`}>
        <span className="font-univers text-xs text-branco/40">{num}</span>
        <span className="h-px w-10 bg-white/25" />
        <span className={`${LABEL} text-[11px] text-branco/45`}>{kicker}</span>
      </div>
      {title && (
        <h2 className="mt-6 font-univers text-3xl font-light tracking-tight md:text-5xl">
          {title}
        </h2>
      )}
      {desc && (
        <p
          className={`mt-4 max-w-2xl font-univers text-branco/55 ${
            center ? "mx-auto" : ""
          }`}
        >
          {desc}
        </p>
      )}
    </header>
  );
}

export function Split({
  src,
  alt,
  children,
  reverse = false,
  id,
  video,
  invert = false,
}: {
  src?: string;
  alt: string;
  children: React.ReactNode;
  reverse?: boolean;
  id?: string;
  video?: string;
  invert?: boolean;
}) {
  // Mídia grande e contida (imagem inteira) sobre fundo preto  -  mesma cor do fundo.
  return (
    <section className="relative bg-preto grid min-h-[80vh] w-full border-t border-white/10 md:min-h-screen md:grid-cols-2">
      <figure
        className={`relative flex min-h-[50vh] items-center justify-center overflow-hidden bg-preto p-6 md:min-h-screen md:p-10 ${
          reverse ? "md:order-1" : "md:order-2"
        }`}
      >
        {video ? (
          <video
            src={video}
            autoPlay
            loop
            muted
            playsInline
            className={`max-h-full max-w-full rounded-2xl object-contain ${invert ? "invert" : ""}`}
          />
        ) : id ? (
          <div className="relative h-full w-full">
            <EditableImage
              group="images"
              id={id}
              defaultSrc={src ?? ""}
              alt={alt}
              fit="contain"
              invert={invert}
            />
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            className={`max-h-full max-w-full object-contain ${invert ? "invert" : ""}`}
          />
        )}
      </figure>
      <div
        className={`flex flex-col justify-center bg-preto px-8 py-20 md:px-16 ${
          reverse ? "md:order-2" : "md:order-1"
        }`}
      >
        {children}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */
/* Subcomponentes                                                   */
/* ---------------------------------------------------------------- */

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className={`${LABEL} text-[11px] text-branco/45`}>{children}</p>;
}

// Capa do caminho: tela cheia com a palavra e, opcionalmente, um GIF/vídeo de
// fundo editável (o "GIF de capa" do roteiro) sob um véu escuro.
export function PathDivider({
  num,
  camada,
  name,
  variant,
  subtitle,
  media,
  mediaId,
  mediaZoom = false,
  fontClass,
  grayscale = true,
}: {
  num: string;
  camada: string;
  name: string;
  variant: "dobra" | "quebra";
  subtitle?: string;
  media?: string;
  mediaId?: string;
  mediaZoom?: boolean;
  fontClass?: string;
  /** Matéria é a moldura: P&B. Luz é o que a preenche: cor. */
  grayscale?: boolean;
}) {
  const dobra = variant === "dobra";
  const nameFont = fontClass ?? (dobra ? "font-forma font-extralight" : "font-futura");
  return (
    <section className="relative grid h-screen w-full place-content-center overflow-hidden border-t border-white/10 bg-preto">
      {media && mediaId && (
        <>
          <div className="absolute inset-0 overflow-hidden">
            {media.endsWith(".mp4") ? (
              <video
                src={media}
                autoPlay
                loop
                muted
                playsInline
                className={`h-full w-full object-cover ${grayscale ? "grayscale" : ""}`}
              />
            ) : (
              <EditableImage
                group="images"
                id={mediaId}
                defaultSrc={media}
                alt={`${name}  -  capa`}
                grayscale={grayscale}
                className={mediaZoom ? "scale-125" : ""}
              />
            )}
          </div>
          <div className="absolute inset-0 bg-preto/65" />
        </>
      )}
      <h2 className={`relative z-[5] text-center display-xl ${nameFont}`}>{name}</h2>
    </section>
  );
}

// Board de introdução (tela cheia, só a palavra)  -  como o divisor da Dobra.
export function TopicDivider({
  label,
  name,
  fontClass = "font-futura",
}: {
  label?: string;
  name: string;
  fontClass?: string;
}) {
  return (
    <section className="relative grid h-screen w-full place-content-center bg-preto">
      <div className="text-center">
        {label && (
          <p className={`mb-8 ${LABEL} text-sm text-branco/40`}>{label}</p>
        )}
        <h2 className={`display-xl ${fontClass}`}>{name}</h2>
        <div className="mx-auto mt-10 h-px w-40 bg-white/40" />
      </div>
    </section>
  );
}

// Capítulo de paleta (institucionais + cores de matéria). Renderizado dentro de
// cada caminho  -  mesmo conteúdo cromático, cabeçalho parametrizado pelo caminho.
// Paleta do Caminho 01  -  "Vibração da Matéria" (segue caminho1-04.pdf):
// base cromática reduzida (branco→cinza + preto) + 4 acentos que a luz revela.
// Dados de paleta por caminho (a base institucional White/Black é comum).
export const VIBRACAO_DATA = {
  titleFontClass: "font-forma font-light italic",
  title: "Vibração da Matéria",
  lead: ["Três cores estruturam o sistema.", "A luz revela seus acentos."],
  body: "A identidade trabalha com uma base cromática reduzida, enquanto reflexos, brilhos e interferências introduzem variações pontuais conforme a matéria encontra a luz.",
  materialSrc: "/media/vibracao-materia.png",
  materialAlt: "Matéria em vibração",
  materialAspect: "736 / 981",
  gradientV: "linear-gradient(180deg, #EE2F58 0%, #46A2B7 38%, #FFAE0D 72%, #F93406 100%)",
  gradientH: "linear-gradient(90deg, #EE2F58 0%, #46A2B7 38%, #FFAE0D 72%, #F93406 100%)",
  accentsTitle: "Acentos  -  a luz revela.",
  accentsBody: "Reflexos e interferências pontuais. Podem ser usadas isoladas, combinadas ou transformadas em gradiente  -  a unidade vem do sistema, não da semelhança.",
  accents: [
    { code: "A1", name: "Rosa", hex: "#EE2F58", rgb: "238 / 47 / 88", cmyk: "0 / 80 / 63 / 7", pantone: "a validar", tag: "Brilho", note: "Reflexo intenso  -  ponto de energia sobre a base." },
    { code: "A2", name: "Ciano", hex: "#46A2B7", rgb: "70 / 162 / 183", cmyk: "62 / 12 / 0 / 28", pantone: "a validar", tag: "Reflexo", note: "Frieza mineral  -  luz que atravessa a superfície." },
    { code: "A3", name: "Amarelo", hex: "#FFAE0D", rgb: "255 / 174 / 13", cmyk: "0 / 32 / 95 / 0", pantone: "a validar", tag: "Luz", note: "Calor luminoso  -  incidência direta sobre a matéria." },
    { code: "A4", name: "Vermelho", hex: "#F93406", rgb: "249 / 52 / 6", cmyk: "0 / 79 / 98 / 2", pantone: "a validar", tag: "Calor", note: "Incandescência  -  a matéria no limite térmico." },
  ],
  conceitoTitle: "A estrutura permanece. A matéria muda.",
  conceitoBody: "Branco e Preto garantem continuidade. Os acentos dão a cada obra uma manifestação própria  -  a matéria encontrando a luz.",
};

export const POSSIBILIDADE_PALETTE = [
  { name: "Branco Cal", hex: "#F7F7F5", rgb: "247 / 247 / 245", cmyk: "0 / 0 / 1 / 3", text: "text-preto", role: "Base", weight: "palette-column--base" },
  { name: "Preto Subsolo", hex: "#0A0A0A", rgb: "10 / 10 / 10", cmyk: "0 / 0 / 0 / 96", text: "text-branco", role: "Base", weight: "palette-column--base" },
  { name: "Cinza Cimento", hex: "#B8B5AF", rgb: "184 / 181 / 175", cmyk: "0 / 2 / 5 / 28", text: "text-preto", role: "Acento", weight: "palette-column--accent" },
  { name: "Marrom Terra", hex: "#6E4A30", rgb: "110 / 74 / 48", cmyk: "0 / 33 / 56 / 57", text: "text-branco", role: "Acento", weight: "palette-column--accent" },
  { name: "Aço Corten", hex: "#A54E1F", rgb: "165 / 78 / 31", cmyk: "0 / 53 / 81 / 35", text: "text-branco", role: "Acento", weight: "palette-column--accent" },
  { name: "Ocre Iluminado", hex: "#C7955D", rgb: "199 / 149 / 93", cmyk: "0 / 25 / 53 / 22", text: "text-preto", role: "Acento", weight: "palette-column--accent" },
] as const;

export const POSSIBILIDADE_GRADIENT = "linear-gradient(180deg, #B8B5AF 0%, #6E4A30 34%, #A54E1F 67%, #C7955D 100%)";
export const LUZ_GRADIENT = "linear-gradient(180deg, #EE2F58 0%, #46A2B7 38%, #FFAE0D 72%, #F93406 100%)";

export function LuzPalette() {
  return (
    <section className="palette-screen" aria-label="Paleta Luz">
      <div className="palette-board palette-board--screen">
        <article className="palette-column palette-column--base relative flex min-w-0 flex-col justify-between p-5 sm:p-7 md:p-10 text-preto" style={{ background: "#F5F4F0" }}>
          <div className="flex items-start justify-between gap-3"><span className={`${LABEL} text-[10px] opacity-65`}>01</span><span className={`${LABEL} text-right text-[9px] opacity-65`}>Base</span></div>
          <h3 className="palette-column__name font-inter font-bold not-italic">Branco</h3>
          <div className="palette-column__details font-univers opacity-70">Luz de base</div>
        </article>
        <article className="palette-column palette-column--base relative flex min-w-0 flex-col justify-between p-5 sm:p-7 md:p-10 text-branco" style={{ background: "#11110F" }}>
          <div className="flex items-start justify-between gap-3"><span className={`${LABEL} text-[10px] opacity-65`}>02</span><span className={`${LABEL} text-right text-[9px] opacity-65`}>Base</span></div>
          <h3 className="palette-column__name font-inter font-bold not-italic">Preto</h3>
          <div className="palette-column__details font-univers opacity-70">Campo de contraste</div>
        </article>
        <article className="palette-column palette-column--accent relative flex min-w-0 flex-col justify-between p-5 sm:p-7 md:p-10 text-branco" style={{ background: LUZ_GRADIENT }}>
          <div className="flex items-start justify-between gap-3"><span className={`${LABEL} text-[10px] opacity-65`}>03</span><span className={`${LABEL} text-right text-[9px] opacity-65`}>Gradiente</span></div>
          <h3 className="palette-column__name font-inter font-bold not-italic">Luz</h3>
          <div className="palette-column__details invisible" aria-hidden="true">Campo de contraste</div>
        </article>
      </div>
    </section>
  );
}

export function PaletaPossibilidade() {
  return (
    <section className="palette-screen" aria-label="Paleta Possibilidade">
      <div className="palette-board palette-board--screen">
        {POSSIBILIDADE_PALETTE.map((color, index) => (
          <article
            key={color.name}
            className={`palette-column ${color.weight} relative flex min-w-0 flex-col justify-between p-5 sm:p-7 md:p-10 ${color.text}`}
            style={{ background: color.hex }}
          >
            <div className="flex items-start justify-between gap-3">
              <span className={`${LABEL} text-[10px] opacity-65`}>
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className={`${LABEL} text-right text-[9px] opacity-65`}>
                {color.role}
              </span>
            </div>
            <h3 className="palette-column__name font-inter font-bold not-italic">{color.name}</h3>
            <div className="palette-column__details space-y-1 font-univers opacity-70">
              <p>RGB {color.rgb}</p>
              <p>CMYK {color.cmyk}</p>
            </div>
          </article>
        ))}
        <article
          className="palette-column palette-column--accent palette-column--gradient relative flex min-w-0 flex-col justify-between p-5 sm:p-7 md:p-10 text-branco"
          style={{ background: POSSIBILIDADE_GRADIENT }}
        >
          <div className="flex items-start justify-between gap-3">
            <span className={`${LABEL} text-[10px] opacity-65`}>07</span>
            <span className={`${LABEL} text-right text-[9px] opacity-65`}>Gradiente</span>
          </div>
          <h3 className="palette-column__name font-inter font-bold not-italic">Matéria em variação</h3>
          <div className="palette-column__details font-univers opacity-70">Cinza · Terra · Corten · Ocre</div>
        </article>
      </div>
    </section>
  );
}

// Paleta de um caminho: matéria + gradiente + swatches, base institucional e
// acentos com dados completos. Conteúdo vem de `data` (Vibração / Interferência).
export function PaletaCaminho({
  num,
  path,
  data,
}: {
  num: string;
  path: string;
  data: typeof VIBRACAO_DATA;
}) {
  return (
    <section className={SECTION}>
      <div className={SHELL}>
        <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
          {/* Texto */}
          <div className="max-w-md">
            <SectionHead num={num} kicker={`${path}  -  Paleta`} />
            <h3 className={`mt-8 ${data.titleFontClass} text-3xl leading-tight text-branco md:text-4xl`}>
              {data.title}
            </h3>
            <p className="mt-6 font-univers text-lg leading-snug text-branco/80">
              {data.lead.map((l, i) => (
                <span key={i}>
                  {l}
                  {i < data.lead.length - 1 && <br />}
                </span>
              ))}
            </p>
            <p className="mt-6 font-univers text-base leading-relaxed text-branco/55">
              {data.body}
            </p>
          </div>

          {/* Matéria + base (branco/preto) + gradiente dos acentos + swatches (Screenshot_5) */}
          <div className="flex h-[340px] gap-3 md:h-[460px]">
            <div
              className="h-full shrink-0 overflow-hidden rounded-xl"
              style={{ aspectRatio: data.materialAspect }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.materialSrc}
                alt={data.materialAlt}
                className={`block h-full w-full object-cover ${
                  path === "Possibilidade" ? "scale-[1.035]" : ""
                }`}
              />
            </div>
            <div
              className="flex-[0.7] rounded-xl border border-white/10"
              style={{ background: "linear-gradient(to bottom, #ffffff, #8a8a8a)" }}
              aria-label="Base clara"
            />
            <div
              className="flex-[0.7] rounded-xl border border-white/10"
              style={{ background: "linear-gradient(to bottom, #3a3a3a, #050505)" }}
              aria-label="Base escura"
            />
            <div
              className="flex-[0.7] rounded-xl border border-white/10"
              style={{ background: data.gradientV }}
              aria-label="Gradiente dos acentos"
            />
            <div className="flex flex-[1.15] flex-col gap-3">
              {data.accents.map((a) => (
                <div key={a.hex} className="flex flex-1 items-stretch gap-2">
                  <div
                    className="flex-1 rounded-xl border border-white/10"
                    style={{ background: a.hex }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Acentos  -  gradiente + dados completos por cor */}
        <div className="mt-20">
          <h3 className="font-univers text-2xl font-light tracking-tight md:text-4xl">
            {data.accentsTitle}
          </h3>
          <p className="mt-4 max-w-2xl font-univers text-branco/55">
            {data.accentsBody}
          </p>
          <div
            className="mt-8 h-14 w-full rounded-xl border border-white/10 md:h-16"
            style={{ background: data.gradientH }}
            aria-label="Gradiente dos acentos"
          />
          <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-4">
            {data.accents.map((c) => (
              <MaterialSwatch key={c.code} {...c} />
            ))}
          </div>
        </div>

        {/* Conceito */}
        <div className="mt-20 border-t border-white/10 pt-12">
          <p className={`${LABEL} text-[11px] text-branco/45`}>Conceito</p>
          <p className="mt-4 max-w-2xl font-univers text-2xl font-light leading-snug tracking-tight md:text-3xl">
            {data.conceitoTitle}
          </p>
          <p className="mt-4 max-w-2xl font-univers leading-relaxed text-branco/60">
            {data.conceitoBody}
          </p>
        </div>
      </div>
    </section>
  );
}

export function TypeIntro({
  num,
  path,
  primary,
  secondary,
  principle,
  displayPrimary = false,
  primaryClass,
  bodyClass = "font-univers",
}: {
  num: string;
  path: string;
  primary: string;
  secondary: string;
  principle: string;
  displayPrimary?: boolean;
  primaryClass?: string;
  bodyClass?: string;
}) {
  const pc = primaryClass ?? (displayPrimary ? "font-futura" : "font-univers font-light");
  return (
    <div className="max-w-4xl">
      <SectionHead num={num} kicker={`${path}  -  Tipografia`} />
      <div className="mt-8 flex flex-wrap items-baseline gap-x-8 gap-y-2">
        <span className={`text-3xl md:text-4xl ${pc}`}>{primary}</span>
        <span className="font-univers text-sm text-branco/40">+ {secondary}</span>
      </div>
      <p className={`mt-6 ${bodyClass} text-lg leading-relaxed text-branco/60 md:text-xl`}>
        {principle}
      </p>
    </div>
  );
}

export function RationalePair({
  primary,
  secondary,
  principle,
}: {
  primary: { name: string; text: string; uso: string; bodyClass?: string };
  secondary: { name: string; text: string; uso: string; bodyClass?: string };
  principle?: string;
}) {
  const items = [primary, secondary];
  return (
    <div className="mt-12 max-w-4xl">
      <div className="grid gap-10 md:grid-cols-2">
        {items.map((r) => (
          <div key={r.name}>
            <p className={`${LABEL} text-[11px] text-branco/50`}>{r.name}</p>
            <p className={`mt-3 leading-relaxed text-branco/70 ${r.bodyClass ?? "font-univers"}`}>
              {r.text}
            </p>
            <p className={`mt-3 ${LABEL} text-[10px] text-branco/40`}>Uso · {r.uso}</p>
          </div>
        ))}
      </div>
      {principle && (
        <p className={`mt-10 border-l-2 border-white/20 pl-5 ${LABEL} text-[11px] text-branco/55`}>
          {principle}
        </p>
      )}
    </div>
  );
}

// Alfabeto em pares Aa Bb Cc … (specimen Roboto Flex, como no PDF do Caminho 01).
export const ALPHA_PAIRS =
  "Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz";

// Card de largura da Roboto Flex  -  mesma forma, larguras diferentes (continuidade).
export function RobotoSpecimen({
  variant,
  widthClass,
}: {
  variant: string;
  widthClass: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-7">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <span className={`${widthClass} text-xl leading-none text-branco md:text-2xl`}>
          ROBOTO FLEX
        </span>
        <span className={`${LABEL} text-[10px] text-branco/45`}>{variant}</span>
      </div>
      <p className={`${widthClass} break-words text-base leading-snug text-branco/85 md:text-lg`}>
        {ALPHA_PAIRS}
      </p>
      <p className={`${widthClass} mt-2 text-base tracking-wider text-branco/55 md:text-lg`}>
        {NUMS}
      </p>
    </div>
  );
}

// Card de peso da Inter  -  a mesma base modular em cortes diferentes (Caminho 02).
export function TextSpecimen({
  label,
  styleClass,
}: {
  label: string;
  styleClass: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-7">
      <p className={`${styleClass} mb-4 text-xl leading-none text-branco md:text-2xl`}>
        {label}
      </p>
      <p className={`${styleClass} break-words text-base leading-snug text-branco/85 md:text-lg`}>
        {ALPHA_PAIRS}
      </p>
      <p className={`${styleClass} mt-2 text-base tracking-wider text-branco/55 md:text-lg`}>
        {NUMS}
      </p>
    </div>
  );
}

// Board da tipografia secundária (Futura)  -  mesma estrutura da primária.
// Presente nos dois caminhos: o contraponto geométrico à base.
export function FuturaBoard({ marginClass = "mt-16" }: { marginClass?: string }) {
  return (
    <div className={`${marginClass} grid items-center gap-12 border-t border-white/10 pt-16 md:grid-cols-2 md:gap-16`}>
      <div className="max-w-md">
        <p className={`${LABEL} text-[11px] text-branco/45`}>Secundária</p>
        <h3 className="mt-3 font-futura text-3xl leading-tight text-branco md:text-4xl">
          Futura
        </h3>
        <p className="mt-6 font-univers text-lg leading-snug text-branco/80">
          Geometria abstrata.
        </p>
        <p className="mt-6 font-univers text-base leading-relaxed text-branco/55">
          Entra em títulos, intervenções e momentos de maior impacto  -  o
          contraponto geométrico à base.
        </p>
      </div>
      <div className="flex flex-col gap-6 md:gap-8">
        <TextSpecimen label="FUTURA BOLD" styleClass="font-futura" />
        <TextSpecimen label="FUTURA BOOK" styleClass="font-futura-regular" />
        <TextSpecimen label="FUTURA LIGHT" styleClass="font-futura-light" />
      </div>
    </div>
  );
}

export function TypeSpecimen({
  name,
  role,
  use,
  fontClass,
  display = false,
}: {
  name: string;
  role: string;
  use: string;
  fontClass: string;
  display?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 md:p-12">
      <div className="mb-8 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <span className={`${LABEL} text-xs text-branco`}>{name}</span>
          <span className={`ml-3 ${LABEL} text-[10px] text-branco/45`}>{role}</span>
        </div>
        <p className={`${LABEL} text-[10px] text-branco/45 md:text-right`}>{use}</p>
      </div>
      <div className={`${fontClass} mb-8 leading-none text-branco ${display ? "text-6xl md:text-8xl" : "text-7xl md:text-9xl"}`}>
        Aa
      </div>
      <div className={`${fontClass} space-y-1.5 break-words text-base text-branco/80 md:text-xl`}>
        <p>{UPPER}</p>
        <p>{LOWER}</p>
        <p>
          {NUMS} <span className="text-branco/45">{SYM}</span>
        </p>
      </div>
    </div>
  );
}

export function MediaWall({
  offset,
  grayscale = true,
}: {
  offset: number;
  grayscale?: boolean;
}) {
  return (
    <section className="relative w-full bg-preto">
      {/* full-bleed: grade 5×2 (desktop) / 2×5 (mobile) na altura do viewport */}
      <DynamicFrameLayout
        frames={makeFrames(offset)}
        gapSize={0}
        grayscale={grayscale}
        fullScreen
      />
    </section>
  );
}

// Uma cor de matéria  -  campo de cor + dados (rótulo abaixo, contraste seguro).
export function MaterialSwatch({
  code,
  name,
  hex,
  rgb,
  cmyk,
  pantone,
  tag,
  note,
}: {
  code: string;
  name: string;
  hex: string;
  rgb: string;
  cmyk: string;
  pantone: string;
  tag: string;
  note: string;
}) {
  return (
    <div className="flex flex-col bg-preto">
      <div className="h-28 w-full md:h-32" style={{ background: hex }} />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-univers text-sm text-branco">{name}</span>
          <span className={`${LABEL} text-[10px] text-branco/35`}>{code}</span>
        </div>
        <p className="mt-1 font-univers text-[11px] leading-snug text-branco/50">{tag}</p>
        <dl className="mt-3 space-y-0.5 font-univers text-[10px] text-branco/40">
          <div>{hex}</div>
          <div>RGB {rgb}</div>
          <div>CMYK {cmyk}</div>
          <div>Pantone {pantone}</div>
        </dl>
        {note && (
          <p className="mt-3 font-univers text-[11px] leading-snug text-branco/45">{note}</p>
        )}
      </div>
    </div>
  );
}

