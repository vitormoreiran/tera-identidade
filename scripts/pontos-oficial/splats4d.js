/* CÓPIA de 6-ferramentas/comum/splats4d.js (07/12/2026), só para os Pontos refeitos (scripts/pontos-oficial).
   O que muda: cada grão guarda o número da letra dele (forma.w), e há dois movimentos a mais:
     LETRAS  as fiadas por letra: cada letra chega inteira (nada corta a logo), alternando frente e fundo
     TRAMA   os grãos começam numa grade de pontos regular, na forma da logo, e escorrem para o lugar na ordem
   O laboratório continua com o original.

   TÉRA · a assinatura em milhões de pontos, em quatro dimensões
   O nome tem espessura (um módulo do Téra, H/6) e é feito de gaussianas: cada
   uma tem um lugar de repouso no volume das letras e uma trajetória no tempo.
   A trajetória é uma função do instante, calculada na placa de vídeo — não há
   simulação guardando estado —, então o quadro de um instante é sempre o
   mesmo: a prévia e o MP4 desenham igual, e qualquer quadro se refaz.

   Os pontos saem das letras de verdade (os glifos do compor.js), rasterizados
   numa máscara alta e sorteados com semente fixa:
     frente      a face da frente, que recebe a luz
     lados       as paredes das letras, com a normal tirada da borda da máscara
     miolo       o volume por dentro, para a matéria ter corpo ao se mexer
     fundo       a face de trás
   Cada ponto é um grão opaco, branco sobre preto, com profundidade (o da
   frente esconde o de trás) e um tom próprio: a superfície se lê granulada,
   como matéria, e não como um bloco liso.

   Os movimentos ficam no shader (MOVIMENTOS): cada um diz onde está e quanto
   aparece cada ponto num instante t, a partir do lugar de repouso dele.

   Os movimentos: Areia, Convergência, Vento, Fiadas, Origem, Impressão e
   Onda, e os que nascem da própria forma: Crescimento e Eco. Todos chegam na
   mesma ORDEM (de baixo, do centro, da esquerda ou ao acaso) e têm uma FORÇA
   (o quanto os grãos se afastam do lugar).

   A forma de cada letra vai junto com os grãos: a distância de cada um até a
   borda do traço (0 na borda, 1 no meio de um traço do Téra) e a direção do
   meio. É com isso que o Crescimento e o Eco seguem as letras, e não uma
   direção de fora.

   As opções (P): a duração da entrada, a ordem e a força, a chuva da Areia, o
   tamanho do grão, a luz e o contraste, o fundo (preto ou branco, a tinta
   sempre a outra), a lente e o percurso da câmera — fixa, ou chegando ao
   enquadramento final ao longo da entrada (em órbita, aproximando, descendo).
   O percurso também é função do instante: o MP4 o grava igual.

   O CINEMA. Os grãos são desenhados numa imagem intermediária (a luz de cada
   pixel e a distância dele à câmera), e o quadro final sai dela, como numa
   câmera de cinema:
     profundidade de campo  a lente foca numa distância (no nome, na frente
                            dele, ou puxando o foco durante a entrada); o que
                            está fora dela se abre num desfoque redondo
     rastro                 cada grão é esticado pelo caminho que fez enquanto
                            o obturador estava aberto (o movimento e a câmera),
                            e fica mais transparente quanto mais rápido
     contraluz              uma luz por trás acende as bordas das letras
     brilho                 o que passa do branco se espalha em volta
     película               a granulação, que muda a cada quadro (24 por
                            segundo), e a vinheta nos cantos
   A câmera também pode andar: dolly (aproxima devagar durante todo o ciclo),
   grua (sobe chegando), travelling (corre de lado), e tremer de leve, na mão.
   Tudo continua função do instante: o MP4 é exatamente a prévia. */

export const MOVIMENTOS = {parado: 0, areia: 1, convergencia: 2, vento: 3, fiadas: 4, origem: 5, impressao: 6, onda: 7, crescimento: 8, eco: 9, letras: 10, trama: 11};
export const ORDENS = {'de-baixo': 0, 'do-centro': 1, 'da-esquerda': 2, acaso: 3};

