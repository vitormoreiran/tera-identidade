/* O pacote da entrega, pasta por pasta (a estrutura aprovada em 24/11,
   0-briefing-documentacao/tera-estrutura-da-entrega.md). */

const PASTAS: [string, string, string][] = [
  ["00", "leia.pdf", "O índice do pacote: o que há em cada pasta."],
  ["01", "brand-book", "Este manual em PDF: para tela, e para impressão (CMYK, com sangria)."],
  ["02", "logo", "A vertical e a horizontal, preta e branca, em AI, EPS, PDF, SVG, PNG e JPG."],
  ["03", "layouts", "Os editáveis em AI: digital, impresso, espaço e institucional."],
  ["04", "mockups", "O KV, o painel 32K, o OOH digital, o 9:16 e o 4:5, em imagem e em vídeo."],
  ["05", "movimento", "Os movimentos com a logo oficial, em MP4, nos formatos 16:9, 9:16 e 1:1."],
  ["06", "tipografia", "A Tera-VF com o termo de uso, e as fontes de terceiros: licença e onde comprar."],
  ["07", "paleta", "CMYK, RGB, HEX e Pantone, e a biblioteca de amostras (ASE)."],
  ["08", "assets", "Os grafismos e os ícones em SVG, e as imagens com os créditos."],
];

export function BlocoPacote() {
  return (
    <ol className="border-b border-black/10">
      {PASTAS.map(([n, nome, sobre]) => (
        <li key={n} className="grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 border-t border-black/10 py-4 md:grid-cols-[64px_minmax(0,0.8fr)_minmax(0,1.4fr)]">
          <span className="font-univers text-[12px] text-preto/45">{n}</span>
          <span className="font-univers text-[19px] font-light md:text-[22px]">{n}_{nome}</span>
          <span className="col-start-2 font-univers text-[14.5px] font-light leading-relaxed text-preto/60 md:col-start-auto">{sobre}</span>
        </li>
      ))}
      <li className="border-t border-black/10 py-4 font-univers text-[13px] text-preto/50">
        Os nomes seguem uma regra só: tera-bradesco_&lt;item&gt;_&lt;variação&gt;_&lt;cor-ou-formato&gt;.&lt;ext&gt;
      </li>
    </ol>
  );
}
