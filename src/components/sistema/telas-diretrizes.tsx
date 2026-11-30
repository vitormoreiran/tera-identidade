"use client";

/* As diretrizes de uso e os formatos de cada entrega: o que é cada arquivo,
   quando se usa, em que formato sai e onde fica no pacote. As pastas, os
   formatos e a regra de nomes são os da estrutura da entrega aprovada em
   24/11/2026 (0-briefing-documentacao/tera-estrutura-da-entrega.md); as
   medidas dos vídeos foram lidas dos arquivos de 05_movimento. */

import { Revela, Tela } from "./leitura";
import { POSSIBILIDADE_PALETTE } from "@/components/deck/blocos";
import { CREDITOS, LUZES, PACOTE } from "@/lib/sistema/livro-dados";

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

/* 7 · a logo: quando usar cada versão (os arquivos estão na p. 30) */
export function TelaArquivosLogo() {
  return (
    <Tela num="03" rotulo="A logo oficial · quando usar" pagina="7">
      <div className="grid w-full max-w-[1180px] gap-12 md:grid-cols-2 md:gap-16">
        {[["vertical", "A vertical", "Nas peças com informação, na fachada, na Tela 1 e quando a logo é a peça. O BRADESCO embaixo, na largura do Téra."],
          ["horizontal", "A horizontal", "Onde a altura é pouca: faixas, rodapés, régua de créditos, papelaria, assinatura de e-mail."]].map(([v, n, t], k) => (
          <Revela key={v} atraso={k * 200}>
            <div className="border-t border-white/12 pt-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img loading="lazy" src={`/brand/oficial/tera-bradesco_logo_${v}_branco.svg`} alt={`Téra Bradesco, ${v}`} className={v === "vertical" ? "h-[96px] w-auto" : "h-[64px] w-auto"} />
              <p className="mt-8 font-univers text-[20px] font-light">{n}</p>
              <p className="mt-2 font-univers text-[16px] font-light leading-relaxed text-branco/65">{t}</p>
            </div>
          </Revela>
        ))}
      </div>
    </Tela>
  );
}

/* 11 · os movimentos: o que cada um faz, os tempos e os formatos */
const MOVIMENTOS: [string, string, string][] = [
  ["Chapas", "5,4 s", "O nome cortado em chapas, em planos de profundidade, que se fecham no plano."],
  ["Matéria", "6,4 s", "A matéria nasce do escuro, em grãos, e converge no nome."],
  ["Aparecimento", "3,6 s", "Cada letra sobe da linha de base, na ordem da leitura, e assenta."],
  ["Pontos", "5 s", "A logo feita de grãos, com câmera de cinema: crescimento, areia e convergência. Para aberturas e telas grandes."],
];
export function TelaMovimentoFicha() {
  return (
    <Tela rotulo="A logo em movimento · uso e formatos" pagina="11">
      <div className="grid w-full max-w-[1240px] gap-14 md:grid-cols-2">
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
            ["Uso", "abrir e fechar vídeos, vinhetas e sequências; telas em repouso; redes. O movimento termina sempre na logo parada, inteira"],
            ["Versões", "Chapas, Matéria e Aparecimento na vertical e na horizontal; Pontos na vertical"],
            ["Formatos", "16:9 (1920 × 1080), 9:16 (1080 × 1920), 4:5 (1080 × 1350) e 1:1 (1080 × 1080); Pontos em 16:9"],
            ["Arquivo", "MP4, H.264, 30 quadros por segundo, sem som"],
            ["Nome", <Nome key="n">tera-bradesco_movimento_chapas-vertical_16x9.mp4</Nome>],
            ["No pacote", "05_movimento"],
          ]} />
        </Revela>
      </div>
    </Tela>
  );
}