const WGSL = /* wgsl */`
struct U {
  vp: mat4x4f,
  res: vec2f, t: f32, mov: f32,
  luz: vec4f,        // direção da luz (xyz) e o ambiente
  p: vec4f,          // tamanho do ponto (mundo), intensidade, duração da entrada, altura da queda
  q: vec4f,          // y mínimo e máximo do nome, vento, largura do nome
  f: vec4f,          // a focal da projeção, a fração de chuva, a ordem, o fundo (0 preto, 1 branco)
  g: vec4f,          // a força do movimento, o módulo do Téra (H/6), a espessura do nome, a distância da câmera
  vpa: mat4x4f,      // a câmera no instante em que o obturador abriu (para o rastro)
  o: vec4f,          // a posição do olho, a força da contraluz
  c: vec4f,          // o tempo de obturador (s)
};
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> pos: array<vec4f>;   // xyz, semente
@group(0) @binding(2) var<storage, read> nor: array<vec4f>;   // normal, tipo
@group(0) @binding(3) var<storage, read> forma: array<vec4f>; // distância à borda (0 a 1), direção do meio do traço (x, y)

fn hash(n: u32) -> f32 {
  var x = n * 747796405u + 2891336453u;
  x = ((x >> ((x >> 28u) + 4u)) ^ x) * 277803737u;
  x = (x >> 22u) ^ x;
  return f32(x) / 4294967295.0;
}
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }

/* A ORDEM, comum a todos os movimentos: um número de 0 a 1 para cada grão,
   que diz quando ele chega — de baixo para cima (com uma inclinação suave do
   centro para os lados), do centro para fora, da esquerda para a direita (a
   ordem da leitura) ou ao acaso. Um pouco de acaso sempre, para a frente de
   chegada não ser uma linha reta. */
fn ordemDe(P: vec3f, i: u32) -> f32 {
  let h = sat((P.y - u.q.x) / max(1.0, u.q.y - u.q.x));
  let rx = P.x / max(1.0, u.q.w * 0.5);
  let ry = (h - 0.5) * 2.0 * (u.q.y - u.q.x) / max(1.0, u.q.w);
  let acaso = hash(i * 3u + 1u);
  var o = h * 0.82 + abs(rx) * 0.10;                                    // de baixo
  if (u.f.z > 0.5 && u.f.z < 1.5) { o = sat(length(vec2f(rx, ry))) * 0.92; }  // do centro para fora
  if (u.f.z > 1.5 && u.f.z < 2.5) { o = (rx + 1.0) * 0.5 * 0.8 + h * 0.12; }  // da esquerda (a leitura)
  if (u.f.z > 2.5) { o = hash(i * 3u + 9u) * 0.92; }                         // ao acaso
  return sat(o + acaso * 0.08);
}
// a hora de chegada e o progresso (0 na partida, 1 no lugar) de um grão que leva "vai" segundos no caminho
fn chegada(P: vec3f, i: u32, vai: f32) -> f32 { return vai + max(0.2, u.p.z - vai) * ordemDe(P, i); }
fn progresso(P: vec3f, i: u32, vai: f32, t: f32) -> f32 { return sat((t - (chegada(P, i, vai) - vai)) / vai); }
fn saida3(x: f32) -> f32 { let y = 1.0 - x; return 1.0 - y * y * y; }   // rápido no começo, assenta no fim
fn suave(x: f32) -> f32 { return x * x * (3.0 - 2.0 * x); }
fn esfera(i: u32) -> vec3f {                                             // uma direção ao acaso
  let a = hash(i * 5u + 21u) * 6.2831853;
  let z = hash(i * 5u + 22u) * 2.0 - 1.0;
  let r = sqrt(max(0.0, 1.0 - z * z));
  return vec3f(r * cos(a), r * sin(a), z);
}

/* AREIA. Os grãos caem do alto e enchem as letras na ordem escolhida: a
   superfície da areia sobe pelo nome. Como na areia de verdade, quase tudo
   pousa de perto: só uma fração dos grãos (a chuva, 6% por padrão) cai do
   alto, e é ela que se vê caindo. A queda acelera, com um vento leve que se
   desfaz no pouso. Antes de começar a cair, o grão não existe. */
fn areia(P: vec3f, i: u32, t: f32) -> vec4f {
  let chuva = hash(i * 3u + 4u) < u.f.y;
  let cair = select(0.22, 0.9, chuva);              // segundos de queda de cada grão
  let alto = select(u.p.w * 0.05, u.p.w, chuva);    // de onde ele cai, acima do lugar dele
  let chega = 0.9 + max(0.4, u.p.z - 0.9) * ordemDe(P, i);
  if (t >= chega) { return vec4f(P, 1.0); }
  let parte = chega - cair;
  if (t < parte) { return vec4f(P, 0.0); }
  let k = (chega - t) / cair;                       // 1 quando começa a cair, 0 no pouso
  let y = P.y + alto * (1.0 - (1.0 - k) * (1.0 - k));
  let x = P.x + (u.q.z + (hash(i * 3u + 2u) - 0.5) * 18.0) * k * k;
  let z = P.z + (hash(i * 3u + 3u) - 0.5) * 30.0 * k * k;
  return vec4f(x, y, z, sat((1.0 - k) * 4.0));
}

/* CONVERGÊNCIA. A matéria começa como uma nuvem solta em volta do nome e se
   junta nele, girando um pouco no caminho: cada grão parte de um ponto ao
   acaso numa esfera e chega ao lugar dele, rápido no começo e assentando. */
fn convergencia(P: vec3f, i: u32, t: f32) -> vec4f {
  let e = saida3(progresso(P, i, 1.7, t));
  let R = u.q.w * 0.42 * u.g.x * (0.35 + 0.65 * hash(i * 5u + 23u));
  let solto = esfera(i) * R * vec3f(1.0, 0.8, 0.45);     // achatada em profundidade: a nuvem não invade a câmera
  let giro = (1.0 - e) * 1.6;
  let c = cos(giro); let sn = sin(giro);
  let d = solto * (1.0 - e);
  let r = vec3f(d.x * c - d.z * sn, d.y, d.x * sn + d.z * c);
  return vec4f(P + r, sat(t / 0.35));
}

/* VENTO. O nome chega soprado da esquerda, como poeira: cada grão vem de longe,
   na direção do vento, ondulando, e assenta no lugar. */
fn vento(P: vec3f, i: u32, t: f32) -> vec4f {
  let k = 1.0 - saida3(progresso(P, i, 1.3, t));
  let longe = u.q.w * (0.9 + 0.6 * hash(i * 5u + 24u)) * u.g.x;
  let fase = hash(i * 5u + 25u) * 6.2831853;
  let x = P.x - longe * k;
  let y = P.y + sin(fase + k * 7.0) * u.g.y * 2.2 * k * u.g.x;
  let z = P.z + cos(fase * 1.3 + k * 5.0) * u.g.y * 3.0 * k * u.g.x;
  return vec4f(x, y, z, sat(t / 0.25) * sat((1.0 - k) * 3.0 + 0.15));
}

/* FIADAS. O Chapas, em grãos: o nome se divide nas fiadas do módulo do Téra
   (H/6). Cada fiada parte afastada em profundidade — uma à frente, uma atrás —
   e um pouco deslocada para o lado, com os grãos soltos; elas se fecham no
   plano na ordem escolhida, e os grãos assentam juntos. */
fn fiadas(P: vec3f, i: u32, t: f32) -> vec4f {
  let n = floor((P.y - u.q.x) / max(1.0, u.g.y));
  let lado = select(-1.0, 1.0, (u32(n) & 1u) == 0u);
  // a fiada inteira chega na mesma hora: a ordem é a do meio dela
  let meio = vec3f(P.x, u.q.x + (n + 0.5) * u.g.y, P.z);
  let e = saida3(sat((t - (chegada(meio, u32(n) * 7919u, 1.4) - 1.4)) / 1.4));
  let k = 1.0 - e;
  let solto = (vec3f(hash(i * 5u + 26u), hash(i * 5u + 27u), hash(i * 5u + 28u)) - 0.5) * u.g.y * 1.2 * k * k;
  return vec4f(P + vec3f(lado * u.q.w * 0.18 * u.g.x * k, 0.0, lado * u.q.w * 0.55 * u.g.x * k) + solto, sat(t / 0.3));
}

/* ORIGEM. Tudo sai de um ponto só, atrás do centro do nome, e se espalha até o
   lugar, passando um pouco e voltando. */
fn origem(P: vec3f, i: u32, t: f32) -> vec4f {
  let x = progresso(P, i, 1.4, t);
  let c1 = 1.70158 * u.g.x; let c3 = c1 + 1.0;
  let y = x - 1.0;
  let e = 1.0 + c3 * y * y * y + c1 * y * y;                      // passa e volta
  let centro = vec3f(0.0, (u.q.x + u.q.y) * 0.5, -u.g.z * 3.0);
  return vec4f(mix(centro, P, e), sat(x * 6.0));
}

/* IMPRESSÃO. Uma frente atravessa o nome na ordem escolhida, e os grãos
   aparecem atrás dela, chegando de um pouco à frente do plano, rápido — como
   uma impressão em camadas. */
fn impressao(P: vec3f, i: u32, t: f32) -> vec4f {
  let x = progresso(P, i, 0.35, t);
  if (x <= 0.0) { return vec4f(P, 0.0); }
  let k = 1.0 - saida3(x);
  return vec4f(P + vec3f(0.0, 0.0, u.g.z * 2.5 * u.g.x * k), 1.0);
}

/* ONDA. O nome inteiro já está lá, mas ondula em profundidade: uma onda corre
   pela leitura e vai se acalmando até o plano no fim da entrada. */
fn onda(P: vec3f, i: u32, t: f32) -> vec4f {
  let calma = 1.0 - suave(sat(t / max(0.2, u.p.z)));
  let fase = P.x / max(1.0, u.q.w) * 9.0 - t * 5.0 + (P.y - u.q.x) / max(1.0, u.q.y - u.q.x) * 2.0;
  let a = u.g.z * 2.2 * u.g.x * calma;
  return vec4f(P + vec3f(0.0, sin(fase * 0.5) * a * 0.25, sin(fase) * a), sat(t / 0.3));
}

/* um ruído suave, da posição (somas de senos em frequências que não se
   repetem): dá a frente de crescimento e às ondas um desenho orgânico, igual
   em todos os quadros */
fn ruido(xy: vec2f) -> f32 {
  let a = sin(xy.x * 0.031 + 1.7) * sin(xy.y * 0.027 + 0.3);
  let b = sin(xy.x * 0.067 - xy.y * 0.051 + 2.1) * 0.6;
  let c = sin(xy.x * 0.013 + xy.y * 0.019 + 4.2) * 0.8;
  return sat((a + b + c) / 4.8 + 0.5);
}

/* CRESCIMENTO. Cada letra nasce da linha do meio dos próprios traços e cresce
   até o contorno: o grão parte do meio do traço (empurrado para dentro pela
   distância que falta até lá) e chega ao lugar; os do meio chegam primeiro, os
   da borda por último, com a frente ondulando pelo ruído. O miolo incha em
   profundidade enquanto cresce e relaxa até o plano. */
fn crescimento(P: vec3f, i: u32, t: f32, c: vec4f) -> vec4f {
  let o = sat((1.0 - c.x) * 0.72 + ruido(P.xy) * 0.18 + ordemDe(P, i) * 0.10);
  let vai = 1.1;
  let chega = vai + max(0.2, u.p.z - vai) * o;
  let x = sat((t - (chega - vai)) / vai);
  if (x <= 0.0) { return vec4f(P, 0.0); }
  let e = saida3(x);
  let falta = (1.0 - c.x) * u.g.y * 0.5 * u.g.x;
  let dentro = vec3f(c.yz * falta, 0.0) * (1.0 - e);
  let infla = (1.0 - e) * c.x * u.g.z * 1.3 * u.g.x * select(-1.0, 1.0, P.z >= 0.0);
  return vec4f(P + dentro + vec3f(0.0, 0.0, infla), sat(x * 3.0));
}

/* ECO. A versão nativa da Onda: as ondas nascem no meio de cada traço e se
   propagam até o contorno de cada letra, em profundidade, como água num
   molde; vão se acalmando até o plano no fim da entrada. */
fn eco(P: vec3f, i: u32, t: f32, c: vec4f) -> vec4f {
  let calma = 1.0 - suave(sat(t / max(0.2, u.p.z)));
  let fase = c.x * 11.0 - t * 6.5 + ruido(P.xy) * 2.5;
  let a = u.g.z * 1.7 * u.g.x * calma * (0.35 + 0.65 * c.x);
  let ondula = sin(fase);
  return vec4f(P + vec3f(c.yz * ondula * a * 0.18, ondula * a * select(-1.0, 1.0, P.z >= 0.0)), sat(t / 0.3));
}

/* LETRAS. As fiadas por letra: cada letra (o glifo inteiro, com o número dela em forma.w) parte afastada em
   profundidade, uma à frente, a seguinte atrás, um pouco para o lado, e se fecha no plano na ordem da leitura
   (o Téra, o acento, o BRADESCO). Os grãos de uma letra andam juntos: a letra nunca se corta. */
fn letras(P: vec3f, i: u32, t: f32, c: vec4f) -> vec4f {
  let n = c.w;
  let lado = select(-1.0, 1.0, (u32(n + 0.5) & 1u) == 0u);
  let vai = 1.3;
  let parte = 0.1 + max(0.2, u.p.z - vai - 0.1) * sat(n / 12.0);
  let e = saida3(sat((t - parte) / vai));
  let k = 1.0 - e;
  let solto = (vec3f(hash(i * 5u + 26u), hash(i * 5u + 27u), hash(i * 5u + 28u)) - 0.5) * u.g.y * 0.5 * k * k;
  return vec4f(P + vec3f(lado * u.q.w * 0.12 * u.g.x * k, 0.0, lado * u.q.w * 0.5 * u.g.x * k) + solto, sat((t - parte) / 0.25));
}

/* TRAMA. O começo é uma grade de pontos regular (o passo é 3/4 do módulo do Téra), na forma da logo, um pouco
   atrás do plano: cada grão parte do ponto da grade mais perto dele. A grade escorre para o lugar na ordem
   escolhida, e o desenho sai dos pontos. Nada é ao acaso: o começo já é a logo, em grade. */
fn trama(P: vec3f, i: u32, t: f32) -> vec4f {
  let s = u.g.y * 0.75;
  let no = vec3f(round(P.x / s) * s, round(P.y / s) * s, -u.g.z * 2.0);
  let e = saida3(progresso(P, i, 1.5, t));
  return vec4f(mix(no, P, e), sat(t / 0.4));
}

fn noTempo(P: vec3f, s: f32, i: u32, t: f32) -> vec4f {
  let m = u32(u.mov + 0.5);
  switch m {
    case 1u: { return areia(P, i, t); }
    case 2u: { return convergencia(P, i, t); }
    case 3u: { return vento(P, i, t); }
    case 4u: { return fiadas(P, i, t); }
    case 5u: { return origem(P, i, t); }
    case 6u: { return impressao(P, i, t); }
    case 7u: { return onda(P, i, t); }
    case 8u: { return crescimento(P, i, t, forma[i]); }
    case 9u: { return eco(P, i, t, forma[i]); }
    case 10u: { return letras(P, i, t, forma[i]); }
    case 11u: { return trama(P, i, t); }
    default: { return vec4f(P, 1.0); }
  }
}

struct Saida {
  @builtin(position) clip: vec4f,
  @location(0) uv: vec2f,       // no grão: x ao longo do rastro, y de través, em raios
  @location(1) cor: f32,
  @location(2) meio: f32,       // meio comprimento do rastro, em raios
  @location(3) cob: f32,        // a cobertura: 1 no grão parado, menos no rastro
  @location(4) prof: f32,       // a distância à câmera
  @location(5) @interpolate(flat) id: u32,
};
const CANTOS = array<vec2f, 6>(vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0), vec2f(-1.0, -1.0), vec2f(1.0, 1.0), vec2f(-1.0, 1.0));

@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> Saida {
  let a = pos[ii]; let b = nor[ii];
  let q = noTempo(a.xyz, a.w, ii, u.t);
  var o: Saida;
  o.clip = vec4f(2.0, 2.0, 2.0, 1.0); o.uv = vec2f(0.0); o.cor = 0.0; o.meio = 0.0; o.cob = 1.0; o.prof = 0.0; o.id = ii;
  let c = u.vp * vec4f(q.xyz, 1.0);
  if (q.w <= 0.0 || c.w <= 0.001) { return o; }
  // a luz: Lambert com um pouco de ambiente; o miolo (tipo 2) só pega o ambiente
  let n = normalize(b.xyz);
  let lam = max(0.0, dot(n, normalize(u.luz.xyz)));
  var luz = select(u.luz.w + (1.0 - u.luz.w) * lam, u.luz.w * 0.8, b.w > 1.5 && b.w < 2.5);
  // a contraluz: acende o que está de lado para a câmera, mais do lado oposto à luz principal (só a frente e as paredes)
  if (u.o.w > 0.0 && b.w < 1.5) {
    let V = normalize(u.o.xyz - q.xyz);
    let Lb = normalize(vec3f(-u.luz.x, 0.55, -0.75));
    let borda = 1.0 - sat(dot(n, V));
    luz += u.o.w * borda * borda * (0.35 + 0.65 * max(0.0, dot(n, Lb)));
  }
  // o tom de cada grão varia um pouco: é o que faz a superfície parecer matéria
  o.cor = luz * u.p.y * (0.78 + 0.44 * hash(ii * 7u + 11u));
  // o ponto tem tamanho no mundo; na tela, encolhe com a distância (entre um pixel e o triplo do grão no plano do nome)
  let base = u.p.x * u.f.x * u.res.y * 0.5;
  let px = clamp(base / c.w, 1.0, max(1.5, base / max(1.0, u.g.w) * 3.0));
  // o rastro: onde o grão estava quando o obturador abriu, na câmera daquele instante
  let meia = u.res * 0.5;
  let s1 = c.xy / c.w * meia;
  var s0 = s1;
  if (u.c.x > 0.0) {
    let qa = noTempo(a.xyz, a.w, ii, u.t - u.c.x);
    let ca = u.vpa * vec4f(qa.xyz, 1.0);
    if (qa.w > 0.0 && ca.w > 0.001) { s0 = ca.xy / ca.w * meia; }
  }
  let d = s1 - s0;
  let ld = length(d);
  let meio = min(ld, 0.12 * u.res.y) * 0.5;
  let dir = select(vec2f(1.0, 0.0), d / max(ld, 0.0001), ld > 0.01);
  let nrm = vec2f(-dir.y, dir.x);
  var cantos = CANTOS;
  let k = cantos[vi];
  let p = s1 - dir * meio + dir * k.x * (meio + px) + nrm * k.y * px;
  o.clip = vec4f(p / meia * c.w, c.z, c.w);
  o.uv = vec2f(k.x * (meio + px) / px, k.y);
  o.meio = meio / px;
  // a mesma quantidade de matéria espalhada pelo rastro (um pouco mais, para o rastro se ler)
  o.cob = min(1.0, 1.4 * 3.14159 * px / (3.14159 * px + 4.0 * meio));
  o.prof = c.w;
  return o;
}
@fragment fn fs(e: Saida) -> @location(0) vec4f {
  // o grão: um disco (esticado em cápsula no rastro), um pouco mais escuro na borda
  let x = max(0.0, abs(e.uv.x) - e.meio);
  let r2 = x * x + e.uv.y * e.uv.y;
  if (r2 > 1.0) { discard; }
  // o rastro é translúcido: cada pixel dele fica ou não, na proporção da cobertura (e o da frente ainda esconde o de trás)
  if (e.cob < 1.0 && hash(u32(e.clip.x) * 1973u + u32(e.clip.y) * 9277u + e.id * 26699u) > e.cob) { discard; }
  // a luz do grão, sem teto (o brilho usa o que passa do branco) e a distância, para o foco
  let v = max(0.0, e.cor * (1.0 - 0.3 * r2));
  return vec4f(v, v, v, e.prof);
}
`;

