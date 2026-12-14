"use client";

/* As diretrizes de uso e os formatos de cada entrega: o que é cada arquivo,
   quando se usa, em que formato sai e onde fica no pacote. As pastas, os
   formatos e a regra de nomes são os da estrutura da entrega aprovada em
   24/11/2026 (0-briefing-documentacao/tera-estrutura-da-entrega.md); as
   medidas dos vídeos foram lidas dos arquivos de 05_movimento. */

import { Revela, Tela } from "./leitura";
import { DRIVE, EDITAVEIS, ENTREGA_DRIVE, MATERIA, NOTA_CMYK } from "@/lib/sistema/livro-dados";
import { CabecaRegras, Regras, type Regra } from "./regras";

const apoio = "font-univers text-[12px] uppercase tracking-[0.14em]";

/* uma ficha: linhas de "o quê" e "como", com fio entre elas */
function Ficha({ linhas, claro = false }: { linhas: [string, React.ReactNode][]; claro?: boolean }) {
  const fio = claro ? "border-preto/10" : "border-white/10", rot = claro ? "text-preto/45" : "text-branco/40", txt = claro ? "text-preto/75" : "text-branco/75";
  return (
    <dl className={`border-b ${fio}`}>
      {linhas.map(([a, b]) => (
        <div key={a} className={`grid grid-cols-1 gap-1 border-t ${fio} py-3.5 md:grid-cols-[170px_1fr] md:gap-6`}>
          <dt className={`${apoio} ${rot} md:pt-1`}>{a}</dt>
          <dd className={`font-univers text-[15px] font-light leading-relaxed md:text-[17px] ${txt}`}>{b}</dd>
        </div>
      ))}
    </dl>
  );
}
const Nome = ({ children }: { children: React.ReactNode }) => <code className="font-univers text-[14px] tracking-[0.01em] text-current opacity-90">{children}</code>;

/* 7 · a logo: quando usar cada versão (os arquivos estão na p. 42) */
export function TelaArquivosLogo() {
  return (
    <Tela num="03" rotulo="A logo oficial · quando usar" pagina="6">
      <div className="grid w-full max-w-[1180px] gap-16 md:grid-cols-2">
        {[["vertical", "A vertical", "Quando a peça pede altura ou a logo aparece sozinha: story, post, cartaz, totem, avatar. O BRADESCO fica embaixo do Téra, como no desenho oficial."],
          ["horizontal", "A horizontal", "Quando a peça tem informação ou é larga: telas, faixas, rodapés, papelaria, assinatura de e-mail. Vai no alto, no pé ou no centro, conforme a composição."]].map(([v, n, t], k) => (
          <Revela key={v} atraso={k * 200}>
            <div className="border-t border-white/12 pt-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img loading="lazy" src={`/brand/oficial/tera-bradesco_logo_${v}_branco.svg`} alt={`Téra Bradesco, ${v}`} className={v === "vertical" ? "h-[96px] w-auto" : "h-[64px] w-auto"} />
              <p className="mt-6 font-univers text-[20px] font-light">{n}</p>
              <p className="mt-1 font-univers text-[16px] font-light leading-relaxed text-branco/65">{t}</p>
            </div>
          </Revela>
        ))}
      </div>
    </Tela>
  );
}

