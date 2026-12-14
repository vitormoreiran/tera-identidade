/* O acervo oficial de movimento (06/12/2026): 4 pranchas × 3 variantes, no fundo escuro, em 16:9 e 9:16.
   Os vídeos inteiros e as configurações estão em ENTREGA/0-briefing-documentacao/passo-a-passo-2026-12-03/acervo-movimento;
   no site vão versões leves (public/media/acervo) e os quadros parados (public/sistema/pdf/acervo).
   As cenas saem da Matéria publicada (scripts/acervo/materia.mjs + cenas.json); logo, texto e as transições A e B,
   do compositor (scripts/acervo/acervo.html). O livro (p. 25 e p. 27) e o site leem daqui. */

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
      { id: "transicao-c-travessia", letra: "C", nome: "Travessia", dur: "6 s", sobre: "Sem efeito: a câmera sobe dos fios até a parede acesa." },
    ] },
  { id: "cena", n: 4, nome: "Cena", sobre: "A imagem de fundo, vista por três câmeras. Serve de fundo para tudo, ou sozinha.",
    vars: [
      { id: "cena-a-linhas", letra: "A", nome: "Linhas", dur: "10 s, em laço", sobre: "Lente fechada (40°) e girada: a matéria de muito perto, em diagonal, quase parada." },
      { id: "cena-b-leque", letra: "B", nome: "Leque", dur: "10 s", sobre: "Grande-angular (100°) dentro dos fios: o leque gira sempre para o mesmo lado." }, /* 10/12: o laço fecha numa fusão de 2 s (antes voltava de uma vez a cada 12 s) */
      { id: "cena-c-luz", letra: "C", nome: "Luz", dur: "12 s", sobre: "A parede de LED acesa; a câmera entra na luz devagar, sem voltar." },
    ] },
];

/* descartadas (07/12): a prancha Logo inteira. A Assinatura (1A) vai e volta pelas paredes; Luz (1B) e
   Matéria (1C), pouca qualidade, parecidas entre si e com mau uso da textura. Nem o site nem o PDF
   as mostram (o PDF passou a ler PRANCHAS_SITE e o KV do site em 08/12) */
export const DESCARTADAS = new Set(["logo-a-assinatura", "logo-b-luz", "logo-c-materia"]);
export const PRANCHAS_SITE: Prancha[] = PRANCHAS.map(P => ({ ...P, vars: P.vars.filter(V => !DESCARTADAS.has(V.id)) })).filter(P => P.vars.length > 0);

/* as regras do movimento (p. 25) */
/* 11/12 (pente fino): o site acerta o fundo e as transformações da logo; o PDF segue com REGRAS_MOVIMENTO */
export const REGRAS_MOVIMENTO_SITE = (): [string, string][] => REGRAS_MOVIMENTO.map(([a, b]) => [a, ({
  "O fundo": "Uma cena da sala, ou o Cal ou o Subsolo das peças do grid. Um vídeo não troca de fundo no meio.",   /* 11/12: coerência com as peças do grid em movimento, que têm fundo liso */
  "A logo": "Só com os movimentos da p. 10. Neles, a logo pode se montar, se desdobrar, aparecer pela luz ou atravessar a parede: são passagens, que terminam sempre na logo inteira. Em nenhum quadro ela se estica, gira, inclina ou muda de proporção.",
} as Record<string, string>)[a] ?? b]);
export const REGRAS_MOVIMENTO: [string, string][] = [
  ["O fundo", "Todo vídeo tem uma imagem da sala ao fundo, nunca uma cor lisa: a versão escura na sala e nas telas, a clara nos Reels. Um vídeo não troca de uma para a outra no meio."],
  ["A logo", "Sempre inteira, e só com os movimentos da p. 10. Nunca se deforma."],
  ["O texto", "Título na Téra Voz, informação na Téra Texto. Entra, troca e sai sempre nas mesmas linhas do grid."],
  ["O ritmo", "Um movimento só, contínuo, sem ir e voltar. Desacelera onde é para ler e nunca para de repente."],
  ["A troca", "Sem corte seco: a imagem se desfaz em pontos, uma faixa de luz atravessa a tela ou a câmera sobe até a parede acesa."],
  ["Os formatos", "Horizontal (16:9) e vertical (9:16), sem som."],
];