/* 19 · os códigos de cada cor (os apresentados na Entrega 1; o Pantone está por definir) */
export function TelaCodigos() {
  return (
    <>
      <Tela num="01" rotulo="Os códigos" pagina="19" claro>
        <div className="w-full max-w-[1240px]">
          <Revela>
            <div className="border-b border-preto/10">
              <div className={`grid grid-cols-[1.4fr_repeat(3,1fr)] gap-4 pb-3 ${apoio} text-preto/65 md:grid-cols-[56px_1.4fr_repeat(4,1fr)]`}>
                <span className="hidden md:block" /><span>Cor</span><span>HEX</span><span>RGB</span><span>CMYK</span><span className="hidden md:block">Pantone</span>
              </div>
              {[...POSSIBILIDADE_PALETTE.map(c => [c.name, c.role, c.hex, c.rgb, c.cmyk]), ...LUZES.map(([nome, hex, rgb, cmyk]) => [nome, "Luz", hex, rgb, cmyk])].map(([nome, papel, hex, rgb, cmyk]) => (
                <div key={nome} className="grid grid-cols-[1.4fr_repeat(3,1fr)] items-center gap-4 border-t border-preto/10 py-3 font-univers text-[14px] font-light text-preto/80 md:grid-cols-[56px_1.4fr_repeat(4,1fr)] md:text-[15px]">
                  <span className="hidden h-9 w-9 border border-preto/10 md:block" style={{ background: hex }} />
                  <span>{nome}<span className="ml-2 text-[11px] uppercase tracking-[0.14em] text-preto/65">{papel}</span></span>
                  <span>{hex}</span><span>{rgb}</span><span>{cmyk}</span><span className="hidden text-preto/50 md:block">a definir</span>
                </div>
              ))}
            </div>
          </Revela>
          <Revela atraso={300}>
            <p className="mx-auto mt-10 max-w-[760px] text-center font-univers text-[15px] font-light leading-relaxed text-preto/55 [text-wrap:balance]">
              Branco Cal e Preto Subsolo são a base: o fundo e a logo. Cimento, Terra, Corten e Ocre são acentos, em campos e na imagem; nunca na logo. A Luz é o gradiente que vem de cada obra, na imagem e nas telas; nunca na logo.
            </p>
          </Revela>
        </div>
      </Tela>
    </>
  );
}

/* 24 · a direção de imagem: o que entra, a cor, o véu e os créditos */
export function TelaImagemFicha() {
  return (
    <Tela rotulo="Direção de imagem · as regras" pagina="24">
      <div className="w-full max-w-[1000px]">
        <Revela>
          <Ficha linhas={[
            ["O que entra", "a sala e a obra: a arquitetura do subsolo e o que acontece dentro dela"],
            ["A cor", "vem da obra e da luz da sala; nas peças de serviço, a sala em preto e branco deixa a cor para o evento. A logo é sempre preta ou branca"],
            ["Sob o texto", "um véu de preto, do pé para cima, para a logo e o título em branco serem lidos"],
            ["Na peça", "a imagem cheia ou no alto, cortada para cobrir o campo, sem bordas nem molduras"],
            ["Créditos", "sempre junto da imagem"],
          ]} />
        </Revela>
      </div>
    </Tela>
  );
}

/* 30 · arquivos e créditos: o pacote e os créditos (os mesmos do PDF) */
export function TelaArquivosCreditos() {
  return (
    <Tela rotulo="Arquivos e créditos" pagina="30">
      <div className="grid w-full max-w-[1320px] gap-14 md:grid-cols-[1.6fr_1fr] md:gap-20">
        <Revela>
          {/* as pastas com o nome como ele é (sem caixa-alta: nome de arquivo) */}
          <dl className="border-b border-white/10">
            {PACOTE.map(([a, b]) => (
              <div key={a} className="grid grid-cols-1 gap-1 border-t border-white/10 py-3.5 md:grid-cols-[190px_1fr] md:gap-6">
                <dt className="font-univers text-[16px] text-branco/90">{a}</dt>
                <dd className="font-univers text-[16px] font-light leading-relaxed text-branco/70">{b}</dd>
              </div>
            ))}
          </dl>
        </Revela>
        <Revela atraso={250}>
          <div className="grid gap-9">
            {CREDITOS.map(([r, t]) => (
              <div key={r}><p className={`${apoio} text-branco/65`}>{r}</p><p className="mt-2 font-univers text-[17px] font-light leading-relaxed text-branco/80">{t}</p></div>
            ))}
          </div>
        </Revela>
      </div>
    </Tela>
  );
}