/* 11 · os movimentos: o que cada um faz, os tempos e os formatos */
const MOVIMENTOS: [string, string, string][] = [
  ["Logo pelo espaço", "12,8 s", "Para a sala e as telas em espera. A logo entra por uma parede da sala, para inteira no centro e sai pela outra. A curva que se vê é a perspectiva da sala; a logo não se deforma."],
  ["Aparecimento", "3,6 s", "Para abrir e fechar vídeos. As letras surgem no próprio lugar, na ordem da leitura."],
  ["Acento", "10,6 s", "Para passar de um conteúdo a outro. O acento cresce, sem mudar de forma, até cobrir a tela e abrir o conteúdo seguinte."],
];
export function TelaMovimentoFicha() {
  return (
    <Tela rotulo="A logo em movimento · uso e formatos" pagina="10">
      <div className="grid w-full max-w-[1240px] gap-16 md:grid-cols-2">
        <Revela>
          <div className="border-b border-white/10">
            {MOVIMENTOS.map(([n, t, s]) => (
              <div key={n} className="grid grid-cols-[1fr_auto] gap-x-6 border-t border-white/10 py-4">
                <p className="font-univers text-[19px] font-light">{n}</p>
                <p className={`${apoio} pt-1.5 text-branco/65`}>{t}</p>
                <p className="col-span-2 mt-1 font-univers text-[14.5px] font-light leading-relaxed text-branco/55">{s}</p>
              </div>
            ))}
          </div>
        </Revela>
        <Revela atraso={250}>
          <Ficha linhas={[
            ["Uso", "uma animação para cada função. O movimento termina sempre na logo parada, inteira"],
            ["Versões", "Logo pelo espaço em 16:9 e 9:16; Acento na horizontal; Aparecimento na vertical e na horizontal"],
            ["Formatos", "16:9 (1920 × 1080), 9:16 (1080 × 1920), 4:5 (1080 × 1350) e 1:1 (1080 × 1080)"],
            ["Arquivo", "MP4, H.264, 30 quadros por segundo, sem som"],
            ["Nome", <Nome key="n">tera-bradesco_movimento_logo-pelo-espaco_16x9.mp4</Nome>],
            ["No pacote", "05_movimento"],
          ]} />
        </Revela>
      </div>
    </Tela>
  );
}

/* 17 · os códigos de cada cor: HEX, RGB e CMYK */
export function TelaCodigos() {
  return (
    <>
      <Tela num="01" rotulo="Os códigos" pagina="18" claro>
        <div className="w-full max-w-[1240px]">
          <Revela>
            <div className="border-b border-[rgba(10,10,10,0.12)]">
              <div className={`grid grid-cols-[1.4fr_repeat(3,1fr)] gap-x-10 pb-3 ${apoio} text-preto/45 md:grid-cols-[56px_1.4fr_repeat(3,1fr)]`}>
                <span className="hidden md:block" /><span>Cor</span><span>HEX</span><span>RGB</span><span>CMYK</span>
              </div>
              {MATERIA.map(c => [c.name, c.role, c.hex, c.rgb, c.cmyk]).map(([nome, papel, hex, rgb, cmyk]) => (
                <div key={nome} className="grid grid-cols-[1.4fr_repeat(3,1fr)] items-center gap-x-10 border-t border-[rgba(10,10,10,0.12)] py-[18px] font-univers text-[16px] font-normal leading-[26px] tabular-nums text-preto/85 md:grid-cols-[56px_1.4fr_repeat(3,1fr)]">
                  <span className="hidden h-9 w-9 border border-[rgba(10,10,10,0.12)] md:block" style={{ background: hex }} />
                  <span className="text-preto">{nome}<span className="ml-2 font-light text-preto/55">· {String(papel).toLowerCase()}</span></span>
                  <span>{hex}</span><span>{rgb}</span><span>{cmyk}</span>
                </div>
              ))}
            </div>
          </Revela>
          <Revela atraso={300}>
            <p className="mx-auto mt-10 max-w-[760px] text-center font-univers text-[15px] font-light leading-relaxed text-preto/55 [text-wrap:balance]">
              {NOTA_CMYK}
            </p>
          </Revela>
        </div>
      </Tela>
    </>
  );
}

