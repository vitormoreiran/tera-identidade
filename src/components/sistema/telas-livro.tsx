"use client";

/* As telas das páginas que têm leitura própria: uma coisa por tela, o que
   está sendo entregue em destaque. Os textos são os aprovados (o fluxograma
   da Entrega 1, a matriz da Entrega 2, o manifesto); as cores, a fonte e os
   vídeos são os apresentados. Nada aqui traz uma logo anterior à oficial.
   As frases quebram equilibradas (text-wrap: balance), sem palavra sozinha. */

import { Revela, Tela } from "./leitura";
import { VideoVisivel } from "./linha";
import { TELAS_LOGO } from "./telas-logo";
import { TELAS_GRID } from "./telas-grid";
import { TELAS_TIPO } from "./telas-tipo";
import { FERRAMENTAS_SITE, TELAS_APLICACAO, TelaAvatarContraste } from "./telas-aplicacao";
import { TELAS_ACERVO, TelaReceitaImagem } from "./telas-acervo";
import { TelaArquivosCreditos, TelaArquivosLogo, TelaCodigos, TelaImagemFicha } from "./telas-diretrizes";
import { POSSIBILIDADE_PALETTE } from "@/components/deck/blocos";
import { ACONTECIMENTOS_FAIXA, ENTREGAS } from "@/lib/sistema/livro-dados";

const LOGO = "/brand/oficial/tera-bradesco_logo_";
const MO = "/media/movimento-oficial/tera-bradesco_movimento_";
const ML = "/media/movimento-logo/tera-bradesco_logo-movimento_";
/* as animações da logo aprovadas em 07/12: o nome, a duração, o que faz, o vídeo 16:9 e o vertical (9:16 ou 4:5) */
const LOGO_MOVIMENTO: [string, string, string, string, string, "9/16" | "4/5"][] = [
  /* 07/12: a Assinatura é a principal e abre a logo em movimento; a sala é a grade 32 × 17, em vetor */
  ["Assinatura", "12,8 s", "A principal: na sala, nas telas e nas redes. A logo atravessa a sala num movimento só, sem parar e sem voltar.", `${ML}assinatura_16x9.mp4`, `${ML}assinatura_9x16.mp4`, "9/16"],
  ["Aparecimento", "3,6 s", "As letras se abrem no próprio lugar, na ordem da leitura. Para abrir e fechar vídeos.", `${MO}aparecimento-horizontal_16x9.mp4`, `${MO}aparecimento-vertical_9x16.mp4`, "9/16"],
  ["Desdobra", "4,2 s", "O TÉRA se monta sozinho, letra a letra; anda até o lugar dele e o BRADESCO se desdobra de trás do A. Na vertical, de baixo do Téra.", `${ML}desdobra_16x9.mp4`, `${ML}desdobra_9x16.mp4`, "9/16"],
  ["Acento", "10,6 s", "O acento abre a passagem de um conteúdo a outro.", `${MO}acento-abre_16x9.mp4`, `${MO}acento-abre_4x5.mp4`, "4/5"],
  ["Luz", "7 s", "Uma faixa de luz atravessa a logo e a deixa atrás dela; na saída, outra faixa a leva.", `${ML}luz_16x9.mp4`, `${ML}luz_9x16.mp4`, "9/16"],
  /* 09/12: a Areia sai da seleção (o vídeo não ficou bom); a Matéria já tinha saído em 08/12 */
  ["Pontos · crescimento", "5,7 s", "Cada letra cresce do meio do traço até o contorno. O fim é o vetor, cheio.", `${ML}pontos-crescimento_16x9.mp4`, `${ML}pontos-crescimento_9x16.mp4`, "9/16"],
  ["Logo pelo espaço", "12,8 s", "A logo pelo espaço da sala. Para a sala e as telas em espera.", `${MO}logo-pelo-espaco_16x9.mp4`, `${MO}logo-pelo-espaco_9x16.mp4`, "9/16"],
  ["Revelação pela luz", "7,2 s", "A logo é estática, no fundo do espaço, e só aparece onde a luz passa: uma barra de luz dá a volta, da esquerda ao fundo e à direita, e a deixa atrás dela. A logo fica.", `${ML}revelacao_16x9.mp4`, `${ML}revelacao_9x16.mp4`, "9/16"],
];

