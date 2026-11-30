"use client";

/* A pauta do Encontro 1 (seg 30/11), numa rota só: o que está decidido (não
   se revalida), o que a logo oficial muda e precisa de validação, e o que vem
   no Encontro 2 e na entrega final. Cada item leva à tela do livro. */

import Link from "next/link";
import { MARCOS, SECOES, rotaSecao } from "@/lib/sistema/itens";
import { Revela, Tela, useEncaixe } from "./leitura";
import { TelaCondicoes } from "./telas-aplicacao";

type Ponto = { o: string; p: string; nota?: string };

/* a página do livro → o endereço da tela (a seção e a âncora da página) */
const ondeFica = (p: string) => {
  const n = p.split(/[–,]/)[0].trim();
  const s = SECOES.find(x => x.paginas.some(pg => pg.n === n));
  return s ? `${rotaSecao(s)}#p${n}` : "/";
};

const DECIDIDO: Ponto[] = [
  { o: "A logo oficial, horizontal e vertical, preta e branca", p: "7", nota: "recebida em 23/11/2026" },
  { o: "O acento: o ícone da Casa Bradesco, a 30% (1,5u)", p: "8", nota: "o desenho da logo oficial" },
  { o: "O conceito: o nome, a obra, a categoria, da matéria à luz, a fusão", p: "3–5", nota: "Entrega 1" },
  { o: "O manifesto", p: "6", nota: "Entrega 1" },
  { o: "A Tera-VF, a letra do nome", p: "15", nota: "Entrega 2" },
  { o: "A paleta, Matéria e Luz", p: "18", nota: "Entrega 1" },
  { o: "A matriz da sala e o ponto de perspectiva", p: "20", nota: "Entrega 2" },
  { o: "A sala em movimento", p: "24", nota: "Entrega 2" },
];

const VALIDAR: Ponto[] = [
  { o: "A construção medida: o módulo u = H/6, as letras, o 1,5u", p: "8" },
  { o: "Quando usar a vertical e a horizontal; os arquivos", p: "7" },
  { o: "A logo sobre a imagem; preta ou branca", p: "9" },
  { o: "A área de proteção de 3u e as reduções (24 e 18 px; 6 e 4,5 mm)", p: "10" },
  { o: "Os movimentos com os vetores oficiais, e os Pontos", p: "11" },
  { o: "O convívio com a Casa Bradesco (3u) e o Bradesco (1½ h)", p: "12" },
  { o: "As distâncias nas peças e a zona da interface 9:16", p: "10", nota: "as peças 9:16 já corrigidas" },
  { o: "O avatar dos perfis e os formatos do painel 32K e do OOH", p: "13, 26–27", nota: "proposta fechada" },
  { o: "Os usos corretos e incorretos; o contraste sobre a paleta; as circunstâncias", p: "13–14" },
  { o: "Os grafismos com a logo e o key visual", p: "23, 25", nota: "proposta" },
  { o: "Os mockups em tela: 32K, OOH, 9:16 e 4:5", p: "26–29", nota: "proposta" },
  { o: "A tipografia: os três papéis, a hierarquia, a composição", p: "15–17" },
  { o: "Os códigos de cor; o Pantone", p: "19", nota: "o Pantone está a definir" },
  { o: "O grid das peças com a logo oficial: regras, formatos, composições, aplicações", p: "21–22" },
  { o: "As regras da imagem: a cor, o véu, os créditos", p: "24" },
];

const VEM: { marco: "e2" | "final"; itens: string[] }[] = [
  { marco: "e2", itens: ["Os grafismos e o key visual fechados (p. 23, 25)", "Os mockups fotográficos do painel 32K e do OOH (p. 26–27)", "A paleta revista para a fusão", "O brand book completo, em rascunho"] },
  { marco: "final", itens: ["O brand book em PDF, para tela e impressão", "O pacote: logo, layouts, mockups, movimento, tipografia, paleta, assets", "Arquivos e créditos (p. 30)", "O handoff"] },
];
const DEPENDE = ["A especificação do painel 32K, do cliente, só para confirmar a resolução nativa", "A orientação de naming rights com o Bradesco", "O termo de uso da Tera-VF", "As licenças da Mundial e da Indivisible (Adobe Fonts)"];

function Lista({ pontos }: { pontos: Ponto[] }) {
  return (
    <ol className="w-full border-b border-white/10">
      {pontos.map((x, k) => (
        <li key={x.o + x.p}>
          <Revela atraso={k * 50}>
            <Link href={ondeFica(x.p)} className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 border-t border-white/10 py-3.5">
              <span className="font-univers text-[17px] font-light leading-snug text-branco/85 group-hover:text-branco md:text-[20px]">
                {x.o}{x.nota && <span className="ml-3 text-[11px] uppercase tracking-[0.18em] text-branco/40">{x.nota}</span>}
              </span>
              <span className="font-univers text-[12px] uppercase tracking-[0.18em] text-branco/45 group-hover:text-branco">p. {x.p} →</span>
            </Link>
          </Revela>
        </li>
      ))}
    </ol>
  );
}

export function EncontroView() {
  useEncaixe();
  return (
    <main>
      <Tela>
        <Revela className="text-center">
          <p className="font-univers text-[11px] uppercase tracking-[0.28em] text-branco/40">A pauta · {MARCOS.e1.dia}</p>
          <h1 className="mt-6 font-univers text-[52px] font-light leading-[1.02] tracking-[-0.03em] md:text-[112px]">Encontro 1</h1>
          <p className="mx-auto mt-10 max-w-[640px] font-univers text-[17px] font-light leading-relaxed text-branco/55 [text-wrap:balance] md:text-[20px]">
            Uma rota só: o que está decidido, o que a logo oficial muda e precisa de validação, e o que vem até 11/12.
          </p>
        </Revela>
      </Tela>
      <Tela num="01" rotulo="O que está decidido · não se revalida">
        <div className="w-full max-w-[1100px]"><Lista pontos={DECIDIDO} /></div>
      </Tela>
      <Tela num="02" rotulo="O que a logo oficial muda · para validar">
        <div className="w-full max-w-[1100px]"><Lista pontos={VALIDAR} /></div>
      </Tela>
      <TelaCondicoes num="03" pagina="" />
      <Tela num="04" rotulo="O que vem">
        <div className="grid w-full max-w-[1240px] gap-14 md:grid-cols-3 md:gap-10">
          {VEM.map((v, k) => (
            <Revela key={v.marco} atraso={k * 180}>
              <p className="font-univers text-[48px] font-light leading-none tracking-[-0.03em] md:text-[72px]">{MARCOS[v.marco].dia.split(" ")[1]}</p>
              <p className="mt-4 font-univers text-[20px] font-light">{MARCOS[v.marco].nome}</p>
              <ul className="mt-6 border-t border-white/10 pt-4">
                {v.itens.map(i => <li key={i} className="py-1.5 font-univers text-[15px] font-light leading-snug text-branco/70">{i}</li>)}
              </ul>
            </Revela>
          ))}
          <Revela atraso={360}>
            <p className="font-univers text-[11px] uppercase tracking-[0.24em] text-branco/40 md:pt-6">Depende de outras pessoas</p>
            <ul className="mt-6 border-t border-white/10 pt-4">
              {DEPENDE.map(i => <li key={i} className="py-1.5 font-univers text-[15px] font-light leading-snug text-branco/70">{i}</li>)}
            </ul>
          </Revela>
        </div>
      </Tela>
    </main>
  );
}