/* OS PASSES DO CINEMA, sobre a imagem dos grãos (rgb: a luz; a: a distância à câmera).
   Um triângulo cobre a tela; o brilho é feito em um quarto da resolução. */
const TELA = /* wgsl */`
struct V { @builtin(position) p: vec4f, @location(0) uv: vec2f };
@vertex fn tela(@builtin(vertex_index) i: u32) -> V {
  var c = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  var v: V; v.p = vec4f(c[i], 0.0, 1.0); v.uv = vec2f(c[i].x * 0.5 + 0.5, 0.5 - c[i].y * 0.5);
  return v;
}
fn hash(n: u32) -> f32 {
  var x = n * 747796405u + 2891336453u;
  x = ((x >> ((x >> 28u) + 4u)) ^ x) * 277803737u;
  x = (x >> 22u) ^ x;
  return f32(x) / 4294967295.0;
}
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
`;
// o brilho: só o que passa do branco, reduzido a um quarto
const BRILHO = /* wgsl */`
@group(0) @binding(0) var cena: texture_2d<f32>;
@group(0) @binding(1) var amostra: sampler;
@fragment fn brilho(e: V) -> @location(0) vec4f {
  let t = 1.0 / vec2f(textureDimensions(cena));
  var c = textureSampleLevel(cena, amostra, e.uv + t * vec2f(-1.0, -1.0), 0.0).rgb + textureSampleLevel(cena, amostra, e.uv + t * vec2f(1.0, -1.0), 0.0).rgb
        + textureSampleLevel(cena, amostra, e.uv + t * vec2f(-1.0, 1.0), 0.0).rgb + textureSampleLevel(cena, amostra, e.uv + t * vec2f(1.0, 1.0), 0.0).rgb;
  return vec4f(max(vec3f(0.0), c * 0.25 - vec3f(0.8)), 1.0);
}
`;
// o desfoque do brilho: gaussiano em uma direção (dois de ida e volta, cada vez mais largos)
const BORRAR = /* wgsl */`
struct B { dir: vec2f, _p: vec2f };
@group(0) @binding(0) var<uniform> b: B;
@group(0) @binding(1) var fonte: texture_2d<f32>;
@group(0) @binding(2) var amostra: sampler;
@fragment fn borrar(e: V) -> @location(0) vec4f {
  let t = b.dir / vec2f(textureDimensions(fonte));
  var c = textureSampleLevel(fonte, amostra, e.uv, 0.0).rgb * 0.2270270;
  c += (textureSampleLevel(fonte, amostra, e.uv + t * 1.3846154, 0.0).rgb + textureSampleLevel(fonte, amostra, e.uv - t * 1.3846154, 0.0).rgb) * 0.3162162;
  c += (textureSampleLevel(fonte, amostra, e.uv + t * 3.2307692, 0.0).rgb + textureSampleLevel(fonte, amostra, e.uv - t * 3.2307692, 0.0).rgb) * 0.0702703;
  return vec4f(c, 1.0);
}
`;
/* o quadro final: a profundidade de campo (cada pixel junta os vizinhos cujo
   desfoque chega até ele; o que está atrás não invade o que está em foco), o
   brilho, a película e o fundo (no branco, a luz vira tinta) */
