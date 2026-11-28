import type { NextConfig } from "next";

/* O laboratório (tera-ferramentas) no mesmo endereço: as páginas dele são
   servidas daqui, pelo proxy do Next, nos mesmos caminhos de lá (/identidade/,
   /laboratorio/, /comum/…). Como o laboratório usa caminhos absolutos, tudo
   funciona sem mexer nele. O manual em folhas do laboratório fica em
   /manual-tera-bradesco/, porque /manual/ já é o manual da Entrega 2. */
const LAB = "https://tera-ferramentas-ns-projects-0fd36b52.vercel.app";
const PASTAS_DO_LAB = [
  "identidade", "movimento", "laboratorio", "biblioteca", "estudos", "assinatura",
  "cromatica", "sala", "comum", "webapp", "profundidade-splat", "motor-da-marca",
  "escolha", "inicio", "tela1-camera-da-sala", "composicao-nas-faces",
];

const nextConfig: NextConfig = {
  // Desligado de propósito. O empilhamento usa `pin` do ScrollTrigger, que
  // embrulha cada seção num `pin-spacer`  -  mexe no DOM que o React montou.
  // Com o duplo-mount de desenvolvimento do StrictMode, a segunda montagem
  // caía por cima dos spacers e derrubava a página inteira em
  // `insertBefore: node is no longer a child`. Em produção o React monta uma
  // vez só, então isso é só a paridade entre dev e o que vai ao ar.
  reactStrictMode: false,

  // as páginas do laboratório dependem da barra no fim (/identidade/): sem
  // isso o Next a tiraria, e os caminhos relativos delas quebrariam
  skipTrailingSlashRedirect: true,

  // o livro em telas (/secao) deu lugar ao manual (/marca): os endereços
  // antigos levam à área certa (a âncora #pN segue junto, pelo navegador)
  async redirects() {
    const para: Record<string, string> = {
      abertura: "/", logo: "/marca/identidade", tipografia: "/marca/sistema", paleta: "/marca/sistema",
      grid: "/marca/sistema", imagem: "/marca/sistema", aplicacoes: "/marca/aplicacoes", fechamento: "/marca/biblioteca",
    };
    return Object.entries(para).map(([id, destino]) => ({ source: `/secao/${id}`, destination: destino, permanent: false }));
  },

  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [
        ...PASTAS_DO_LAB.flatMap(p => [
          { source: `/${p}`, destination: `${LAB}/${p}/` },
          { source: `/${p}/:caminho*`, destination: `${LAB}/${p}/:caminho*` },
        ]),
        { source: "/manual-tera-bradesco/", destination: `${LAB}/manual/` },
        { source: "/manual-tera-bradesco/:caminho*", destination: `${LAB}/manual/:caminho*` },
      ],
      fallback: [],
    };
  },
};

export default nextConfig;
