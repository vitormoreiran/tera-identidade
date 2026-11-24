"use client";

/* As seções do deck das Entregas 1 e 2, uma a uma e na ordem em que foram
   apresentadas. A página /apresentacao monta todas; as áreas do sistema da
   marca usam as que lhes cabem. */

import { MindMap } from "@/components/mind-map";
import { EditableImage } from "@/components/editable";
import { TypographyEditorial, TypographyLuzEditorial } from "@/components/ui/typography-editorial";
import { AreiaLab } from "@/components/areia-lab";
import { VideoScrub } from "@/components/video-scrub";
import { LogoLab } from "@/components/logo-lab";
import { Defesa } from "@/components/defesa";
import { SHELL, SECTION, LABEL } from "@/lib/deck";
import {
  BlankBoard, MarcaBoard, LogoTrioBoard, PecasBoard, FilmesLogo2, ManualEmbutido, VariacoesBoard,
  SectionHead, Split, Eyebrow, PathDivider, TopicDivider, LuzPalette, PaletaPossibilidade, MediaWall,
} from "./blocos";

export const SECOES: Record<string, () => React.ReactNode> = {
  "capa-e1": () => (
    <>
        {/* ============ 00 · CAPA ============ */}
        <section className="relative h-screen w-full overflow-hidden bg-preto">
          <EditableImage
            group="images"
            id="capa"
            defaultSrc="/brand/capa-sala.jpg"
            alt="TÉRA  -  Sala Abaixo, subsolo da Cidade Matarazzo"
          />
          <div className="absolute inset-0 bg-preto/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-preto/75 via-preto/15 to-preto/45" />

          {/* A capa anuncia a entrega, do mesmo jeito que a da Entrega 02:
              palavra grande e centrada sobre a mídia. Saiu daqui o wordmark 3D
              girando  -  ele mostrava a marca antiga, e capa de entrega não é
              lugar de mostrar marca. */}
          <h2 className="absolute inset-x-0 top-1/2 z-[5] -translate-y-1/2 px-8 text-center display-xl font-futura">
            Entrega 1
          </h2>
        </section>
    </>
  ),
  "mapa": () => (
    <>
        {/* ============ 01 · MAPA CONCEITUAL ============ */}
        <section className={SECTION}>
          <div className={SHELL}>
            <SectionHead
              num="01"
              kicker="Fluxograma"
              title="A construção do conceito."
            />
            <div className="mt-20">
              <MindMap />
            </div>
          </div>
        </section>
    </>
  ),
  "conceito": () => (
    <>
        {/* ============ 02 · CONCEITO CENTRAL ============ */}
        {/* Espaço amplo: hero em 16:9 mostra a imagem INTEIRA (contain, sem
            recorte) + parágrafo com respiro. A seção cresce além de 1 tela,
            então o pin do empilhamento nunca corta o conteúdo. */}
        <section className="relative w-full overflow-hidden border-t border-white/10 bg-preto">
          <div className={`${SHELL} pt-24 md:pt-28`}>
            <span className={`${LABEL} text-xs text-branco/50`}>
              02  -  Conceito central
            </span>
          </div>

          {/* Hero  -  o geodo: pedra bruta por fora, cristal por dentro. A
              imagem do conceito inteiro numa peça só. */}
          <figure className="relative mx-auto mt-8 aspect-video max-h-[82vh] w-full max-w-[1600px] overflow-hidden md:mt-10">
            <div className="absolute inset-0">
              <EditableImage
                group="images"
                id="conceito-geral"
                defaultSrc="/media/mood-materia-r0-03.jpeg"
                alt="Geodo  -  a pedra bruta por fora, o cristal que emite luz por dentro"
                fit="contain"
              />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-preto/10 via-preto/10 to-preto/55" />
            <figcaption className="absolute inset-0 z-[5] flex flex-col items-center justify-center px-8 text-center">
              <h2 className="max-w-4xl font-univers text-4xl font-light leading-[1.05] tracking-tight text-branco drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] md:text-6xl">
                Da matéria à luz
              </h2>
              <p className="mt-5 max-w-xl font-univers text-lg leading-snug text-branco/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)] md:text-xl">
                Onde havia terra, hoje há luz.
              </p>
            </figcaption>
          </figure>

          {/* Tese  -  a premissa que sustenta o conceito inteiro */}
          <div className={`${SHELL} pt-24 md:pt-32`}>
            <p className="mx-auto max-w-3xl text-center font-univers text-3xl font-light leading-[1.15] tracking-tight text-branco md:text-5xl">
              A tecnologia não é o oposto da natureza. É a natureza reorganizada
              pela inteligência.
            </p>
          </div>

          {/* Sem parágrafo de racional aqui: ele era um resumo do texto que o
              estágio 04 do fluxograma já traz por inteiro. A seção vai direto
              da tese para o percurso. */}

          {/* O percurso, frase a frase  -  mesma espinha vertical do fluxograma.
              Fecha a seção: a placa que vinha depois repetia a tese de cima.
              O `pt` cobre o respiro que o parágrafo removido dava. */}
          <div className={`${SHELL} pb-24 pt-20 md:pb-36 md:pt-28`}>
            <ol className="mx-auto flex max-w-xl flex-col items-center gap-0">
              {[
                "Terra vira cristal.",
                "Cristal vira circuito.",
                "Circuito controla cristal.",
                "Cristal emite luz.",
                "Luz encontra o corpo.",
              ].map((linha, i) => (
                <li key={linha} className="flex flex-col items-center">
                  {i > 0 && <span aria-hidden className="h-8 w-px bg-white/20" />}
                  <span className="py-2 text-center font-univers text-xl font-light leading-snug text-branco md:text-3xl">
                    {linha}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>
    </>
  ),
  "manifesto": () => (
    <>
        {/* ============ 03 · MANIFESTO (única seção branca) ============ */}
        {/* Depois do conceito, não antes: o manifesto agora lê como consequência
            do argumento, e a única tela branca dá respiro após três escuras. */}
        <section className="relative flex w-full flex-col justify-center border-t border-white/10 bg-branco py-24 text-preto md:min-h-screen md:py-36">
          <div className={SHELL}>
            <header className="max-w-4xl">
              <div className="flex items-center gap-4">
                <span className="font-univers text-xs text-preto/40">03</span>
                <span className="h-px w-10 bg-preto/25" />
                <span className={`${LABEL} text-[11px] text-preto/45`}>Manifesto</span>
              </div>
            </header>
            <h2 className="mt-8 max-w-4xl font-univers text-4xl font-light leading-[1.08] tracking-tight md:text-7xl">
              Uma identidade para espetáculos que ainda não existem.
            </h2>
            <div className="mt-14 grid max-w-4xl gap-10 font-univers text-lg leading-relaxed text-preto/70 md:grid-cols-2 md:text-xl">
              <p>
                Téra nasce para receber artistas, linguagens e obras de
                diferentes naturezas. Por isso, sua identidade não define uma
                estética fechada: estabelece um sistema reconhecível, capaz de se
                transformar a cada espetáculo.
              </p>
              <p>
                Essa capacidade se desenvolve em dois caminhos, um para cada
                palavra do conceito. Matéria vem da arquitetura: as grades que
                revestem a sala, o formato e os ângulos dos painéis de LED, a
                terra que ficou nos pilares  -  a geometria que já estava lá. Luz
                vem do que acontece dentro dela: o orgânico, o fluido, a obra
                que muda a cada espetáculo.
              </p>
            </div>
          </div>
        </section>
    </>
  ),
  "materia-capa": () => (
    <>
        {/* ================= 04 · CAMINHO 01 · MATÉRIA ================= */}
        {/* Capa  -  o grid pixelado: o módulo antes de qualquer imagem */}
        <PathDivider
          num="04"
          camada="Caminho 01"
          name="Matéria"
          variant="dobra"
          subtitle="Chapa · grid · corte · dobra · vão"
          media="/media/capa-modulacao.gif"
          mediaId="capa-materia"
          mediaZoom
        />
    </>
  ),
  "materia-descricao": () => (
    <>
        {/* 04 · Descrição  -  painel dividido + imagem de apoio */}
        <Split
          video="/media/comp-1-68.mp4"
          alt="Composição em movimento para o caminho Matéria"
        >
          <Eyebrow>04 · Matéria  -  Descrição</Eyebrow>
          <p className="mt-8 border-l-2 border-white/30 pl-6 font-forma text-2xl font-light leading-snug md:text-4xl">
            Tudo se apoia no mesmo módulo.
          </p>
          <p className="mt-8 max-w-md font-univers text-base leading-relaxed text-branco/60">
            A sala foi construída à vista: estrutura, concreto e revestimento
            continuam aparentes. É dessa arquitetura que o sistema tira suas
            medidas. Proporção, alinhamento e recorte saem de uma grade só; marca,
            tipografia e imagem obedecem a ela antes de qualquer obra entrar.
          </p>
        </Split>
    </>
  ),
  "materia-racional": () => (
    <>
        {/* 04 · Racional  -  entre o conceito e o moodboard (texto + pixel-stretch) */}
        <Split
          id="caminho1-racional"
          src="/media/mood-materia-r0-00.jpeg"
          alt="Matéria  -  o módulo repetido: a superfície antes de qualquer imagem"
        >
          <Eyebrow>04 · Matéria  -  Racional</Eyebrow>
          <p className="mt-8 max-w-md font-univers text-lg leading-relaxed text-branco/70">
            A identidade é construída pela sedimentação de todas as artes e
            experiências que atravessam a TÉRA. Como um geodo, ela acumula
            camadas, matéria e tempo: por fora, estrutura; por dentro,
            possibilidades que se revelam a cada obra.
          </p>
        </Split>
    </>
  ),
  "div-materia-moodboard": () => (
    <>
        <TopicDivider label="Matéria" name="Moodboard" fontClass="font-forma font-extralight" />
    </>
  ),
  "materia-moodboard": () => (
    <>
        <MediaWall offset={0} grayscale={true} />
    </>
  ),
  "div-materia-tipografia": () => (
    <>
        <TopicDivider label="Matéria" name="Tipografia" fontClass="font-neue-montreal font-medium" />
    </>
  ),
  "materia-tipografia": () => (
    <>
        <TypographyEditorial />
    </>
  ),
  "div-materia-paleta": () => (
    <>
        <TopicDivider label="Matéria" name="Paleta" fontClass="font-neue-montreal font-medium" />
    </>
  ),
  "materia-paleta": () => (
    <>
        <PaletaPossibilidade />
    </>
  ),
  "luz-capa": () => (
    <>
        {/* ================= 05 · CAMINHO 02 · LUZ ================= */}
        {/* Capa  -  a matéria escoando: o plasma antes de virar forma */}
        <PathDivider
          num="05"
          camada="Caminho 02"
          name="LUZ"
          variant="quebra"
          subtitle="Plasma · onda · orgânico · preenchimento"
          media="/media/mood-luz-r0-01.mp4"
          mediaId="capa-luz"
          grayscale={false}
          fontClass="font-inter font-semibold"
          mediaZoom
        />
    </>
  ),
  "luz-descricao": () => (
    <>
        {/* 05 · Descrição  -  painel dividido + vídeo (card portrait) */}
        <Split
          video="/media/mood-luz-r0-04.mp4"
          alt="A matéria escoa e entra por uma fresta"
        >
          <Eyebrow>05 · Luz  -  Descrição</Eyebrow>
          <p className="mt-8 border-l-2 border-white/30 pl-6 font-inter text-2xl font-bold leading-snug md:text-4xl">
            Nada aqui tem forma fixa.
          </p>
          {/* Sem repetir "escoa / fresta / preenche": essa frase já é a legenda
              do fluxograma e o manifesto. Aqui o assunto é a regra. */}
          <p className="mt-8 max-w-md font-univers text-base leading-relaxed text-branco/60">
            Cor, textura e movimento chegam com cada obra e ocupam os vazios que
            o módulo abriu. O sistema não escolhe a imagem: abre lugar para ela.
          </p>
        </Split>
    </>
  ),
  "luz-racional": () => (
    <>
        {/* 05 · Racional  -  texto + moiré invertido (card do mesmo tamanho do vídeo) */}
        <Split
          video="/media/mood-luz-r1-01.mp4"
          alt="A letra preenchida por dentro  -  o plasma dentro da forma"
        >
          <Eyebrow>05 · Luz  -  Racional</Eyebrow>
          {/* A escavação já foi contada duas vezes antes; aqui entra o que a
              sala virou, e o que isso exige da marca. */}
          <p className="mt-8 max-w-md font-univers text-lg leading-relaxed text-branco/70">
            Quatro faces de LED envolvem o público, e a imagem em 32K deixa de
            ocupar uma parede para constituir o espaço. Cada temporada traz
            outra obra, outra paleta, outro ritmo  -  e a marca acompanha sem se
            redesenhar, porque o que muda é o preenchimento, não o contorno.
          </p>
        </Split>
    </>
  ),
  "div-luz-moodboard": () => (
    <>
<TopicDivider label="Luz" name="Moodboard" fontClass="font-inter font-semibold not-italic" />
    </>
  ),
  "luz-moodboard": () => (
    <>
        <MediaWall offset={3} grayscale={false} />
    </>
  ),
  "div-luz-tipografia": () => (
    <>
<TopicDivider label="Luz" name="Tipografia" fontClass="font-inter font-semibold not-italic" />
    </>
  ),
  "luz-tipografia": () => (
    <>
        <TypographyLuzEditorial />
    </>
  ),
  "div-luz-paleta": () => (
    <>
<TopicDivider label="Luz" name="Paleta" fontClass="font-inter font-semibold not-italic" />
    </>
  ),
  "luz-paleta": () => (
    <>
        <LuzPalette />
    </>
  ),
  "areia": () => (
    <>
        {/* Lab Areia funcional */}
        <AreiaLab
          srcGpu="/areia/index.html?paleta=plasma"
          srcWebgl="/areia/3d.html?encher&paleta=plasma"
          title="Lab Areia - wordmark TÉRA preenchido por areia"
        />
    </>
  ),
  "logo-e1": () => (
    <>
                {/* ============ 06 · LOGO ============ */}
        <section className={SECTION}>
          <div className={SHELL}>
            <SectionHead
              num="06"
              kicker="Sistema de marca"
              title="Logo."
              desc="Variações da marca aplicadas em diferentes contextos e suportes."
            />
            {/* As três variações da marca e cinco estudos de símbolo no mesmo
                grid. Os símbolos trazem fundo preto no próprio SVG, então o
                tile deles é preto — o contraste separa marca de estudo sem
                precisar de dois blocos. */}
            <div className="mt-16 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
              {[
                { id: "logo-1", src: "/brand/logo-1.svg", label: "Variação 01", escuro: false },
                { id: "logo-2", src: "/brand/logo-2.svg", label: "Variação 02", escuro: false },
                // A assinatura entra no lugar da terceira variação. Já vem com
                // fundo preto e respiro próprios no arquivo, daí `justo`.
                { id: "assinatura", src: "/brand/lockup-monograma-descritor.png", label: "Assinatura com descritor", escuro: true, justo: true },
                { id: "simbolo-01", src: "/brand/simbolo-01-vao.svg", label: "01 · Vão", escuro: true },
                { id: "simbolo-02", src: "/brand/simbolo-02-arco.svg", label: "02 · Arco", escuro: true },
                { id: "simbolo-17", src: "/brand/simbolo-17-rastro.svg", label: "17 · Rastro", escuro: true },
                { id: "simbolo-14", src: "/brand/simbolo-14-torcao.svg", label: "14 · Torção", escuro: true },
                { id: "simbolo-46", src: "/brand/simbolo-46-grade.svg", label: "46 · Grade", escuro: true },
              ].map((l) => (
                <figure
                  key={l.id}
                  className={`relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 ${
                    // preto puro: é o mesmo do retângulo dentro do SVG, senão
                    // o quadrado do símbolo aparece recortado sobre o tile
                    l.escuro ? "bg-black" : "bg-branco"
                  }`}
                >
                  <div
                    className={`absolute ${
                      "justo" in l && l.justo ? "inset-0" : l.escuro ? "inset-4" : "inset-8"
                    }`}
                  >
                    <EditableImage
                      group="images"
                      id={l.id}
                      defaultSrc={l.src}
                      alt={`TÉRA — ${l.label}`}
                      fit="contain"
                    />
                  </div>
                  <figcaption
                    className={`absolute bottom-4 left-4 ${LABEL} text-[10px] ${
                      l.escuro ? "text-branco/45" : "text-preto/45"
                    }`}
                  >
                    {l.label}
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-6 max-w-2xl font-univers text-sm leading-relaxed text-branco/45">
              As três primeiras são a marca. As cinco seguintes são estudos de
              símbolo — posições de partida da exploração, nenhuma delas final.
            </p>
          </div>
        </section>
    </>
  ),
  "logo-e1-movimento": () => (
    <>
        {/* 06 · A marca em movimento  -  tela cheia, sem moldura e sem legenda.
            O mouse é a linha do tempo: mover sobre a seção assume o controle
            da posição; sair devolve o loop. */}
        <VideoScrub
          src="/media/tera-logo.mp4"
          title="TÉRA  -  a marca em difração"
        />
    </>
  ),
  "obrigado": () => (
    <>
        {/* ============ 07 · OBRIGADO ============ */}
        {/* Fecho de aperto de mão, no lugar do princípio final: as duas frases
            que estavam aqui já encerram o fluxograma, então repeti-las no fim
            era eco. Aqui sobra a marca, o agradecimento e quem assina. */}
        <section className="relative flex h-screen w-full items-center justify-center overflow-hidden border-t border-white/10 bg-preto px-6 text-center">
          <h2 className="font-univers text-6xl font-light leading-none tracking-tight text-branco md:text-8xl">
            Obrigado.
          </h2>
        </section>
    </>
  ),
  "capa-e2": () => (
    <>
        {/* ============ 08 · CAPA · ENTREGA 02 ============ */}
        {/* Construção da capa 00, só que com vídeo: mídia em tela cheia sob os
            dois véus + o wordmark em 3D girando por cima. O rótulo é o mesmo do
            TopicDivider (LABEL centrado, text-sm, branco/40)  -  o deck anuncia
            capítulo com rótulo centrado, nunca com carimbo em canto. */}
        <section
          id="entrega-02"
          className="relative h-screen w-full overflow-hidden border-t border-white/10 bg-preto"
        >
          {/* mp4 entra cru, como o PathDivider já faz: vídeo não passa pelo editor */}
          <video
            src="/media/entrega2-capa-resonance.mp4"
            autoPlay
            loop
            muted
            playsInline
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover"
          />
          {/* Véu mais fundo que o da capa 00: sobre plasma claro o branco do
              wordmark encostaria no fundo e perderia o contorno. */}
          <div className="absolute inset-0 bg-preto/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-preto/80 via-preto/20 to-preto/55" />

          {/* A capa anuncia a entrega, não a marca  -  quem mostra marca são
              os boards de logo. Palavra grande e centrada em `display-xl`, do
              mesmo jeito que os divisores do deck anunciam capítulo. */}
          <h2 className="absolute inset-x-0 top-1/2 z-[5] -translate-y-1/2 px-8 text-center display-xl font-futura">
            Entrega 2
          </h2>
        </section>
    </>
  ),
  "board-09": () => (
    <>
        {/* ============ 09 a 15 · BOARDS EM BRANCO (ENTREGA 02) ============ */}
        {/* Sete lugares vazios, numerados na mesma série das seções anteriores
            para poder chamar pelo número  -  "edita o 11" não é ambíguo com
            nada que já existe no deck. */}
        <BlankBoard num="09" name="Estudos de logo" />
    </>
  ),
  "defesa": () => (
    <>
        {/* A defesa abre os estudos, no arranjo em passos: mesma matéria do
            board do Logo 2, em uma coluna de leitura numerada. Em duas colunas
            o argumento chega fora de ordem  -  você desce a esquerda inteira
            antes de voltar ao topo pela direita. Aqui não há para onde voltar. */}
        <Defesa />
    </>
  ),
  "manual": () => (
    <>
        {/* Cada logo é um capítulo fechado: abertura, a marca, os tratamentos,
            a grade e o mockup dele  -  só então o próximo. Antes o mockup era
            um bloco só no fim, e obrigava a voltar para saber de qual marca era
            a aplicação. */}

        <ManualEmbutido />
    </>
  ),
  "board-10": () => (
    <>
        {/* ================= Logo 1 · v0, módulo 22,47 ================= */}
        <BlankBoard num="10" name="Logo 1" />
    </>
  ),
  "v0-marca": () => (
    <>
        <MarcaBoard
          src="/brand/tera-modulo-solido.svg"
          alt="TÉRA v0  -  versão cheia"
        />
    </>
  ),
  "v0-trio": () => (
    <>
        <LogoTrioBoard
          nome="TÉRA v0"
          logo="/brand/tera-modulo-solido.svg"
          razao="943.74 / 314.58"
          midiaId="entrega2-trio-v0"
          midiaSrc="/media/entrega2-capa.mp4"
        />
    </>
  ),
  "v0-grade": () => (
    <>
        <MarcaBoard
          src="/brand/tera-modulo-grade.svg"
          alt="TÉRA v0  -  módulos sobre a grade"
        />
    </>
  ),
  "board-14": () => (
    <>
        <BlankBoard num="14" name="Mockup" />
    </>
  ),
  "v0-mockups": () => (
    <>
        <PecasBoard
          pecas={[
            { id: "entrega2-mockup1-a", src: "/media/mockup-porta.jpg", razao: 0.6641, alt: "TÉRA v0  -  vinil na porta de vidro" },
            { id: "entrega2-mockup1-b", src: "/media/mockup-bone.jpg", razao: 0.6641, alt: "TÉRA v0  -  bordado em boné" },
            { id: "entrega2-mockup1-c", src: "/media/mockup-gradiente.mp4", razao: 0.8000, alt: "TÉRA v0  -  gradiente em movimento" },
          ]}
        />
    </>
  ),
  "board-16": () => (
    <>
        {/* ================= Logo 2 · v1 7x7 ================= */}
        <BlankBoard num="16" name="Logo 2" />
    </>
  ),
  "logolab": () => (
    <>
        {/* No lugar do board estático entra a ferramenta das variáveis: a marca
            grande em cima, os controles debaixo dela. */}
        <section className="relative grid h-screen w-full place-content-center overflow-hidden border-t border-white/10 bg-preto px-8 py-16">
          <LogoLab />
        </section>
    </>
  ),
  "v1-filmes": () => (
    <>
        <FilmesLogo2 />
    </>
  ),
  "v1-trio": () => (
    <>
        <LogoTrioBoard
          nome="TÉRA v1 7x7"
          logo="/brand/tera-v1-7x7-solido.svg"
          razao="1015 / 230"
          midiaId="entrega2-trio-7x7"
          midiaSrc="/media/entrega2-capa.mp4"
        />
    </>
  ),
  "v1-grade": () => (
    <>
        <MarcaBoard
          src="/brand/tera-v1-7x7-grade.svg"
          alt="TÉRA v1 7x7  -  módulos sobre a grade"
        />
    </>
  ),
  "board-20": () => (
    <>
        <BlankBoard num="20" name="Mockup" />
    </>
  ),
  "v1-mockups": () => (
    <>
        {/* Oito peças, com respiro. A ordem equilibra as duas fileiras: somo
            as proporções de cada uma para elas saírem com a mesma altura
            (3,27 contra 3,16), senão uma fica bem mais baixa que a outra. */}
        <PecasBoard
          respiro
          pecas={[
            { id: "l2-01", src: "/media/logo2/l2-01.mp4", razao: 0.8, alt: "TÉRA v1 7x7  -  feed do evento 01" },
            { id: "l2-casaco", src: "/media/logo2/l2-casaco.jpg", razao: 1.0, alt: "TÉRA v1 7x7  -  bordado no casaco" },
            { id: "l2-02", src: "/media/logo2/l2-02.mp4", razao: 0.8, alt: "TÉRA v1 7x7  -  feed do evento 02" },
            { id: "l2-placa", src: "/media/logo2/l2-placa.jpg", razao: 0.6656, alt: "TÉRA v1 7x7  -  placa de sinalização" },
            { id: "l2-05", src: "/media/logo2/l2-05.mp4", razao: 0.8, alt: "TÉRA v1 7x7  -  feed do espetáculo 48s" },
            { id: "l2-06", src: "/media/logo2/l2-06.mp4", razao: 0.8, alt: "TÉRA v1 7x7  -  feed do espetáculo 12s" },
            { id: "l2-03", src: "/media/logo2/l2-03.mp4", razao: 0.5625, alt: "TÉRA v1 7x7  -  reel do espetáculo" },
            { id: "l2-04", src: "/media/logo2/l2-04.mp4", razao: 1.0, alt: "TÉRA v1 7x7  -  quadrado do espetáculo" },
          ]}
        />
    </>
  ),
  "board-22": () => (
    <>
        {/* ================= Logo 3 · v2 ================= */}
        <BlankBoard num="22" name="Logo 3" />
    </>
  ),
  "v2-marca": () => (
    <>
        <MarcaBoard
          src="/brand/tera-v2-solido.svg"
          alt="TÉRA v2  -  versão cheia"
        />
    </>
  ),
  "v2-trio": () => (
    <>
        <LogoTrioBoard
          nome="TÉRA v2"
          logo="/brand/tera-v2-solido.svg"
          razao="1242.5 / 328.16"
          midiaId="entrega2-trio-v2"
          midiaSrc="/media/entrega2-capa.mp4"
        />
    </>
  ),
  "board-26": () => (
    <>
        <BlankBoard num="26" name="Mockup" />
    </>
  ),
  "v2-mockups-a": () => (
    <>
        {/* Dez aplicações da v2, em dois boards de cinco. Numa tela só, com
            respiro, a menor delas caía para 131 px de largura  -  peça desse
            tamanho não prova aplicação nenhuma. Em cinco, cada uma fica com
            cerca do dobro de área. A soma das proporções de cada board fica
            perto da proporção da tela (1,64 e 1,76 contra 1,78), que é o que
            faz o bloco preencher o board em vez de encolher para caber. */}
        <PecasBoard
          respiro
          pecas={[
            { id: "l3-01", src: "/media/logo3/l3-01.jpg", razao: 1.7775, alt: "TÉRA v2  -  cartaz deitado" },
            { id: "l3-02", src: "/media/logo3/l3-02.jpg", razao: 1.0000, alt: "TÉRA v2  -  quadrado 01" },
            { id: "l3-03", src: "/media/logo3/l3-03.jpg", razao: 1.7779, alt: "TÉRA v2  -  peça deitada 01" },
            { id: "l3-04", src: "/media/logo3/l3-04.jpg", razao: 1.0000, alt: "TÉRA v2  -  quadrado 02" },
            { id: "l3-05", src: "/media/logo3/l3-05.jpg", razao: 1.0000, alt: "TÉRA v2  -  quadrado 03" },
          ]}
        />
    </>
  ),
  "v2-mockups-b": () => (
    <>
        <PecasBoard
          respiro
          pecas={[
            { id: "l3-06", src: "/media/logo3/l3-06.jpg", razao: 1.8821, alt: "TÉRA v2  -  matéria" },
            { id: "l3-07", src: "/media/logo3/l3-07.jpg", razao: 0.6000, alt: "TÉRA v2  -  vertical" },
            { id: "l3-08", src: "/media/logo3/l3-08.jpg", razao: 1.7779, alt: "TÉRA v2  -  peça deitada 02" },
            { id: "l3-09", src: "/media/logo3/l3-09.jpg", razao: 1.0000, alt: "TÉRA v2  -  quadrado 04" },
            { id: "l3-10", src: "/media/logo3/l3-10.jpg", razao: 1.7779, alt: "TÉRA v2  -  peça deitada 03" },
          ]}
        />
    </>
  ),
  "sala": () => (
    <>
        {/* A sala em movimento, depois das aplicações do Logo 3. Alternei
            deitado e em pé nas duas fileiras  -  agrupados por orientação, as
            fileiras ficariam com alturas muito diferentes e sobraria preto. */}
        <PecasBoard
          pecas={[
            { id: "sala-01", src: "/media/sala/sala-01.mp4", razao: 1.7316, alt: "TÉRA  -  a sala em movimento" },
            { id: "sala-03", src: "/media/sala/sala-03.mp4", razao: 0.8, alt: "TÉRA  -  sala abaixo, luz" },
            { id: "sala-02", src: "/media/sala/sala-02.mp4", razao: 1.7316, alt: "TÉRA  -  a sala em movimento, segundo corte" },
            { id: "sala-04", src: "/media/sala/sala-04.mp4", razao: 0.8, alt: "TÉRA  -  sala abaixo, rajada" },
          ]}
        />
    </>
  ),
  "board-28": () => (
    <>
        {/* ================= Logo 4 · grotesca ================= */}
        <BlankBoard num="28" name="Logo 4" />
    </>
  ),
  "v4-marca": () => (
    <>
        <MarcaBoard
          src="/brand/tera-v4-solido.svg"
          alt="TÉRA v4  -  versão cheia"
        />
    </>
  ),
  "v4-variacoes": () => (
    <>
        {/* As quatro variações, juntas, logo depois de apresentar a marca. */}
        <VariacoesBoard
          pecas={[
            { id: "var-01", src: "/brand/variacoes/var-png-1.png", inverter: false, alt: "TÉRA  -  sem tagline" },
            { id: "var-02", src: "/brand/variacoes/var-png-4.png", inverter: false, alt: "TÉRA  -  acento em ângulo, sem tagline" },
            { id: "var-03", src: "/brand/variacoes/var-png-3.png", inverter: false, alt: "TÉRA  -  acento em ângulo, com tagline" },
          ]}
        />
    </>
  ),
  "v4-trio": () => (
    <>
        <LogoTrioBoard
          nome="TÉRA v4"
          logo="/brand/tera-v4-solido.svg"
          razao="22520 / 8921.8"
          midiaId="entrega2-trio-v4"
          midiaSrc="/media/entrega2-capa.mp4"
        />
    </>
  ),
  "board-30": () => (
    <>
        <BlankBoard num="30" name="Mockup" />
    </>
  ),
  "v4-mockups": () => (
    <>
        <PecasBoard
          pecas={[
            { id: "logo4-01", src: "/media/aplicacoes/logo4-01.mp4", razao: 0.8, alt: "TÉRA v4  -  palavra" },
            { id: "logo4-02", src: "/media/aplicacoes/logo4-02.mp4", razao: 0.8, alt: "TÉRA v4  -  laje" },
            { id: "logo4-03", src: "/media/aplicacoes/logo4-03.mp4", razao: 0.8, alt: "TÉRA v4  -  invertida" },
            { id: "logo4-04", src: "/media/aplicacoes/logo4-04.mp4", razao: 0.8, alt: "TÉRA v4  -  degradê" },
            { id: "logo4-05", src: "/media/aplicacoes/logo4-05.mp4", razao: 0.8, alt: "TÉRA v4  -  minúscula" },
            { id: "logo4-06", src: "/media/aplicacoes/logo4-06.mp4", razao: 0.8, alt: "TÉRA v4  -  cadência" },
          ]}
        />
    </>
  ),
  "v4-cartazes": () => (
    <>
        {/* Segundo board de mockup do Logo 4: os cartazes e o filme dos
            prismas. Cartaz é 1400 × 1980 e o filme é 16:9  -  cada célula sai
            na proporção da sua peça, então nenhum deles fica com preto dentro. */}
        <PecasBoard
          pecas={[
            { id: "cartaz-01", src: "/media/cartazes/cartaz-01.jpg", razao: 0.7071, alt: "TÉRA v4  -  cartaz 01" },
            { id: "cartaz-02", src: "/media/cartazes/cartaz-02.jpg", razao: 0.7071, alt: "TÉRA v4  -  cartaz 02" },
            { id: "cartaz-03", src: "/media/cartazes/cartaz-03.jpg", razao: 0.7071, alt: "TÉRA v4  -  cartaz 03" },
            { id: "cartaz-04", src: "/media/cartazes/cartaz-04.jpg", razao: 0.7071, alt: "TÉRA v4  -  cartaz 04" },
            { id: "camiseta", src: "/media/cartazes/camiseta.jpg", razao: 0.5655, alt: "TÉRA v4  -  camiseta na arara" },
            { id: "planta", src: "/media/cartazes/planta.jpg", razao: 1.6826, alt: "TÉRA v4  -  a marca na planta baixa da sala" },
          ]}
        />
    </>
  ),
  "v4-prismas": () => (
    <>
        {/* Prismas sozinho, em tela cheia. É 16:9  -  a mesma proporção da
            tela de apresentação  -  então preenche o board sem corte e sem
            sobra, que é o único jeito de "tela cheia" e "sem cortar" caberem
            na mesma peça. */}
        <PecasBoard
          pecas={[
            { id: "prismas", src: "/media/cartazes/prismas.mp4", razao: 1.7778, alt: "TÉRA v4  -  prismas" },
          ]}
        />
    </>
  ),
};

/* a ordem da apresentação */
export const ORDEM_APRESENTACAO = Object.keys(SECOES);
