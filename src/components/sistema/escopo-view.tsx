"use client";

/* O escopo da entrega final, em telas: a premissa, o contrato e onde ele se
   cumpre, o que sai em cada data, o pacote e o que depende de outras pessoas.
   Depois, o livro página por página, como referência: o que está aprovado e
   o que falta produzir, com o dia. */

import Link from "next/link";
import { MARCOS, ORDEM_MARCOS, PREMISSA, SECOES, TAREFAS_GERAIS, TEXTO_DA_PAGINA, rotaSecao, type Item, type Marco } from "@/lib/sistema/itens";
import { Revela, RotuloDeTela, Tela, useEncaixe } from "./leitura";

const aprovado = (i: Item) => i.origem.startsWith("Apresentado") || i.origem === "Logo oficial";
const frase = "font-univers font-light tracking-[-0.022em] [text-wrap:balance]";
const rotulo = "font-univers text-[11px] uppercase tracking-[0.24em] text-branco/40";

/* onde o contrato se cumpre: as páginas saem do próprio livro (SECOES), para não envelhecer quando ele cresce (09/12) */
const PAGS = SECOES.filter(s => !s.foraDoLivro).flatMap(s => s.paginas);
const nDe = (titulo: string) => PAGS.find(p => p.titulo === titulo)?.n ?? "?";
const faixa = (id: string) => { const ps = SECOES.find(s => s.id === id)?.paginas ?? []; return `p. ${ps[0]?.n}–${ps[ps.length - 1]?.n}`; };
const CONTRATO: { item: string; onde: string }[] = [
  { item: "Brand book em PDF, de 24 a 32 páginas", onde: `${PAGS.length + 1} páginas, com a contracapa` },
  { item: "Logo e versões", onde: `p. ${nDe("A logo oficial")}–${nDe("A logo em movimento")}` },
  { item: "Tipografia", onde: faixa("tipografia") },
  { item: "Paleta", onde: faixa("paleta") },
  { item: "Grids e composição", onde: faixa("grid") },
  { item: "Grafismos", onde: `p. ${nDe("Grafismos")}` },
  { item: "Direção de imagem e KVs", onde: `p. ${nDe("Direção de imagem")}–${nDe("Key visual")}` },
  { item: "Regras de uso: hierarquia, proporções, proteção, reduções, usos corretos e incorretos", onde: `p. ${nDe("Área de proteção e reduções")}, ${nDe("Usos corretos")}–${nDe("Usos incorretos")} e ${nDe("A hierarquia das mensagens")}` },
  { item: "Mockups: KV, painel 32K, OOH digital, 9:16 e 4:5, em imagem ou vídeo", onde: `p. ${nDe("Key visual")}–${faixa("aplicacoes").split("–")[1]}` },
  { item: "Logo em vetor e bitmap; layouts editáveis; paleta com códigos; tipografia e licenças; assets", onde: "o pacote" },
  { item: "Handoff de até 60 minutos", onde: "depois da entrega" },
];

const maiuscula = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

const DEPENDE = [
  "A especificação do painel 32K, que vem do cliente.",
  "O termo de uso da Tera-VF para o cliente.",
  "As fontes do sistema são livres (OFL): a Téra Voz (Gantari) e a Téra Texto (Wix Madefor Text) vão em arquivo no pacote, com a licença.",
];

