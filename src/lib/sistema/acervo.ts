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

/* descartadas (07/12): a prancha Logo inteira. A Assinatura (1A) vai e volta pelas paredes; Luz (1B) e
   Matéria (1C), pouca qualidade, parecidas entre si e com mau uso da textura. O site não as mostra;
   o PDF ainda lê PRANCHAS inteiras, até ser revisto */
export const DESCARTADAS = new Set(["logo-a-assinatura", "logo-b-luz", "logo-c-materia"]);
export const PRANCHAS_SITE: Prancha[] = PRANCHAS.map(P => ({ ...P, vars: P.vars.filter(V => !DESCARTADAS.has(V.id)) })).filter(P => P.vars.length > 0);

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
  ["cena_fios-trama_sala-de-led.json", "a receita: a trama 22626 na Sala de LED (Carol Cerejo 4)"],
  ["cena_fios-trama_saguao.json", "a receita: a trama, variação 1, no Saguão (Carol Cerejo 6)"],
  ["cena_fios-trama_escada.json", "a receita: a trama, variação 34, na Escada (Carol Cerejo 7)"],
];

/* o key visual (p. 26, 06/12): a peça-base, feita só com o acervo. Fonte: scripts/key-visual (kv.html + kv.mjs, KV_F=16x9|9x16);
   os vídeos inteiros em ENTREGA/0-briefing-documentacao/passo-a-passo-2026-12-03/key-visual */
export const KV = { video: "/media/kv/tera-bradesco_key-visual_", quadro: "/sistema/pdf/kv/tera-bradesco_key-visual_", dur: "11,2 s, em laço" };
export const REGRAS_KV: [string, string][] = [
  ["A imagem", "a textura 2 da Matéria: a luz laranja rompendo a matéria escura. Só o corte, sem retoque: pelo centro no 16:9, na luz no 9:16"],
  ["A logo", "é a peça. No 16:9, a horizontal em 10 × 2 campos; no 9:16, a vertical em 6 campos de largura. Assentada na linha, sobre o véu"],
  ["A informação", "a frase no alto, à direita; Sala Téra e o endereço no pé. Téra Texto, na linha de informação"],
  ["O movimento", "só o acervo: a imagem se monta pela Nuvem (3A), a logo entra pela Luz (1B), o texto pela Palavra (2A). A câmera avança devagar, num movimento só; laço de 11,2 s, parado e animado"],
];

/* no site (07/12): a logo do KV entra e sai pelo Aparecimento, no lugar da Logo B (descartada). O PDF segue com REGRAS_KV até ser revisto */
export const REGRAS_KV_SITE: [string, string][] = REGRAS_KV.map(([a, b]) => [a, a === "O movimento"
  ? "a imagem se monta pela Nuvem (3A); a logo se abre letra a letra, na ordem da leitura (o Aparecimento, p. 9), e se fecha do mesmo jeito; o texto entra pela Palavra (2A). A câmera avança devagar, num movimento só; laço de 11,2 s, parado e animado"
  : b]);

/* a direção de imagem (p. 25, 07/12): toda imagem passa pela Matéria. A receita: a foto da sala + a configuração guardada = a cena.
   As três fotos da Sala Abaixo são de Carol Cerejo (4, 6 e 7). A configuração é a mesma base do gerador (textura-fios-trama);
   só a foto e a variação mudam (scripts/acervo/salas.mjs). Os vídeos inteiros e as configurações estão em
   ENTREGA/0-briefing-documentacao/passo-a-passo-2026-12-03/acervo-movimento/cena-fotos. Só o corte, sem retoque. */
const IMG = "/sistema/pdf/imagem/", IMG_V = "/media/imagem/";
export type Receita = { id: string; foto: string; credito: string; n: number; tom: string; sobre: string };
export const RECEITA_IMAGEM: Receita[] = [
  { id: "sala-de-led", foto: "Sala de LED", credito: "Carol Cerejo 4", n: 22626, tom: "Subsolo", sobre: "a matéria escura, os fios acesos pela parede de LED" },
  { id: "saguao", foto: "Saguão", credito: "Carol Cerejo 6", n: 1, tom: "Ocre", sobre: "os pilares e a luz quente viram fios dourados" },
  { id: "escada", foto: "Escada", credito: "Carol Cerejo 7", n: 34, tom: "Cimento", sobre: "o concreto e a escada rolante, em cinza, com o laranja da luz" },
];
export const fotoDe = (r: Receita) => `${IMG}foto-${r.id}.jpg`;
export const cenaDe = (r: Receita, f: "16x9" | "9x16" = "16x9") => `${IMG}cena-${r.id}_${f}.jpg`;
export const videoDe = (r: Receita, f: "16x9" | "9x16" = "16x9") => `${IMG_V}cena-${r.id}_${f}.mp4`;
/* as duas bases da textura: o escuro e o claro */
export const BASES_IMAGEM: [string, string, string][] = [
  ["Subsolo", `${IMG}textura-subsolo.jpg`, "o escuro: o fundo do movimento"],
  ["Cal", `${IMG}textura-cal.jpg`, "o claro: o fundo das redes. O preto vira cal e cada fio mantém o seu matiz"],
];
export const REGRAS_IMAGEM: [string, string][] = [
  ["Tudo pela Matéria", "a foto da sala é a matéria-prima, nunca a peça: entra na Matéria e sai em fios e luz. Nunca a foto ou o vídeo crus, nunca mockup de aparelho"],
  ["A receita", "a foto + a configuração guardada = a cena. A configuração (a base, a variação, a câmera, a camada e o movimento) vale para qualquer foto da sala"],
  ["De onde vem", "só o nosso: as fotos de Carol Cerejo e os renders da Matéria. Nada de banco de imagem nem da internet; os créditos junto da imagem"],
  ["As duas bases", "Subsolo, o escuro, é o fundo do movimento; Cal, o claro, o das redes (no Instagram, nunca o fundo preto)"],
  ["A cor", "a da matéria, na paleta terrosa; os acontecimentos (azul, verde, rosa) só na imagem, como detalhe, nunca na logo nem no texto"],
  ["Na peça", "a imagem cobre o campo inteiro: só o corte, sem retoque, sem borda nem moldura. Sob o texto, um véu do pé para cima, da cor da base"],
  ["Não usar", "o cal sobre uma foto (vira negativo) e a vista girada para o lado (apaga a cena)"],
];