/* a imagem: como a cena é gerada na Matéria (p. 27) */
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

/* o key visual (p. 28, 7/12): a peça-base, feita só com o acervo. Fonte: scripts/key-visual (kv.html + kv.mjs, KV_F=16x9|9x16);
   os vídeos inteiros em ENTREGA/0-briefing-documentacao/passo-a-passo-2026-12-03/key-visual */
export const KV = { video: "/media/kv/tera-bradesco_key-visual_", quadro: "/sistema/pdf/kv/tera-bradesco_key-visual_", dur: "11,2 s, em laço" };
/* no site (07/12): o KV feito na ferramenta Key visual do Laboratório (6-ferramentas/key-visual), com o projeto
   scripts/key-visual/kv-escuro.json (render: scripts/key-visual/ferramenta.mjs). Dois estados, os dois no escuro:
   a transição não troca entre o preto e o branco. O PDF segue com KV até ser revisto */
/* 09/12: as duas expressões no KV (projeto scripts/key-visual/kv-duas.json): a v2-01 da primeira entrega e a textura 2 (os fios),
   ligadas pela Luz (a Nuvem saiu em 08/12). O anterior (key-visual-escuro) fica em public/media/kv */
export const KV_SITE = { video: "/media/kv/tera-bradesco_key-visual-duas_", quadro: "/sistema/site/kv/tera-bradesco_key-visual-duas_", dur: "18 s, em laço" };
export const REGRAS_KV: [string, string][] = [
  ["A imagem", "a textura 2 da Matéria: a luz laranja rompendo a matéria escura. Só o corte, sem retoque: pelo centro no 16:9, na luz no 9:16"],
  ["A logo", "É a peça. Na tela horizontal, a logo horizontal no tamanho grande; na vertical, a logo vertical com dois terços da largura da tela. Apoiada numa linha do grid, sobre o véu."],
  ["A informação", "a frase no alto, à direita; Sala Téra e o endereço no pé. Téra Texto, na linha de informação"],
  ["O movimento", "só o acervo: a imagem se monta pela Nuvem (3A), a logo entra pela Luz (1B), o texto pela Palavra (2A). A câmera avança devagar, num movimento só; laço de 11,2 s, parado e animado"],
];

/* no site e no PDF (desde 08/12): a logo do KV entra e sai pelo Aparecimento, no lugar da Logo B (descartada). O PDF segue com REGRAS_KV até ser revisto */
export const REGRAS_KV_SITE: [string, string][] = REGRAS_KV.map(([a, b]) => [a,
  a === "A imagem" ? "Duas imagens, uma depois da outra: a escada no corredor laranja, da primeira entrega, e os fios de uma textura da marca. As duas escuras, só cortadas, sem retoque."
  : a === "A informação" ? "No alto, à direita, uma frase por imagem: “Espetáculos multidimensionais” e “Um lugar para espetáculos que ainda não existem.” No pé, Sala Téra e o endereço. Tudo na Téra Texto."
  : a === "O movimento" ? "Uma imagem passa à outra por uma faixa de luz que atravessa a tela. A logo se abre e se fecha letra a letra (o Aparecimento, p. 10) e o texto entra palavra por palavra. A câmera avança devagar, e o vídeo se repete sem emenda."
  : b]);

/* as aplicações no site (07/12, pedido do cliente): a Assinatura em negativo atravessa a sala sobre a grade,
   (a grade da sala só posiciona, invisível) por cima das cenas claras do gerador de cenas (Escada e Sala de LED no Cal; a Escada no Cimento). Sem a Nuvem.
   Render: scripts/acervo/acervo.mjs, clipe aplicacao-assinatura. Só o site; o PDF segue com KV */