const FINAL = /* wgsl */`
struct C { res: vec2f, t: f32, fundo: f32, foco: f32, abertura: f32, maxCoc: f32, brilho: f32, pelicula: f32, _a: f32, _b: f32, _c: f32 };
@group(0) @binding(0) var<uniform> k: C;
@group(0) @binding(1) var cena: texture_2d<f32>;
@group(0) @binding(2) var halo: texture_2d<f32>;
@group(0) @binding(3) var amostra: sampler;
// o raio do desfoque (px) de um ponto a uma distância z; o vazio desfoca o máximo
fn coc(z: f32) -> f32 { return select(min(k.maxCoc, k.abertura * abs(z - k.foco) / max(z, 1.0) * k.res.y), k.maxCoc, z > 5.0e4); }
@fragment fn quadro(e: V) -> @location(0) vec4f {
  let ip = vec2i(e.p.xy);
  let lim = vec2i(k.res) - vec2i(1);
  let c0 = textureLoad(cena, ip, 0);
  var cor = c0.rgb;
  if (k.abertura > 0.0) {
    let r0 = coc(c0.a);
    if (r0 > 0.6) {
      var soma = c0.rgb; var peso = 1.0;
      let giro = hash(u32(ip.x) * 7919u + u32(ip.y) * 104729u) * 6.2831853;
      for (var s = 0u; s < 40u; s++) {
        let r = sqrt((f32(s) + 0.5) / 40.0) * r0;
        let a = f32(s) * 2.3999632 + giro;
        let q = clamp(ip + vec2i(round(vec2f(cos(a), sin(a)) * r)), vec2i(0), lim);
        let cs = textureLoad(cena, q, 0);
        var w = sat(coc(cs.a) - r + 1.0);
        if (cs.a > c0.a + 1.0) { w = min(w, sat(r0 - r + 1.0)); }
        soma += cs.rgb * w; peso += w;
      }
      cor = soma / peso;
    }
  }
  let uv = e.p.xy / k.res;
  cor += textureSampleLevel(halo, amostra, uv, 0.0).rgb * k.brilho;
  var vin = 1.0;
  if (k.pelicula > 0.0) {
    // a película: o alto rola devagar até o branco, em vez de bater nele
    cor = cor / (vec3f(1.0) + max(vec3f(0.0), cor - vec3f(0.8)) * 0.9);
    let d = length((uv - 0.5) * vec2f(1.0, k.res.y / k.res.x) * 2.0);
    vin = 1.0 - 0.42 * k.pelicula * smoothstep(0.35, 1.2, d);
  }
  let x = clamp(cor, vec3f(0.0), vec3f(1.0));
  var c = select(x, vec3f(1.0) - x * 0.92, k.fundo > 0.5) * vin;
  if (k.pelicula > 0.0) {
    let n = u32(floor(k.t * 24.0));
    let g = (hash((u32(ip.x) * 73856093u) ^ (u32(ip.y) * 19349663u) ^ (n * 83492791u)) - 0.5) * 0.07 * k.pelicula;
    c += vec3f(g * (0.3 + 0.7 * sqrt(sat(dot(c, vec3f(0.333))))));
  }
  return vec4f(clamp(c, vec3f(0.0), vec3f(1.0)), 1.0);
}
`;