export function EscopoView() {
  useEncaixe();
  const porMarco = (m: Marco) => [
    ...SECOES.flatMap(s => s.paginas.flatMap(p => (p.tarefas ?? []).filter(t => t.marco === m).map(t => ({ t, onde: `p. ${p.n}` })))),
    ...TAREFAS_GERAIS.filter(t => t.marco === m && !t.id.startsWith("t-pk-")).map(t => ({ t, onde: "" })),
  ];
  const pacote = TAREFAS_GERAIS.filter(t => t.id.startsWith("t-pk-"));

  return (
    <main>
      <Tela>
        <Revela className="text-center">
          <p className="font-univers text-[11px] uppercase tracking-[0.28em] text-branco/40">O escopo</p>
          <h1 className={`${frase} mt-6 text-[52px] leading-[1.02] md:text-[112px]`}>A entrega final, inteira.</h1>
          <p className="mx-auto mt-10 max-w-[620px] font-univers text-[17px] font-light leading-relaxed text-branco/55 [text-wrap:balance] md:text-[20px]">
            O brand book de 30 páginas, o pacote de arquivos e o handoff, em 11/12.
          </p>
        </Revela>
      </Tela>

      <Tela num="01" rotulo="A premissa">
        <ol className="w-full max-w-[1100px]">
          {PREMISSA.map((x, k) => (
            <li key={x}>
              <Revela atraso={k * 150}>
                <div className="grid grid-cols-[44px_1fr] items-baseline gap-4 border-t border-white/10 py-6 md:grid-cols-[64px_1fr] md:py-8">
                  <span className="font-univers text-[12px] text-branco/35">{String(k + 1).padStart(2, "0")}</span>
                  <p className={`${frase} text-[24px] leading-[1.2] md:text-[38px]`}>{x}</p>
                </div>
              </Revela>
            </li>
          ))}
        </ol>
      </Tela>

      <Tela num="02" rotulo="O contrato e onde ele se cumpre">
        <div className="w-full max-w-[1100px] border-b border-white/10">
          {CONTRATO.map((c, k) => (
            <Revela key={c.item} atraso={k * 50}>
              <div className="grid gap-1 border-t border-white/10 py-3.5 md:grid-cols-[1fr_200px] md:gap-8">
                <span className="font-univers text-[16px] font-light leading-snug text-branco/85 md:text-[19px]">{c.item}</span>
                <span className="font-univers text-[11px] uppercase tracking-[0.2em] text-branco/40 md:pt-1.5 md:text-right">{c.onde}</span>
              </div>
            </Revela>
          ))}
        </div>
      </Tela>

      <Tela num="03" rotulo="O que sai em cada data">
        <div className="grid w-full max-w-[1280px] gap-14 md:grid-cols-3 md:gap-10">
          {ORDEM_MARCOS.map((m, k) => (
            <Revela key={m} atraso={k * 180}>
              <p className="font-univers text-[56px] font-light leading-none tracking-[-0.03em] md:text-[84px]">{MARCOS[m].dia.split(" ")[1]}</p>
              <p className="mt-4 font-univers text-[20px] font-light">{MARCOS[m].nome}</p>
              <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                {porMarco(m).map(({ t, onde }) => (
                  <li key={t.id} className="grid grid-cols-[44px_1fr] gap-2 font-univers text-[14px] font-light leading-snug text-branco/75">
                    <span className="pt-0.5 text-[11px] text-branco/35">{onde}</span>{t.titulo}
                  </li>
                ))}
              </ul>
            </Revela>
          ))}
        </div>
      </Tela>

      <Tela num="04" rotulo="O pacote e o que depende de outras pessoas">
        <div className="grid w-full max-w-[1280px] gap-16 md:grid-cols-2">
          <Revela>
            <p className={rotulo}>O pacote · {MARCOS.final.dia}</p>
            <ul className="mt-6 border-b border-white/10">
              {pacote.map(t => (
                <li key={t.id} className="border-t border-white/10 py-3 font-univers text-[16px] font-light leading-snug text-branco/85 md:text-[18px]">{maiuscula(t.titulo.replace("Pacote · ", ""))}</li>
              ))}
            </ul>
          </Revela>
          <Revela atraso={250}>
            <p className={rotulo}>Depende de outras pessoas</p>
            <ul className="mt-6 border-b border-white/10">
              {DEPENDE.map(x => (
                <li key={x} className="border-t border-white/10 py-3 font-univers text-[16px] font-light leading-snug text-branco/85 md:text-[18px]">{x}</li>
              ))}
            </ul>
          </Revela>
        </div>
      </Tela>

      {/* a referência: o livro página por página */}
      <section className="snap-start border-t border-white/10 bg-preto px-6 pb-32 pt-10 md:px-12">
        <RotuloDeTela num="05">O brand book, página por página</RotuloDeTela>
        <div className="mt-14">
          {SECOES.map((s, k) => (
            <div key={s.id} className="border-t border-white/15 py-10">
              <Link href={rotaSecao(s)} className="group flex items-baseline gap-5">
                <span className="font-univers text-[12px] text-branco/35">{String(k + 1).padStart(2, "0")}</span>
                <span className="font-univers text-[28px] font-light tracking-[-0.02em] group-hover:underline group-hover:decoration-1 group-hover:underline-offset-8 md:text-[36px]">{s.nome}</span>
              </Link>
              <div className="mt-6">
                {s.paginas.map(p => {
                  const ap = [...(p.temos ?? []), ...(p.referencia ?? [])].filter(i => aprovado(i) && !i.foraDaLeitura);
                  const tarefas = p.tarefas ?? [];
                  return (
                    <div key={p.n} className="grid gap-x-8 gap-y-3 border-t border-white/8 py-5 md:grid-cols-[56px_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)]">
                      <span className="font-univers text-[12px] text-branco/40">p. {p.n}</span>
                      <div>
                        <Link href={`${rotaSecao(s)}#p${p.n}`} className="font-univers text-[17px] font-light text-branco hover:underline hover:underline-offset-4">{p.titulo}</Link>
                        {TEXTO_DA_PAGINA[p.n] && <p className="mt-1.5 font-univers text-[13.5px] font-light leading-relaxed text-branco/50">{TEXTO_DA_PAGINA[p.n]}</p>}
                      </div>
                      <Coluna titulo="Aprovado" itens={ap.map(i => i.titulo)} vazio="—" />
                      <Coluna titulo="Para produzir" itens={tarefas.map(t => `${t.titulo} · ${MARCOS[t.marco].dia}`)} vazio="entra como está" />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

function Coluna({ titulo, itens, vazio }: { titulo: string; itens: string[]; vazio: string }) {
  return (
    <div>
      <p className="font-univers text-[10px] uppercase tracking-[0.22em] text-branco/35">{titulo}</p>
      {itens.length ? (
        <ul className="mt-1.5 space-y-1">{itens.map(x => <li key={x} className="font-univers text-[13.5px] font-light leading-snug text-branco/80">{x}</li>)}</ul>
      ) : <p className="mt-1.5 font-univers text-[13.5px] font-light text-branco/30">{vazio}</p>}
    </div>
  );
}
