# Dia da virada do Freemium: roteiro

Arquivos desta pasta ficam guardados até o dia em que o Avia passa a ser grátis
(decisão do Evandro). Ver também a seção 9B do `ESTADO_DO_PROJETO.md`.

## Antes da virada (dias antes)

1. A política de privacidade nova (`public/privacidade.html`, assinatura e
   data de instalação) precisa estar **no ar antes** de a 1.5.0 ir para a
   produção, porque a 1.5.0 já envia a data de instalação.
2. Build final da 1.5.0 (com as correções de 06/12/2026), teste no celular do
   Evandro e publicação na produção com **lançamento gradual**.
3. Revisão dos termos (`virada/termos.html`) por um advogado, se possível.

## No dia da virada (nesta ordem)

1. Escolher a data e hora da virada (em UTC) e trocar `DATA_DA_VIRADA` em
   `virada/termos.html` pela data por extenso (ex.: "15 de dezembro de 2026").
2. Copiar `virada/termos.html` para `public/termos.html` e gerar o `.md`:
   `python scripts/html-para-md.py public/termos.html TERMOS_DE_USO.md "Versão publicada em https://edsavia.com.br/termos (arquivo public/termos.html). Este arquivo é gerado a partir dela." "Rascunho técnico: revisar com um advogado antes de considerar definitivo."`
3. `worker/wrangler.toml`: preencher `FREEMIUM_DESDE` com a data e hora em
   ISO/UTC e **esvaziar** `FREEMIUM_TESTE_CONTAS`. Publicar o servidor
   (`npx wrangler deploy`, dentro de `worker/`).
4. Publicar o app web (`npm run deploy:web`) e o site com os planos
   (`npm run deploy:site`).
5. Play Console: mudar o preço do app para **grátis** (não tem volta) e colar
   a descrição nova da ficha da loja.
6. Conferir: uma conta antiga abre o app e vê o aviso "Premium vitalício"; uma
   conta nova vê "Grátis · Conheça o Premium"; a web bloqueia quem é grátis,
   mas deixa excluir a conta.
7. Commit e push, e atualizar o `ESTADO_DO_PROJETO.md`.