/* p. 27 · as regras de imagem do site, no padrão das regras (o PDF segue com REGRAS_IMAGEM, em lib/sistema/acervo.ts) */
const IMAGEM_REGRAS: Regra[] = [
  { nome: "Nunca crua", medida: ["foto + configuração", "= cena"], texto: "A foto da sala é a matéria-prima, nunca a peça: dentro da peça, nada de foto ou vídeo sem tratamento." },
  { nome: "A cena", medida: ["modelo · variação", "câmera · movimento"], texto: "A foto tratada no Laboratório com uma configuração guardada. A mesma configuração serve para qualquer foto da sala." },
  { nome: "De onde vem", medida: ["só imagens próprias"], texto: "As fotos de Carol Cerejo e as cenas feitas a partir delas. Nada de banco de imagem nem da internet; o crédito vai junto." },
  { nome: "Escura ou clara", medida: ["escura · logo branca", "clara · logo preta"], texto: "Toda cena tem as duas versões, e as duas servem à sala, às telas e às redes." },
  { nome: "A cor", medida: ["a da paleta"], texto: "A cor dos fios é sempre da paleta. Os Acontecimentos aparecem só como detalhe, dentro da imagem." },
  { nome: "Na peça", medida: ["de fundo · parcial · em bloco", "bloco de 3 × 2 ou 6 × 4"], texto: "A imagem preenche a área dela, só cortada, sem borda, moldura nem retoque." },
  { nome: "Não usar", medida: ["clarear por cima"], texto: "Clarear a foto por cima: ela vira um negativo." },
];

/* 25 · a direção de imagem: as regras (lib/sistema/acervo.ts, as mesmas do livro) */
export function TelaImagemFicha() {
  return (
    <Tela rotulo="Direção de imagem · as regras" pagina="27">
      <div className="w-full max-w-[1240px]">
        <Regras itens={IMAGEM_REGRAS} />
      </div>
    </Tela>
  );
}

/* p. 42 · arquivos e créditos, no padrão das regras: a pasta (com o nome como ele é), o formato e o que tem.
   Os textos são os de PACOTE_SITE e CREDITOS_SITE (lib/sistema/livro-dados.ts), divididos entre a medida e o texto */