/* os pontos, sorteados das letras: máscara do layout, frente, lados, miolo e fundo */
function sorteio(semente){
  let s = semente >>> 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function pontosDe(lay, {n = 2_000_000, H = 139.742, espessura = H / 6, resolucao = 2400, semente = 7} = {}){
  const c = lay.caixa, lw = c.x1 - c.x0, lh = c.y1 - c.y0, k = resolucao / lw;
  const W = resolucao, Hh = Math.ceil(lh * k) + 2;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
  const g = cv.getContext('2d', {willReadFrequently: true});
  // cada letra pintada com o número dela no vermelho: a máscara diz também de qual letra é o pixel
  lay.glifos.forEach((gl, n) => { g.fillStyle = `rgb(${n + 1},0,0)`; g.setTransform(k * gl.s, 0, 0, k * gl.s, (gl.tx - c.x0) * k, (gl.ty - c.y0) * k + 1); g.fill(new Path2D(gl.d)); });
  const px = g.getImageData(0, 0, W, Hh).data, dentro = new Uint8Array(W * Hh), letra = new Uint8Array(W * Hh);
  for (let i = 0; i < W * Hh; i++){ dentro[i] = px[i * 4 + 3] > 127 ? 1 : 0; letra[i] = Math.max(0, px[i * 4] - 1); }
  // os pixels de dentro e os da borda (os que têm um vizinho de fora), com a normal da borda
  const dentroL = [], bordaL = [], bordaN = [];
  for (let y = 1; y < Hh - 1; y++) for (let x = 1; x < W - 1; x++){
    const i = y * W + x; if (!dentro[i]) continue;
    dentroL.push(i);
    let nx = 0, ny = 0;
    if (!dentro[i - 1]) nx -= 1; if (!dentro[i + 1]) nx += 1; if (!dentro[i - W]) ny -= 1; if (!dentro[i + W]) ny += 1;
    if (nx || ny){ bordaL.push(i); bordaN.push(nx, ny); }
  }
  /* a distância de cada pixel de dentro até a borda (chanfro em duas passadas),
     para a forma: 0 na borda, 1 no meio do traço mais grosso da própria letra
     (cada letra medida pela espessura dela: o bradesco, mais fino, cresce junto) */
  const dist = new Float32Array(W * Hh);
  for (let i = 0; i < W * Hh; i++) dist[i] = dentro[i] ? 1e6 : 0;
  // a moldura da imagem conta como fora: sem isso, o pixel da borda fica com distância infinita
  for (let x = 0; x < W; x++){ dist[x] = 0; dist[(Hh - 1) * W + x] = 0; }
  for (let y = 0; y < Hh; y++){ dist[y * W] = 0; dist[y * W + W - 1] = 0; }
  for (let y = 1; y < Hh - 1; y++) for (let x = 1; x < W - 1; x++){ const i = y * W + x; if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - W] + 1, dist[i - W - 1] + 1.414, dist[i - W + 1] + 1.414); }
  for (let y = Hh - 2; y > 0; y--) for (let x = W - 2; x > 0; x--){ const i = y * W + x; if (dist[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + W] + 1, dist[i + W + 1] + 1.414, dist[i + W - 1] + 1.414); }
  const meioDe = new Float32Array(256);
  for (let i = 0; i < W * Hh; i++) if (dentro[i] && dist[i] > meioDe[letra[i]]) meioDe[letra[i]] = dist[i];
  const P = new Float32Array(n * 4), N = new Float32Array(n * 4), C = new Float32Array(n * 4), rnd = sorteio(semente);
  const cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2, e = espessura / 2;
  // as proporções: a frente recebe mais pontos (é o que se lê); os lados dão o volume
  const fatias = [['frente', 0.42], ['lados', 0.26], ['miolo', 0.2], ['fundo', 0.12]];
  let j = 0;
  for (const [tipo, f] of fatias){
    const m = tipo === 'fundo' ? n - j : Math.round(n * f);
    for (let q = 0; q < m && j < n; q++, j++){
      const borda = tipo === 'lados', lista = borda ? bordaL : dentroL, idx = Math.floor(rnd() * lista.length), i = lista[idx];
      const x = (i % W + rnd()) / k + c.x0, y = (Math.floor(i / W) + rnd() - 1) / k + c.y0;
      const z = tipo === 'frente' ? e : tipo === 'fundo' ? -e : (rnd() * 2 - 1) * e;
      P.set([x - cx, -(y - cy), z, rnd()], j * 4);
      // a forma: a distância à borda e a direção do meio do traço (o gradiente do campo; no mundo, y para cima)
      const gx = dist[i + 1] - dist[i - 1], gy = dist[i + W] - dist[i - W], gl = Math.hypot(gx, gy) || 1;
      C.set([Math.min(1, dist[i] / Math.max(1, meioDe[letra[i]])), gx / gl, -gy / gl, letra[i]], j * 4);   // w: o número da letra (a ordem dos glifos)
      if (borda){ const nx = bordaN[idx * 2], ny = -bordaN[idx * 2 + 1], l = Math.hypot(nx, ny) || 1; N.set([nx / l, ny / l, 0, 1], j * 4); }
      else N.set([0, 0, tipo === 'fundo' ? -1 : 1, tipo === 'miolo' ? 2 : tipo === 'fundo' ? 3 : 0], j * 4);
    }
  }
  return {P, N, C, n, largura: lw, altura: lh, ymin: -(c.y1 - cy), ymax: -(c.y0 - cy), modulo: H / 6, espessura};
}

