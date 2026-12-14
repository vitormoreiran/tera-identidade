# Téra Bradesco · Identidade visual

O manual digital da identidade da Téra Bradesco e o gerador de cenas. Viran · The Force.

- **O manual no ar:** https://tera-identidade-nine.vercel.app/
- **O gerador:** https://tera-identidade-nine.vercel.app/gerador/ (o modo de usar em `/gerador/como-usar/`)
- **O pacote de arquivos** (a logo, os layouts, as aplicações, os vídeos, a tipografia, a paleta e os assets, 2,8 GB): https://drive.google.com/drive/folders/10a9NOnX-U0eWwDcWpkxGi3vNIZFQQ7zj. Os vídeos e os editáveis ficam no Drive, não aqui: o GitHub não aceita arquivos acima de 100 MB.

## Rodar

```bash
npm install
npm run dev
```

O manual abre em http://localhost:3000. Next.js 16 e React 19.

## Onde está cada coisa

| Pasta | O que tem |
|---|---|
| `src/app/(sistema)/secao` | as seções do manual (`/secao/<id>`; cada rota mostra o livro inteiro, a partir da seção) |
| `src/components/sistema` | as telas do manual: `telas-livro.tsx`, `telas-grid.tsx`, `telas-historia.tsx`, `telas-aplicacao.tsx`, `telas-diretrizes.tsx`… |
| `src/lib/sistema/itens.ts` | as páginas, a ordem do livro e a numeração |
| `src/lib/sistema/livro-dados.ts` | os links do Drive e a tabela dos arquivos editáveis |
| `public/media`, `public/sistema` | as imagens e os vídeos que o manual mostra |
| `public/gerador` | o gerador de cenas, as transições e o "Como usar" (HTML estático) |
| `scripts` | os scripts que gravam as peças, os vídeos e as imagens do manual |

## Publicar

O manual é publicado na Vercel (`vercel deploy --prod`). Ler o manual não depende de variável de ambiente. Só as notas da equipe (`/api/escolhas` e `/api/tarefas`) gravam no Vercel Blob e pedem a variável `BLOB_READ_WRITE_TOKEN`, que fica nas configurações do projeto na Vercel e não vai para o repositório. O editor de conteúdo (`/api/content` e `/api/upload`) só grava em desenvolvimento.
