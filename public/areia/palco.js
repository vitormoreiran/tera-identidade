/* Lab 02 · Areia — modo palco (?palco).

   Só o palco de areia, sem barra, dica, descritor nem painel: é a versão que o
   brand book embute num iframe do mesmo domínio. O CSS já sai escondendo a
   interface pela classe `palco` no <html>, posta por um script inline no
   <head> de cada lab — assim a interface não pisca antes do módulo carregar.

   No palco a página-mãe precisa continuar rolando: a roda não aproxima a
   câmera e o toque vertical rola a página (touch-action: pan-y no CSS).

   A mãe conversa por postMessage, do MESMO domínio:
     { tipo: 'tera-palco', logo?: 'vertical'|'horizontal',
       paleta?: 'plasma'|'subsolo'|'cal', recomecar?: true }
   Paleta e recomeço trocam ao vivo. Trocar o logo refaz máscara, paredes e
   bocas — aí o iframe recarrega a si mesmo com o ?logo= novo, como os botões
   de forma já fazem. Ao ficar pronto, o palco avisa a mãe:
     { tipo: 'tera-palco-pronto', versao: 'gpu'|'webgl'|'2d', logo, paleta } */

export const PALCO = new URLSearchParams(location.search).has('palco');

const LOGOS = ['vertical', 'horizontal'];

/** Liga o ouvido do palco. Fora do palco não faz nada.
    @param {object} o
    @param {'gpu'|'webgl'|'2d'} o.versao
    @param {string} o.forma forma carregada agora
    @param {object} o.paletas registro de paletas válidas
    @param {() => string} o.paleta paleta atual
    @param {(nome: string) => void} o.setPaleta
    @param {() => void} o.recomecar */
export function ouvirPalco({ versao, forma, paletas, paleta, setPaleta, recomecar }) {
  if (!PALCO) return;
  window.addEventListener('message', (e) => {
    // só a página do mesmo domínio manda no palco
    if (e.origin !== location.origin) return;
    const m = e.data;
    if (!m || typeof m !== 'object' || m.tipo !== 'tera-palco') return;
    const novaPaleta = Object.hasOwn(paletas, m.paleta) ? m.paleta : null;
    if (LOGOS.includes(m.logo) && m.logo !== forma) {
      const q = new URLSearchParams(location.search);
      q.delete('forma');
      q.set('logo', m.logo);
      q.set('paleta', novaPaleta ?? paleta());
      location.replace(`${location.pathname}?${q}`);
      return;
    }
    if (novaPaleta && novaPaleta !== paleta()) setPaleta(novaPaleta);
    if (m.recomecar === true) recomecar();
  });
  if (window.parent !== window) {
    window.parent.postMessage(
      { tipo: 'tera-palco-pronto', versao, logo: forma, paleta: paleta() },
      location.origin,
    );
  }
}

/** Distância de câmera que enquadra uma caixa w × h em qualquer proporção de
    tela. A câmera normal foi calibrada para 16:9 e corta o logo numa tela alta
    (telefone em pé); no palco a distância sai da proporção real.
    `folga` > 1 é o respiro em volta da caixa da grade (que já traz margem). */
export function distanciaPalco(w, h, aspect, fovGraus, folga = 1.1) {
  const t = Math.tan((fovGraus * Math.PI) / 360);
  return (folga * Math.max(w / aspect, h)) / (2 * t);
}