/* matrizes, em colunas (como o WGSL lê) */
function perspectiva(fovY, asp, perto, longe){
  const f = 1 / Math.tan(fovY / 2), nf = 1 / (perto - longe);
  return [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, longe * nf, -1, 0, 0, longe * perto * nf, 0];
}
function olhar(olho, alvo, cima){
  const sub = (a, b) => a.map((v, i) => v - b[i]), nor = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const z = nor(sub(olho, alvo)), x = nor(cruz(cima, z)), y = cruz(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, olho), -dot(y, olho), -dot(z, olho), 1];
}
function mult(a, b){
  const r = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) r[c * 4 + l] += a[k * 4 + l] * b[c * 4 + k];
  return r;
}

/* O palco: um canvas WebGPU, os pontos e a câmera. desenhar(t) faz o quadro do
   instante t (s); a câmera gira em volta do nome (az, el em graus). */
export async function palco(canvas){
  if (!navigator.gpu) throw new Error('Este navegador não tem WebGPU.');
  const adaptador = await navigator.gpu.requestAdapter({powerPreference: 'high-performance'});
  if (!adaptador) throw new Error('Sem placa de vídeo disponível para WebGPU.');
  const dev = await adaptador.requestDevice({requiredLimits: {maxStorageBufferBindingSize: adaptador.limits.maxStorageBufferBindingSize, maxBufferSize: adaptador.limits.maxBufferSize}});
  const ctx = canvas.getContext('webgpu'), formato = navigator.gpu.getPreferredCanvasFormat();
  ctx.configure({device: dev, format: formato, alphaMode: 'opaque'});
  const modulo = dev.createShaderModule({code: WGSL}), CENA = 'rgba16float', U = GPUTextureUsage;
  const pipe = dev.createRenderPipeline({layout: 'auto', vertex: {module: modulo, entryPoint: 'vs'},
    fragment: {module: modulo, entryPoint: 'fs', targets: [{format: CENA}]}, primitive: {topology: 'triangle-list'},
    depthStencil: {format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less'}});
  const passe = (code, entrada, fmt) => { const m = dev.createShaderModule({code: TELA + code});
    return dev.createRenderPipeline({layout: 'auto', vertex: {module: m, entryPoint: 'tela'}, fragment: {module: m, entryPoint: entrada, targets: [{format: fmt}]}, primitive: {topology: 'triangle-list'}}); };
  const pBrilho = passe(BRILHO, 'brilho', CENA), pBorrar = passe(BORRAR, 'borrar', CENA), pFinal = passe(FINAL, 'quadro', formato), pCaptura = passe(FINAL, 'quadro', 'rgba8unorm');
  const amostra = dev.createSampler({magFilter: 'linear', minFilter: 'linear', addressModeU: 'clamp-to-edge', addressModeV: 'clamp-to-edge'});
  const uni = dev.createBuffer({size: 256, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST});
  const uniF = dev.createBuffer({size: 48, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST});
  const dirs = [[1.5, 0], [0, 1.5], [3.5, 0], [0, 3.5]].map(d => { const b = dev.createBuffer({size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST}); dev.queue.writeBuffer(b, 0, new Float32Array([...d, 0, 0])); return b; });
  // as imagens intermediárias, refeitas quando o tamanho muda
  let T = null;
  function alvos(w, h){
    if (T && T.w === w && T.h === h) return T;
    if (T) for (const x of [T.cena, T.prof, T.b1, T.b2]) x.destroy();
    const tex = (W, H) => dev.createTexture({size: [W, H], format: CENA, usage: U.RENDER_ATTACHMENT | U.TEXTURE_BINDING});
    const cena = tex(w, h), b1 = tex(Math.ceil(w / 4), Math.ceil(h / 4)), b2 = tex(Math.ceil(w / 4), Math.ceil(h / 4));
    const prof = dev.createTexture({size: [w, h], format: 'depth24plus', usage: U.RENDER_ATTACHMENT});
    const bg = (p, rs) => dev.createBindGroup({layout: p.getBindGroupLayout(0), entries: rs.map((resource, binding) => ({binding, resource}))});
    T = {w, h, cena, prof, b1, b2,
      gBrilho: bg(pBrilho, [cena.createView(), amostra]),
      borrar: [[b1, b2], [b2, b1], [b1, b2], [b2, b1]].map(([de, para], i) => ({para, g: bg(pBorrar, [{buffer: dirs[i]}, de.createView(), amostra])})),
      gFinal: bg(pFinal, [{buffer: uniF}, cena.createView(), b1.createView(), amostra]),
      gCaptura: bg(pCaptura, [{buffer: uniF}, cena.createView(), b1.createView(), amostra])};
    return T;
  }
  let nuvem = null, grupo = null, bufP = null, bufN = null, bufC = null;

  const P = {mov: 'parado', az: 24, el: 12, dist: 1, tamanho: 1.0, intensidade: 1.22, entrada: 3.6, pausa: 1.4, queda: 260, vento: 40, luz: [-0.45, 0.55, 0.7], ambiente: 0.28,
             chuva: 0.06, ordem: 'de-baixo', forca: 1, fundo: 'preto', lente: 28, percurso: 'fixa', mao: false, mira: [0, 0, 0],
             // o cinema: tudo desligado por padrão (a página liga)
             abertura: 0, foco: 'nome', obturador: 0, brilho: 0, contraluz: 0, pelicula: 0};
  // o percurso: a câmera chega ao enquadramento escolhido ao longo da entrada (o dolly, ao longo do ciclo todo)
  const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  function camera(t){
    const r = 1 - suave(t / Math.max(0.1, P.entrada));
    let az = P.az, el = P.el, dist = P.dist, ax = 0, rol = 0;
    if (P.percurso === 'orbita') az += 55 * r;
    if (P.percurso === 'desce') el += 38 * r;
    if (P.percurso === 'aproxima') dist *= 1 + 0.9 * r;
    if (P.percurso === 'dolly'){ const x = Math.max(0, Math.min(1, t / (P.entrada + P.pausa))), s = 1 - (1 - x) * (1 - x); dist *= 1.24 - 0.24 * s; az += 7 * (1 - s); }
    if (P.percurso === 'grua'){ el += -24 * r; dist *= 1 + 0.3 * r; }
    if (P.percurso === 'travelling'){ ax = -(nuvem?.largura || 0) * 0.42 * r; az += 16 * r; }
    // na mão: um tremor lento, de senos que não se repetem (o mesmo em cada instante)
    if (P.mao){
      az += 0.55 * Math.sin(t * 1.31 + 0.4) + 0.25 * Math.sin(t * 2.93 + 1.1);
      el += 0.4 * Math.sin(t * 1.07 + 2.0) + 0.18 * Math.sin(t * 3.37);
      dist *= 1 + 0.008 * Math.sin(t * 0.71 + 0.5);
      rol = 0.0035 * Math.sin(t * 0.89 + 1.3);
    }
    return {az, el, dist, ax, rol};
  }
  function carregar(dados){
    nuvem = dados;
    bufP?.destroy(); bufN?.destroy(); bufC?.destroy();
    bufP = dev.createBuffer({size: dados.P.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST});
    bufN = dev.createBuffer({size: dados.N.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST});
    bufC = dev.createBuffer({size: dados.C.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST});
    dev.queue.writeBuffer(bufP, 0, dados.P); dev.queue.writeBuffer(bufN, 0, dados.N); dev.queue.writeBuffer(bufC, 0, dados.C);
    grupo = dev.createBindGroup({layout: pipe.getBindGroupLayout(0), entries: [{binding: 0, resource: {buffer: uni}}, {binding: 1, resource: {buffer: bufP}}, {binding: 2, resource: {buffer: bufN}}, {binding: 3, resource: {buffer: bufC}}]});
  }
  let ultimo = {D: 1, fov: 0.5};
  // a câmera de um instante: a matriz, o olho e a distância ao alvo
  function vista(t, asp, fov){
    const cam = camera(t);
    // a distância que põe o nome em 62% da largura (e 50% da altura) do quadro
    const D = Math.max((nuvem.largura / 2 / 0.62) / (Math.tan(fov / 2) * asp), (nuvem.altura / 2 / 0.5) / Math.tan(fov / 2)) * cam.dist;
    // a mira: a câmera pode olhar para qualquer ponto (arrastar com o botão direito), não só para o centro do nome
    const az = cam.az * Math.PI / 180, el = cam.el * Math.PI / 180, alvo = [cam.ax + P.mira[0], P.mira[1], P.mira[2]];
    const olho = [alvo[0] + D * Math.sin(az) * Math.cos(el), alvo[1] + D * Math.sin(el), alvo[2] + D * Math.cos(az) * Math.cos(el)];
    // os planos de corte acompanham o zoom: de muito perto (o grão) a muito longe, o nome inteiro cabe
    const tam = Math.hypot(nuvem.largura, nuvem.altura) + Math.hypot(...P.mira);
    ultimo = {D, fov};
    return {vp: mult(perspectiva(fov, asp, D * 0.02, D * 2 + tam * 2), olhar(olho, alvo, [Math.sin(cam.rol), Math.cos(cam.rol), 0])), olho, D};
  }
  /* A CAPTURA, para o MP4: o quadro final vai para uma imagem própria e é lido
     de volta da placa de vídeo, pixel a pixel. Não depende da cópia do canvas,
     que no Chrome pode sair vazia (o vídeo ficava todo verde). */
  let cap = null;
  function captura(w, h){
    if (cap && cap.w === w && cap.h === h) return cap;
    cap?.tex.destroy(); cap?.buf.destroy();
    const linha = Math.ceil(w * 4 / 256) * 256;
    cap = {w, h, linha,
      tex: dev.createTexture({size: [w, h], format: 'rgba8unorm', usage: U.RENDER_ATTACHMENT | U.COPY_SRC}),
      buf: dev.createBuffer({size: linha * h, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST})};
    return cap;
  }
  async function capturar(t){
    const c = captura(canvas.width, canvas.height);
    desenhar(t, c);
    await c.buf.mapAsync(GPUMapMode.READ);
    const bruto = new Uint8Array(c.buf.getMappedRange()), dados = new Uint8Array(c.w * c.h * 4);
    for (let y = 0; y < c.h; y++) dados.set(bruto.subarray(y * c.linha, y * c.linha + c.w * 4), y * c.w * 4);
    c.buf.unmap();
    return {dados, largura: c.w, altura: c.h, formato: 'RGBX'};
  }
  function desenhar(t, c = null){
    if (!nuvem) return;
    const w = canvas.width, h = canvas.height, asp = w / h, fov = P.lente * Math.PI / 180;
    const {vp, olho, D} = vista(t, asp, fov), antes = P.obturador > 0 ? vista(t - P.obturador, asp, fov).vp : vp;
    const d = new Float32Array(64);
    d.set(vp, 0); d.set([w, h, t, MOVIMENTOS[P.mov] ?? 0], 16);
    const l = Math.hypot(...P.luz);
    d.set([P.luz[0] / l, P.luz[1] / l, P.luz[2] / l, P.ambiente], 20);
    // o ponto encolhe quando são muitos: a mesma densidade de tinta com qualquer quantidade
    d.set([P.tamanho * Math.sqrt(2e6 / nuvem.n) * nuvem.largura / 2400, P.intensidade, P.entrada, P.queda], 24);
    d.set([nuvem.ymin, nuvem.ymax, P.vento, nuvem.largura], 28);
    d.set([1 / Math.tan(fov / 2), P.chuva, ORDENS[P.ordem] ?? 0, P.fundo === 'branco' ? 1 : 0], 32);
    d.set([P.forca, nuvem.modulo, nuvem.espessura, D], 36);
    d.set(antes, 40); d.set([...olho, P.contraluz], 56); d.set([P.obturador, 0, 0, 0], 60);
    dev.queue.writeBuffer(uni, 0, d);
    // o foco: no nome, um pouco à frente dele, ou puxado de perto até o nome durante a entrada
    const foco = D * (P.foco === 'perto' ? 0.9 : P.foco === 'puxado' ? 0.5 + 0.5 * suave(t / Math.max(0.1, P.entrada * 0.8)) : 1);
    dev.queue.writeBuffer(uniF, 0, new Float32Array([w, h, t, P.fundo === 'branco' ? 1 : 0, foco, P.abertura, P.abertura * 260 * h / 1080, P.brilho, P.pelicula, 0, 0, 0]));
    const A = alvos(w, h), enc = dev.createCommandEncoder();
    const passo = enc.beginRenderPass({colorAttachments: [{view: A.cena.createView(), clearValue: {r: 0, g: 0, b: 0, a: 6e4}, loadOp: 'clear', storeOp: 'store'}],
      depthStencilAttachment: {view: A.prof.createView(), depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'discard'}});
    passo.setPipeline(pipe); passo.setBindGroup(0, grupo); passo.draw(6, nuvem.n); passo.end();
    const tela = (view, pipeline, g) => { const q = enc.beginRenderPass({colorAttachments: [{view, clearValue: {r: 0, g: 0, b: 0, a: 1}, loadOp: 'clear', storeOp: 'store'}]}); q.setPipeline(pipeline); q.setBindGroup(0, g); q.draw(3); q.end(); };
    if (P.brilho > 0){ tela(A.b1.createView(), pBrilho, A.gBrilho); for (const b of A.borrar) tela(b.para.createView(), pBorrar, b.g); }
    if (c){
      tela(c.tex.createView(), pCaptura, A.gCaptura);
      enc.copyTextureToBuffer({texture: c.tex}, {buffer: c.buf, bytesPerRow: c.linha}, [c.w, c.h]);
    } else tela(ctx.getCurrentTexture().createView(), pFinal, A.gFinal);
    dev.queue.submit([enc.finish()]);
  }
  // a medida da tela: quanto do mundo cabe num pixel, no plano da mira (para arrastar o enquadramento junto com o mouse)
  const porPixel = alturaPx => 2 * ultimo.D * Math.tan(ultimo.fov / 2) / Math.max(1, alturaPx);
  return {P, carregar, desenhar, capturar, porPixel, pronto: () => dev.queue.onSubmittedWorkDone(), dispositivo: dev};
}