const ARQUIVOS_REGRAS: Regra[] = [
  { nome: "00_leia.pdf", medida: ["PDF"], texto: "O índice do pacote e a regra de nomes." },
  { nome: "01_brand-book", medida: ["PDF · 31 páginas", "PNG · SVG · texto"], texto: "O brand book condensado e o manual digital inteiro em imagem e em texto. A referência completa é o manual digital." },
  { nome: "02_logo", medida: ["AI · EPS · PDF", "SVG · PNG · JPG"], texto: "A logo vertical e a horizontal, preta e branca." },
  { nome: "03_layouts", medida: ["SVG em camadas"], texto: "As peças e as composições do grid, com o texto editável, a logo em vetor e a imagem separada. Abrem no Illustrator e no Figma (importando o SVG); não são arquivos nativos do Figma, com componentes e estilos." },
  { nome: "04_aplicacoes", medida: ["em imagem e em vídeo", "a história (p. 33)"], texto: "As peças em uso: a história, as telas, os stories, os impressos, a sinalização, o digital e o institucional, com a logo em movimento aplicada." },
  { nome: "05_movimento", medida: ["MP4 · H.264 · 30 qps", "a logo também em MOV com alfa"], texto: "Os movimentos da logo, o texto em movimento, a imagem em movimento, o key visual e as cenas da sala. Os movimentos da logo vêm também em MOV (ProRes 4444) com fundo transparente, na logo branca e na preta. As peças com texto em movimento vêm também como projeto de After Effects." },
  { nome: "05_movimento/configs", medida: ["JSON"], texto: "As configurações das cenas (base, variação, câmera e movimento) e as receitas; reabrem no Laboratório." },
  { nome: "06_tipografia", medida: ["Tera-VF", "Gantari · Wix Madefor Text"], texto: "A letra do nome, com o termo de uso; a Téra Voz e a Téra Texto, com a licença OFL." },
  { nome: "07_paleta", medida: ["PDF · ASE · AI"], texto: "A paleta e as amostras de cor." },
  { nome: "08_assets", medida: ["no Subsolo e no Cal"], texto: "As texturas da Matéria, incluindo as da versão anterior e as da primeira entrega; os grafismos, o avatar, as composições e as imagens, com os créditos." },
  { nome: "09_producao", medida: ["código-fonte"], texto: "O que gera as peças: as ferramentas (o gerador) e os scripts que gravam as peças e os vídeos, com o modo de usar." },
  { nome: "Tela 1", medida: ["7680 × 4080 px", "32:17 · 240 px por quadrado"], texto: "O mestre da parede. Escala para a resolução nativa sem recompor." },
];
const CREDITOS_REGRAS: Regra[] = [   /* 11/12: só o que não é do projeto tem linha própria; as imagens e as aplicações entram no projeto */
  { nome: "O projeto", medida: ["Viran", "The Force"], texto: "A identidade visual, o sistema, as imagens, as aplicações e este manual. As imagens partem das fotos da sala; os mockups são simulações da marca aplicada, e as datas e a programação das peças, exemplos." },
  { nome: "A logo", medida: ["a logo oficial"], texto: "A logo oficial Téra Bradesco, nos arquivos recebidos, sem alteração." },
  { nome: "As letras", medida: ["Tera-VF", "Gantari · Wix Madefor Text"], texto: "A Tera-VF, a letra do nome; a Téra Voz e a Téra Texto, livres, com a licença OFL no pacote." },
  { nome: "As fotos", medida: ["Carol Cerejo"], texto: "A sala: a Sala de LED, o Saguão e a Escada." },
];
/* 14/12: a entrega é uma só, inteira: cada pasta baixa do Drive, e o leia-me para editar diz onde estão os arquivos abertos */
const LEIA_PDF = "https://drive.google.com/file/d/1ZXPGRsBpH0cSSdUcXqrhVF0i1XbZu4CK/view";
const PACOTE_LINKS: Regra[] = ARQUIVOS_REGRAS.map(r => ({ ...r, link: r.nome === "00_leia.pdf" ? LEIA_PDF : DRIVE[r.nome] }));
const botao = "inline-block border border-white/30 px-5 py-3 font-univers text-[13px] uppercase tracking-[0.14em] text-branco/80 hover:border-white hover:text-branco";

export function TelaArquivosCreditos() {
  return (
    <>
      <Tela rotulo="Arquivos e créditos · baixar" pagina="42">
        <div className="w-full max-w-[1240px]">
          <CabecaRegras frase="Uma entrega só, inteira." intro="Cada pasta abre no Drive e baixa inteira, em .zip. O leia-me e o inventário, arquivo por arquivo, estão em 01_brand-book." />
          <Revela atraso={200}><div className="mt-10"><a href={ENTREGA_DRIVE} target="_blank" rel="noreferrer" className={botao}>Baixar o pacote inteiro ↓</a></div></Revela>
          <div className="mt-16"><Regras colunas={["Pasta", "Formato", "O que tem"]} itens={PACOTE_LINKS} /></div>
        </div>
      </Tela>
      <Tela rotulo="Arquivos e créditos · leia-me para editar" pagina="42">
        <div className="w-full max-w-[1240px]">
          <CabecaRegras frase="Os arquivos abertos." intro="Para editar: o arquivo, o programa em que abre e o cuidado de cada um. O nome de cada linha baixa a pasta." />
          <div className="mt-16"><Regras colunas={["Arquivo", "Formato · abre em", "Como editar"]} itens={EDITAVEIS} /></div>
        </div>
      </Tela>
      <Tela rotulo="Arquivos e créditos · os créditos" pagina="42">
        <div className="w-full max-w-[1240px]">
          <Regras colunas={["Crédito", "De quem", "O que inclui"]} itens={CREDITOS_REGRAS} />
        </div>
      </Tela>
    </>
  );
}