const frase = "tera-voz font-univers font-light tracking-[-0.022em] [text-wrap:balance]";
const apoio = "font-univers text-[12px] uppercase tracking-[0.14em] text-branco/65 md:text-[13px]";

/* uma afirmação do conceito: a frase e, embaixo, de onde ela vem */
function Afirmacao({ num, rotulo, pagina, children, base }: { num?: string; rotulo: string; pagina: string; children: React.ReactNode; base?: string }) {
  return (
    <Tela num={num} rotulo={rotulo} pagina={pagina}>
      <div className="mx-auto max-w-[1280px] text-center">
        <Revela><p className={`${frase} text-[34px] leading-[1.14] md:text-[62px]`}>{children}</p></Revela>
        {base && <Revela atraso={400}><p className={`${apoio} mt-12`}>{base}</p></Revela>}
      </div>
    </Tela>
  );
}
/* a quebra de linha do fluxograma, só em telas largas */
const Q = () => <br className="hidden md:block" />;
const Sub = ({ children }: { children: React.ReactNode }) => <span className="underline decoration-1 underline-offset-[0.16em]">{children}</span>;


/* uma coluna de cor: o campo inteiro, o nome e o código embaixo */
function Cor({ nome, hex, fundo, escuro, papel, k }: { nome: string; hex?: string; fundo: string; escuro: boolean; papel?: string; k: number }) {
  return (
    <div className={`relative flex h-full min-w-0 flex-col justify-end p-5 md:p-4 lg:p-5 xl:p-8 ${escuro ? "text-preto" : "text-branco"}`} style={{ background: fundo }}>
      <Revela atraso={k * 120}>
        <p className="font-univers text-[15px] font-light leading-tight md:text-[16px] xl:text-[19px]">{nome}</p>
        {papel && <p className="mt-2 font-univers text-[11px] uppercase tracking-[0.14em] opacity-55">{papel}</p>}
        {hex && <p className="mt-0.5 font-univers text-[11px] uppercase tracking-[0.14em] opacity-55">{hex}</p>}
      </Revela>
    </div>
  );
}
const BASE: Record<string, () => React.ReactNode> = {
  /* a capa (07/12): só a logo oficial, sem nada no fundo */
  "1": () => (
    <Tela nome="A capa">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${LOGO}horizontal_branco.svg`} alt="Téra Bradesco" className="mx-auto w-[64%] max-w-[900px]" />
    </Tela>
  ),
  /* o sumário fica no PDF; na leitura, o índice é a navegação */
  "2": () => null,
  "3": () => (
    <>
      <Afirmacao num="01" rotulo="O nome" pagina="3">
        Terra, prodígio, escala.<Q />O nome já diz o que o lugar é.
      </Afirmacao>
      <Afirmacao num="02" rotulo="A obra" pagina="3">
        A terra saiu.<Q />No lugar dela, <Sub>entrou luz</Sub>.
      </Afirmacao>
    </>
  ),
  "3b": () => (
    <>
      <Afirmacao num="03" rotulo="A categoria" pagina="3">
        Espetáculo é o ato de olhar.<Q />Multidimensional é poder <Sub>mudar de estado</Sub>.
      </Afirmacao>
      <Tela num="04" rotulo="O conceito" pagina="3">
        <div className="text-center">
          <Revela><p className={`${frase} text-[48px] leading-[1.04] md:text-[104px]`}>Da matéria à luz.</p></Revela>
          <Revela atraso={500}><p className={`${frase} text-[48px] leading-[1.04] text-branco/40 md:text-[104px]`}>Da luz à matéria.</p></Revela>
        </div>
      </Tela>
    </>
  ),
  "3c": () => (
    <>
    <Tela num="05" rotulo="A frase" pagina="3">
      <div className="mx-auto max-w-[1040px] text-center">
        {/* 08/12: as frases do cliente; voltam em 09/12 */}
        <Revela><p className={`${frase} text-[40px] leading-[1.08] md:text-[84px]`}>Espetáculos multidimensionais</p></Revela>
        <Revela atraso={450}><p className="mx-auto mt-12 max-w-[600px] font-univers text-[17px] font-light leading-relaxed text-branco/55 [text-wrap:balance] md:text-[20px]">Um lugar para espetáculos que ainda não existem.</p></Revela>
      </div>
    </Tela>
    <Tela num="06" rotulo="O percurso" pagina="3">
      <div className="grid w-full max-w-[1400px] gap-10 md:grid-cols-3 md:gap-14">
        {ENTREGAS.map((e, k) => (
          <Revela key={e.quando} atraso={k * 150}>
            <div className="border-t border-white/10 pt-6">
              <p className="font-univers text-[12px] uppercase tracking-[0.14em] text-branco/70">{e.quando}</p>
              {e.registro && <p className="mt-2 font-univers text-[11px] uppercase tracking-[0.14em] text-branco/35">registro · a marca da época</p>}
              <p className={`${frase} mt-5 text-[26px] leading-[1.1] md:text-[34px]`}>{e.titulo}</p>
              <div className="mt-4 space-y-1">
                {e.linhas.map(l => <p key={l} className="font-univers text-[16px] font-light leading-snug text-branco/75 md:text-[18px]">{l}</p>)}
              </div>
            </div>
          </Revela>
        ))}
      </div>
    </Tela>
    </>
  ),
  "4": () => (
    <Tela rotulo="Manifesto" pagina="4" claro>
      <div className="w-full max-w-[1180px]">
        <Revela><p className={`${frase} max-w-[1000px] text-[40px] leading-[1.05] md:text-[86px]`}>Uma identidade para espetáculos que ainda não existem.</p></Revela>
        <Revela atraso={400}>
          <div className="mt-16 grid max-w-[1000px] gap-10 font-univers text-[18px] font-light leading-[1.6] text-preto/72 md:grid-cols-2 md:text-[21px]">
            <p>Téra nasce para receber artistas, linguagens e obras de diferentes naturezas. Por isso, sua identidade não define uma estética fechada: estabelece um sistema reconhecível, capaz de se transformar a cada espetáculo.</p>
            <p>Esse sistema junta as duas palavras do conceito. A matéria vem da arquitetura: as grades da sala, os painéis de LED, a terra que ficou nos pilares. Ela dá a forma. A luz vem da obra que muda a cada espetáculo, e dá a cor.</p>
          </div>
        </Revela>
      </div>
    </Tela>
  ),

  /* A logo */
  "5": () => (
    <>
      <Tela num="01" rotulo="A logo oficial · horizontal" pagina="5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Revela className="w-full"><img loading="lazy" src={`${LOGO}horizontal_branco.svg`} alt="Téra Bradesco, horizontal" className="mx-auto w-[74%] max-w-[1060px]" /></Revela>
      </Tela>
      <Tela num="02" rotulo="A logo oficial · vertical" pagina="5" claro>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Revela className="w-full"><img loading="lazy" src={`${LOGO}vertical_preto.svg`} alt="Téra Bradesco, vertical" className="mx-auto w-[42%] max-w-[580px]" /></Revela>
      </Tela>
      <TelaArquivosLogo />
    </>
  ),
  /* a logo em movimento (07/12): as dez animações aprovadas na rodada de aprovação de 07/12, todas com a logo oficial
     e no fundo preto, cada uma numa tela (a horizontal em 16:9 e a vertical ao lado). As do acervo (Assinatura, Luz,
     Matéria) foram refeitas no preto liso; a Desdobra, refeita do estudo de outubro; os Pontos, de frente, terminando
     no vetor. Chapas, Matéria (os splats), Barra de luz, os Pontos convergência e fiadas e a nuvem ficam fora */
  "9": () => (
    <>
      {LOGO_MOVIMENTO.map(([nome, dur, sobre, h, v, prop], k) => (
        <Tela key={nome} num={String(k + 1).padStart(2, "0")} rotulo={`A logo em movimento · ${nome}`} pagina="9">
          {/* 07/12: os vídeos em destaque, na largura toda (até onde a altura da tela deixa); o texto embaixo */}
          <div className="mx-auto flex w-full flex-col gap-6" style={{ maxWidth: `min(1840px, calc((100vh - 250px) * ${prop === "4/5" ? 2.6 : 2.36}))` }}>
            <div className="grid w-full items-start gap-2" style={{ gridTemplateColumns: `16fr ${prop === "4/5" ? 7.2 : 5.06}fr` }}>
              <VideoVisivel src={h} className="block aspect-video h-auto w-full object-cover" />
              <VideoVisivel src={v} className={`block h-auto w-full object-cover ${prop === "4/5" ? "aspect-[4/5]" : "aspect-[9/16]"}`} />
            </div>
            <Revela className="flex flex-col gap-2 md:flex-row md:items-baseline md:gap-10">
              <p className="shrink-0 font-univers text-[22px] font-light md:text-[26px]">{nome} <span className="text-[14px] text-branco/45">· {dur}</span></p>
              <p className="max-w-[720px] font-univers text-[15px] font-light leading-snug text-branco/60 md:text-[16px]">{sobre}</p>
            </Revela>
          </div>
        </Tela>
      ))}
    </>
  ),
  /* Paleta: a Matéria domina e tem os códigos; os acontecimentos são a linha do espectro da luz, sem código (04/12/2026) */
  "16": () => (
    <>
      <Tela num="01" rotulo="A paleta" pagina="16">
        <div className="w-full max-w-[1400px]">
          <div className="grid grid-cols-2 outline outline-1 outline-white/10 md:grid-cols-6">
            {POSSIBILIDADE_PALETTE.map((c, k) => <div key={c.name} className="h-[22vh] md:h-[44vh]"><Cor k={k} nome={c.name} papel={c.role.toLowerCase()} fundo={c.hex} escuro={c.text === "text-preto"} /></div>)}
          </div>
          <Revela><div className="mt-5 h-[4px] w-full" style={{ background: `linear-gradient(90deg, ${ACONTECIMENTOS_FAIXA.join(", ")})` }} /></Revela>
          <p className="mt-3 font-univers text-[11px] uppercase tracking-[0.14em] text-branco/55">Acontecimentos</p>
          <div className="mt-8 grid gap-8 font-univers text-[17px] font-light leading-relaxed text-branco/80 md:grid-cols-2 md:gap-16 md:text-[20px]">
            <Revela atraso={200}><p><b className="font-normal text-branco">Matéria.</b> As seis cores da marca, com nome de material. Branco Cal e Preto Subsolo são a base; as outras quatro, acentos. Só elas vão no fundo, na logo e no texto.</p></Revela>
            <Revela atraso={350}><p><b className="font-normal text-branco">Acontecimentos.</b> As cores que a luz de cada obra faz sobre a matéria: azuis, verdes, rosas. Mudam a cada espetáculo, por isso não têm código, e aparecem só na imagem. A luz quente é a própria Matéria acesa.</p></Revela>
          </div>
        </div>
      </Tela>
    </>
  ),

  "17": () => <TelaCodigos />,

  /* 25 · a direção de imagem (07/12): toda imagem passa pela Matéria. A receita (foto + configuração = cena), as regras e a cena */
  "25": () => (
    <>
    <Afirmacao rotulo="Direção de imagem" pagina="25">
      Toda imagem passa<Q />pela matéria.
    </Afirmacao>
    <TelaReceitaImagem />
    <TelaImagemFicha />
    </>
  ),
};

/* as telas de todas as páginas: as daqui, as da logo medida, as do grid e as da aplicação */
export const TELAS: Record<string, () => React.ReactNode> = {
  ...BASE, ...TELAS_LOGO, ...TELAS_TIPO, ...TELAS_GRID, ...TELAS_APLICACAO, ...TELAS_ACERVO,
  /* o conceito: o nome e a obra, a categoria e o conceito, a fusão, numa página só */
  "3": () => <>{BASE["3"]()}{BASE["3b"]()}{BASE["3c"]()}</>,
  /* os usos corretos, o avatar e o contraste; e o fechamento */
  "11": () => <>{TELAS_LOGO["11"]()}<TelaAvatarContraste num="02" pagina="11" /></>,
  /* 31 · o fechamento (07/12): os créditos e um link só para as ferramentas (Gerar imagens e Gerar transições, /gerar/) */
  "31": () => (
    <>
      <TelaArquivosCreditos />
      <Tela rotulo="As ferramentas" pagina="31">
        <div className="w-full max-w-[1100px]">
          <Revela><p className="tera-voz font-univers text-[30px] font-light leading-[1.12] tracking-[-0.022em] md:text-[44px]">Gerar imagens. Gerar transições.</p></Revela>
          <Revela atraso={300}><a href={FERRAMENTAS_SITE} target="_blank" rel="noreferrer" className="mt-10 inline-block border border-white/30 px-5 py-3 font-univers text-[13px] uppercase tracking-[0.14em] text-branco/80 hover:border-white hover:text-branco">Abrir as ferramentas ↗</a></Revela>
        </div>
      </Tela>
    </>
  ),
};
