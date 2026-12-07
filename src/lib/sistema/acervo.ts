/* O acervo oficial de movimento (06/12/2026): 4 pranchas × 3 variantes, no fundo escuro, em 16:9 e 9:16.
   Os vídeos inteiros e as configurações estão em ENTREGA/0-briefing-documentacao/passo-a-passo-2026-12-03/acervo-movimento;
   no site vão versões leves (public/media/acervo) e os quadros parados (public/sistema/pdf/acervo).
   As cenas saem da Matéria publicada (scripts/acervo/materia.mjs + cenas.json); logo, texto e as transições A e B,
   do compositor (scripts/acervo/acervo.html). O livro (p. 23 e p. 25) e o site leem daqui. */

export const ACERVO_VIDEO = "/media/acervo/";
export const ACERVO_QUADRO = "/sistema/pdf/acervo/";
export const ACERVO_CONFIGS = "/sistema/acervo/configs/";
export const MATERIA_URL = "https://tera-ferramentas-ns-projects-0fd36b52.vercel.app/webapp/";

export type Variante = { id: string; letra: string; nome: string; sobre: string; dur: string };
export type Prancha = { id: string; n: number; nome: string; sobre: string; vars: Variante[] };

export const PRANCHAS: Prancha[] = [
  { id: "logo", n: 1, nome: "Logo", sobre: "Como a marca chega e vai embora. A logo está sempre inteira; o que muda é o que a revela.",
    vars: [
      { id: "logo-a-assinatura", letra: "A", nome: "Assinatura", dur: "12,8 s", sobre: "A assinatura da capa dentro da sala: a logo atravessa as paredes num movimento só e desacelera no fundo." },
      { id: "logo-b-luz", letra: "B", nome: "Luz", dur: "7 s", sobre: "Uma faixa de luz ocre atravessa a tela e deixa a logo atrás dela; outra faixa a leva." },
      { id: "logo-c-materia", letra: "C", nome: "Matéria", dur: "7,4 s", sobre: "A logo se condensa de uma névoa da cena e entra em foco. Sem grão: névoa, nunca pontos." },
    ] },
  { id: "texto", n: 2, nome: "Texto", sobre: "Três partes em cada uma: a entrada, a transição para a frase seguinte e a saída.",
    vars: [
      { id: "texto-a-palavra", letra: "A", nome: "Palavra", dur: "8,6 s", sobre: "Cada palavra sobe dentro da faixa da sua linha, no ritmo da leitura." },
      { id: "texto-b-campo", letra: "B", nome: "Campo", dur: "8,6 s", sobre: "A linha aparece em colunas de um campo do grid, da esquerda para a direita." },
      { id: "texto-c-letreiro", letra: "C", nome: "Letreiro", dur: "27,7 s", sobre: "De dentro da sala, a frase grande corre pelas paredes e dobra as quinas." },
    ] },
  { id: "transicao", n: 3, nome: "Transição de cena", sobre: "Dos fios escuros da trama até a parede de LED acesa, sem corte seco e sem passar pelo branco.",
    vars: [
      { id: "transicao-a-nuvem", letra: "A", nome: "Nuvem", dur: "6 s", sobre: "A cena se desfaz em nuvem de pontos com profundidade e se monta na seguinte." },
      { id: "transicao-b-frente", letra: "B", nome: "Frente", dur: "6 s", sobre: "Uma borda manchada, vertical como os fios, atravessa a tela; na borda, a luz ocre." },
      { id: "transicao-c-travessia", letra: "C", nome: "Travessia", dur: "6 s", sobre: "Sem efeito: a câmera da Matéria sobe dos fios até a parede acesa." },
    ] },
  { id: "cena", n: 4, nome: "Cena", sobre: "A mesma imagem da Matéria vista por três câmeras. Servem de fundo para tudo, ou sozinhas.",
    vars: [
      { id: "cena-a-linhas", letra: "A", nome: "Linhas", dur: "10 s, em laço", sobre: "Lente fechada (40°) e girada: a matéria de muito perto, em diagonal, quase parada." },
      { id: "cena-b-leque", letra: "B", nome: "Leque", dur: "12 s", sobre: "Grande-angular (100°) dentro dos fios: o leque gira sempre para o mesmo lado." },
      { id: "cena-c-luz", letra: "C", nome: "Luz", dur: "12 s", sobre: "A parede de LED acesa; a câmera entra na luz devagar, sem voltar." },
    ] },
];

/* as regras do movimento (p. 23) */
export const REGRAS_MOVIMENTO: [string, string][] = [
  ["O fundo", "é sempre a cena da Matéria, nunca uma cor chapada; escuro, sem passar pelo branco"],
  ["A logo", "inteira e oficial: aparece, some, entra em foco, é atravessada pela luz ou passa pela perspectiva da sala; nunca se deforma"],
  ["O texto", "Téra Voz no título, Téra Texto na informação; entra, troca e sai dentro do grid, sempre nas mesmas linhas"],
  ["O ritmo", "um movimento só, contínuo, sem ida e volta; desacelera onde se lê, não para de repente"],
  ["A cena", "troca sem corte seco: pela nuvem, pela frente de luz ou pela própria câmera"],
  ["Os formatos", "16:9 (1920 × 1080) e 9:16 (1080 × 1920), H.264, 30 qps, sem som"],
];

/* a imagem: como a cena é gerada na Matéria (p. 25) */
export const CENA_BASE = { base: "textura-fios-trama", n: 22626, abrir: `${MATERIA_URL}?gerador&base=textura-fios-trama&n=22626` };
export const REGRAS_CENA: [string, string, string][] = [
  ["A imagem", "a sala de LED", "uma só imagem em relevo (a sala, de fotos de Carol Cerejo); as cenas mudam só a câmera"],
  ["A base", "trama · 22626", `a base textura-fios-trama do gerador, variação 22626`],
  ["As câmeras", "lente · giro · altura", "Linhas: 40°, giro 0,4 · Leque: 100°, giro −1,3 → −0,2 · Luz: altura −4, zoom 1,35 → 2,1"],
  ["O ciclo", "fundo desligado", "a modulação do fundo (fundoZ) fica desligada, porque apaga a cena no meio do ciclo; as outras, com metade da força"],
  ["Não usar", "vista de lado", "girar a vista da câmera para os lados apaga a cena: a variação vem da lente, do giro e da altura"],
  ["Sob o texto", "véu de 0,7", "um véu de preto do pé para cima, e um leve no alto, para a logo e o título em branco"],
];

/* as configurações que reabrem as cenas na Matéria (o instantâneo de cada quadro-chave) */
export const CONFIGS_CENA: [string, string][] = [
  ["cenas.json", "o pedido de todas as cenas: base, variação, câmeras, movimento e regras"],
  ["cena-a-linhas.json", "Linhas"],
  ["cena-b-leque.json", "Leque"],
  ["cena-c-luz.json", "Luz"],
  ["transicao-c-travessia.json", "Travessia"],
  ["fundo-trama.json", "o fundo das pranchas de logo e texto"],
  ["fundo-luz.json", "a segunda cena das transições"],
  ["pranchas-logo-texto-transicao.json", "logo, texto e as transições A e B: tempos, medidas e curvas"],
];