const APS = "/media/aplicacoes-assinatura/tera-bradesco_aplicacao-assinatura_";
export const APLICACAO_SITE = {
  "16x9": `${APS}escada-cal_16x9`, "32x17": `${APS}escada-cal_32x17`, "9x16": `${APS}led-cal_9x16`,
  posts: [`${APS}escada-cimento_4x5`, `${APS}primeira-v2-03_4x5`],   // 11/12: a cena clara uma vez só; a outra sobre a primeira entrega
  /* 09/12: a mesma Assinatura, em branco, sobre as imagens aprovadas da primeira entrega, com uma câmera lenta em loop (só desliza).
     Fundos: scripts/acervo/placas_primeira.py; render: acervo.mjs com &cena=primeira-<ref>&nq=384&logo=branco */
  primeira: [[`${APS}primeira-v2-01_16x9`, 16 / 9, "16:9 · o corredor (v2-01)"], [`${APS}primeira-v2-03_4x5`, 4 / 5, "4:5 · as faixas (v2-03)"], [`${APS}primeira-v2-02_9x16`, 9 / 16, "9:16 · a escada rolante (v2-02)"]] as [string, number, string][],
  dur: "12,8 s",
};
export const REGRAS_APLICACAO_SITE: [string, string][] = [
  ["A imagem", "As cenas claras, feitas no gerador a partir das fotos da sala: a Escada e a Sala de LED. Só cortadas, sem retoque."],
  ["A logo", "Preta sobre a cena clara. Atravessa a parede num movimento só, sem parar e sem voltar: a Assinatura (p. 10). Ao atravessar, ela sai pela borda: é passagem, não corte (p. 13). O quadro parado da peça é sempre a logo inteira."],
  ["A informação", "Sala Téra e o endereço no pé, na Téra Texto."],
  ["O movimento", "A câmera avança pela sala enquanto a logo atravessa. A cena não se desfaz."],
];

/* a direção de imagem (p. 27, 8/12): toda imagem passa pela Matéria. A receita: a foto da sala + a configuração guardada = a cena.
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
  ["Subsolo", `${IMG}textura-subsolo.jpg`, "o escuro: o fundo da sala e das telas"],
  ["Cal", `${IMG}textura-cal.jpg`, "o claro: o fundo das redes. O preto vira cal e cada fio mantém o seu matiz"],
];
/* 11/12 (pente fino): o site acerta a versão clara e a escura e os três casos da imagem na peça; o PDF segue com REGRAS_IMAGEM */
export const REGRAS_IMAGEM_SITE = (): [string, string][] => REGRAS_IMAGEM.map(([a, b]) => [a, ({
  "Escura ou clara": "Toda cena tem duas versões: a escura, com o véu escuro e a logo branca, e a clara, com o véu claro e a logo preta. As duas servem à sala, às telas e às redes. No Instagram, o fundo nunca é o preto liso: é sempre uma cena ou o Cal.",
  "Na peça": "Três casos: a imagem de fundo, que cobre a peça inteira; a parcial, que cobre a largura toda ou até a metade e termina numa linha do grid; e a imagem em bloco, dentro da margem, em 3 × 2 ou 6 × 4 campos (p. 20). Nos três, a imagem preenche a área inteira, só cortada, sem borda, moldura nem retoque. Sob o texto, um véu da cor do fundo sobe do pé da peça.",
} as Record<string, string>)[a] ?? b]);
export const REGRAS_IMAGEM: [string, string][] = [
  ["Nunca crua", "A foto da sala é a matéria-prima, nunca a peça. Nada de foto ou vídeo sem tratamento, nem de mockup de aparelho."],
  ["A cena", "É a foto tratada no Laboratório com uma configuração guardada: o modelo, a variação, a câmera e o movimento. A mesma configuração serve para qualquer foto da sala."],
  ["De onde vem", "Só imagens próprias: as fotos de Carol Cerejo e as cenas feitas a partir delas. Nada de banco de imagem nem da internet. O crédito vai junto da imagem."],
  ["Escura ou clara", "A escura, no Subsolo, é o fundo da sala e das telas; a clara, no Cal, é a mais usada nas redes. Na escura, a logo é branca; na clara, preta."]   /* 11/12: sem véu e sem a regra dos Reels claros, que os exemplos no Subsolo contradiziam */,
  ["A cor", "A cor dos fios é sempre da paleta. Os Acontecimentos aparecem só como detalhe, dentro da imagem."],
  ["Na peça", "A imagem cobre a área inteira, sem borda nem moldura, só cortada, sem retoque. Sob o texto, um véu da cor do fundo sobe do pé da peça."],
  ["Não usar", "Clarear uma foto por cima, porque ela vira negativo, e girar a câmera para o lado, porque a cena some."],
];
