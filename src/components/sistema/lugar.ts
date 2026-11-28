/* um lugar do livro na página, e como chegar a ele */

/* o lugar de um endereço do livro (/secao/<id> ou /secao/<id>#pN), se já está na página */
export function lugarDoLivro(href: string): HTMLElement | null {
  const m = href.match(/^\/secao\/([^#?/]+)(?:#(.+))?$/);
  if (!m) return null;
  return (m[2] && document.getElementById(m[2])) || document.querySelector<HTMLElement>(`[data-secao="${m[1]}"]`);
}
export const rolarAte = (el: Element, behavior: ScrollBehavior = "smooth") =>
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior });
