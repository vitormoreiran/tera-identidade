import type { NextConfig } from "next";

/* O laboratório (tera-ferramentas) no mesmo endereço: as páginas dele são
   servidas daqui, pelo proxy do Next, nos mesmos caminhos de lá (/identidade/,
   /laboratorio/, /comum/…). Como o laboratório usa caminhos absolutos, tudo
   funciona sem mexer nele. O manual em folhas do laboratório fica em
   /manual-tera-bradesco/, porque /manual/ já é o manual da Entrega 2. */
// LAB_URL aponta para um laboratório local nos testes (ex.: http://localhost:8766)
const LAB = process.env.LAB_URL ?? "https://tera-ferramentas-ns-projects-0fd36b52.vercel.app";
const PASTAS_DO_LAB = [
  "identidade", "movimento", "laboratorio", "biblioteca", "estudos", "assinatura",
  "cromatica", "sala", "comum", "webapp", "profundidade-splat", "motor-da-marca",
  "escolha", "inicio", "tela1-camera-da-sala", "composicao-nas-faces",
  "gerador-de-cenas", "transicoes",   // 07/12: as ferramentas da entrega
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

  async rewrites() {
    return {
      // 12/12: o gerador de cenas e transições mora aqui, em public/gerador/ (scripts/copiar-gerador.py); as pastas
      // dele abrem pelo index.html, como no laboratório
      beforeFiles: ["", "/como-usar", "/transicao-malha", "/gerador-de-cenas"].flatMap(p => [
        { source: `/gerador${p}`, destination: `/gerador${p}/index.html` },
        { source: `/gerador${p}/`, destination: `/gerador${p}/index.html` },
      ]),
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
