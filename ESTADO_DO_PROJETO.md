# Estado do projeto Avia

> **Última atualização:** 18/12/2026 (✨ **topo do site com movimento, publicado** (deploy `d72b2a3a`): faixa de novidades abaixo do menu, celular do topo animado e a pergunta frequente "Como acessar a versão web do Avia?"; ver "Topo animado e faixa de novidades" na seção 9C. Antes, 16/12/2026: 📧 **segundo e-mail aos Premium vitalícios: 57 enviados, 0 falhas** (campanha `vitalicio-2026-12-16`, servidor `ddbb95ad`); ver "E-mails de engajamento" na seção 9C. Antes, no mesmo dia: 📧 **e-mail enviado aos 2 assinantes Premium, 0 falhas**, com o texto novo do Evandro; servidor `575621a4`; falta só a versão Grátis; ver "E-mails de engajamento" na seção 9C. Antes, 14/12/2026: 📧 **e-mails de engajamento: 57 enviados aos Premium vitalícios, 0 falhas**, com descadastro, migração 0026 e servidor `ad83650f`; Grátis e Premium prontos, sem enviar; ver "E-mails de engajamento" na seção 9C. Antes, 13/12/2026: 🎬 **parte 5 dos vídeos tutoriais publicada** em edsavia.com.br/videos (deploy `5ad4d6e3`); ver "Vídeos tutoriais no site" na seção 9C. Antes, no mesmo dia: 🔄 **versão 1.9.0**: aviso de versão nova com atualização dentro do app (Android, fluxo flexível do Google Play); código no GitHub e build de produção `cd3a4632` (versionCode 11) gerado; falta enviar ao Play Console; ver "Versão 1.9.0" na seção 9. Antes, no mesmo dia: 🛠️ **versão 1.8.0**: ordem por horário no Calendário, botão para recolher o calendário e compartilhados que se atualizam sozinhos; servidor (`ad24060b`) e app web publicados, build de produção `44b35046` (versionCode 10) **publicado na loja**; ver "Versão 1.8.0" na seção 9. Antes, no mesmo dia: 🗣️ **quarto artigo, "“Avia, menino!”: de onde vem o nome do Avia"**, publicado em /artigos/por-que-avia (deploy `8770ee36`); ver "Artigos no site" na seção 9C. Antes, no mesmo dia: 🧠 **terceiro artigo, "Esqueci de novo: por que a gente esquece o que tinha para fazer (e como resolver)"**, publicado em /artigos/esqueci-de-novo (deploy `4f76c852`); ver "Artigos no site" na seção 9C. Antes, 12/12/2026: ✍️ **segundo artigo, "Sabe aquilo que não sai da sua cabeça? Escreva, anote, registre."** (sobre o "Avia que alivia!"), publicado em /artigos/escreva-anote-registre (deploy `01a1351f`); ver "Artigos no site" na seção 9C. Antes, no mesmo dia: 🖼️ **artigo com fotos novas, publicado** (deploy `93b6bc2c`): capa trocada pela foto da jovem exausta e, no meio do artigo, as fotos da Ana e do João gravando lembretes por voz; ver "Artigos no site" na seção 9C. Antes, no mesmo dia: 📰 **seção de artigos no site, publicada**: página /artigos e o primeiro artigo, "Por que sua cabeça não desliga à noite", com capa própria; na página inicial, só o item "Artigos" no menu e no rodapé e uma linha discreta abaixo da faixa dos vídeos; ver seção 9C. Antes, no mesmo dia: 🎬 **vídeos tutoriais no site**: faixa "Aprenda a usar o Avia em vídeos curtos" em edsavia.com.br, que leva à página /videos, com 4 vídeos do YouTube não listados (a parte 5 entra depois) e a política de privacidade com o YouTube; ver seção 9C. Antes, no mesmo dia: 🎉 **versão 1.7.0 aprovada e publicada na produção, 100%** (envio 10); app web publicado com os ajustes e a política nova; ver seção 9C). Antes, no mesmo dia (teste da voz da 1.6.0 aprovado e texto da loja colado; reembolso dos testadores descartado; versão **1.7.0** com 5 ajustes pedidos pelo Evandro: e-mail de boas-vindas e política **publicados**; build de produção `b8166a87` (versionCode 9) **enviado à loja, em análise, 100%**; ver seção 9C). Antes, 09/12/2026 (🎉 **primeira assinatura real**: plano anual, comprada em 08/12 às 23h21, ativa e confirmada pelo servidor). Antes, 08/12/2026 (1.6.0 com a voz limitada a 3 por dia no Grátis **publicada na produção, 100%**; termos e site atualizados; repetições "uma à frente" publicadas no servidor; falta o Evandro testar a voz e colar o texto novo da loja). Antes, 07/12/2026 (Freemium: texto da loja aprovado; 1.5.0 (versão 7) aprovada no teste interno e **aprovada e publicada na produção (100%)**, junto com a Segurança dos dados (envio 6). 🎉 **Virada do Freemium feita às 16h55 (19:55 UTC)**: servidor, termos, app web e site com os planos publicados; preço do app mudado para **grátis** e texto novo da loja enviado para revisão; conferência feita).
>
> **Para o Claude:** este arquivo é carregado em toda sessão pelo `CLAUDE.md`. Ele é a fonte da verdade sobre **em que pé o projeto está**. Sempre que uma tarefa mudar o estágio do projeto (deploy, build, migração, publicação, decisão do Evandro, pendência resolvida ou criada), **atualize as seções afetadas e a data acima no fim da tarefa**, e mostre ao Evandro o que mudou. Se algo aqui contradizer o código ou o Git, confie no código e corrija este arquivo.
>
> **Repositório público no GitHub:** nunca escreva aqui senhas, tokens, chaves, e-mails pessoais, telefones ou o caminho das pastas de chaves.

---

## 1. O que é o Avia

App de **agenda, tarefas e lembretes** em português. A pessoa fala ou digita ("reunião amanhã às 15h") e o app entende a data, o horário e a categoria sozinho. Tem também o **"Avia que alivia!"**, um espaço privado para registrar pensamentos e sentimentos.

- **Dono e desenvolvedor:** Evandro Dias, conta pessoal "EDS IDEAS FACTORY" no Google Play. Evandro **não é programador**: fale com ele em português simples e explique o passo a passo de tudo que for feito fora do VS Code.
- **Plataformas:** app Android (Google Play) e versão web (PWA) em **app.edsavia.com.br** (desde 05/12/2026; o **edsavia.com.br** é o site de apresentação).
- **Modelo de negócio:** **Freemium desde 07/12/2026** (virada às 16h55): app grátis, com a assinatura **Avia Premium** (R$ 1,99 por mês ou R$ 19,90 por ano). Quem tinha conta ou instalou antes da virada é **Premium vitalício**. Antes era pago, R$ 4,90 (R$ 1,49 no teste fechado). Sem anúncios e sem rastreamento.
- **Usuários reais:** cerca de 40 contas em produção (amigos e família). **Nunca altere dados de produção sem autorização.**

---

## 2. Estágio atual (resumo)

| Área | Situação |
|---|---|
| Código | `master` = `origin/master`. Versão **1.4.0** no código (as 8 melhorias, a cor azul e as correções do Expo). Testada com o APK `preview` (build `75df9fd0`) no celular do Evandro em 05/12/2026: aprovada. |
| Servidor (Worker `avia-api`) | Publicado em 06/12/2026 (versão `8060329d`: motivo do 401, sair dos outros aparelhos e segurança da conta liberada no site; antes `66318a8e`, com 1 conta de teste em `FREEMIUM_TESTE_CONTAS` e a reconferência imediata da assinatura vencida; antes `d733f135` e `10973e47`): **Freemium etapa 2** (Premium, assinaturas e bloqueios, todos desligados até a virada). Antes: 05/12 (`3ccadf95`), correção da sincronização, apelido e sugestão de e-mails. Compatível com o app 1.3.0. |
| Banco (D1 `avia-db`) | Migrações até a **0026** aplicadas e registradas (0026 em 14/12/2026: coluna `emails_avisos_off` em `usuarios` e a tabela `emails_campanhas`) (0025 em 06/12/2026: colunas `app_instalado_em` e `premium_vitalicio` em `usuarios` e a tabela `assinaturas`). Nenhuma pendente. |
| Site (Cloudflare Pages, projeto `avia`) | Publicado em 05/12/2026 com o código da 1.4.0 (cor azul, melhorias). |
| Site de apresentação (landing) | **No ar em edsavia.com.br desde 05/12/2026** (06/12/2026: publicadas a privacidade e a página de excluir conta novas, com a página inicial **sem** os planos, que esperam a virada) (projeto Pages **`avia-site`**, separado do app). Pasta `site/`, HTML/CSS/JS puro, sem rastreamento, 12 prints em `site/telas/`. Monta com `node scripts/montar-site.js` (copia as páginas legais oficiais de `public/`), vê com `npm run site:ver` e publica com `npm run deploy:site` (roda de dentro de `dist-site/`, para **não** levar a pasta `functions/` do app). Os cabeçalhos de segurança ficam em `site/_headers`. Tem um `sw.js` que apaga a cópia antiga do app guardada nos navegadores. Links "Entrar" levam a app.edsavia.com.br. |
| Build Android | 🆕 AAB de produção **1.5.0 (versionCode 7)**, build EAS `e0895672` (07/12/2026, build final com as correções de 06/12: menu, botão Assinar, sair dos outros aparelhos e limpeza remota): aprovada no teste interno e **enviada em 07/12/2026 às 6h10 e aprovada e publicada na produção no mesmo dia (envio 6), com lançamento completo (100%)** (decisão do Evandro, para fazer a virada no mesmo dia; ver a regra de lançamento gradual na seção 9). A anterior, 1.5.0 (versionCode 6), build `95c2accd`, foi só para o teste interno. Publicada na loja: AAB **1.4.0 (versionCode 5)**, build EAS `7451c2a0`, assinado com a chave certa (SHA-1 `AC:8D…98:1B`). A anterior era a 1.3.0 (4), build `4514342f`. |
| Google Play | Faixa **"Teste fechado – Alpha"** (só Brasil): versão **4 (1.3.0) aprovada e publicada** em 13/11/2026. Lista "Testadores AVIA" com 34 e-mails. Link de convite: `https://play.google.com/apps/testing/com.avia.app` |
| Testadores | Convite enviado. Em 17/11/2026: 16 aquisições (R$ 22,40 de receita) e **12 testadores participando continuamente há 2 dias** (contagem iniciada por volta de 15/11). |
| Status de comerciante | **Declarado** (concluído pelo Evandro até 17/11/2026). |
| Produção (loja aberta) | 🎉 **05/12/2026: versão 5 (1.4.0) aprovada e publicada**, lançamento completo (100%). Antes: 🎉 **PUBLICADO na Play Store em 29/11/2026, às 17h53** (envio 3, aprovado 9 minutos depois do envio das 17h44). Página pública: `https://play.google.com/store/apps/details?id=com.avia.app`. Versão 4 (1.3.0): lançamento completo (100%), só Brasil, preço **R$ 4,90**, declaração de comerciante do app feita (Termos: edsavia.com.br/termos). Publicação gerenciada desligada: as próximas versões entram na loja sozinhas ao serem aprovadas. Avaliações dos testadores no teste: 7, todas com 5 estrelas. |

### Próximos passos (em ordem)
1. ~~Religar a "Proteção automática"~~: **feito em 17/11/2026** ("Proteção boa", 1 de 1 serviço ativo). Ela só vale para versões **enviadas depois** de ligada: ao preparar a produção, confira se a versão precisa ser reenviada para ficar protegida. A "API Play Integrity" (0 de 7) exige integração no código e é opcional, não está planejada.
2. ~~Manter ≥12 testadores por 14 dias~~: cumprido.
3. ~~Pedir acesso à produção~~: enviado em 28/11/2026 e **concedido em 29/11/2026**. **Versão de produção publicada em 29/11/2026 às 17h53** (promoção da 4 (1.3.0), só Brasil, 100%, preço R$ 4,90). Página pública conferida sem login. A busca por "Avia" dentro da loja pode levar alguns dias; divulgar pelo link direto. A versão 4 foi enviada **antes** de religar a proteção automática, então promovê-la deixa o app sem essa proteção até a próxima versão (aceitável). O teste fechado pode continuar existindo para testar versões novas.
4. ~~Reembolso dos R$ 1,49 pagos pelos testadores~~: **não será feito** (decisão do Evandro, 12/12/2026).
5. Antes da produção, revisar as **pendências de segurança/LGPD** (seção 9).
6. ⚠️ **Fase A do Plano de confiabilidade e escala (seção 9A): ainda não feita** (era para 21–22/11; em 28/11 continuava pendente). O Evandro pretende pedir a produção em **29/11/2026**. A análise de 28/11 mostrou uso muito baixo (menos de 1% do limite gratuito), então o Workers Paid **não é urgente**. **Decisão do Evandro:** assinar só depois, quando o uso subir (gatilho na seção 9A).
7. **Depois do lançamento:** projeto **Freemium** (seção 9B).

---

## 3. Funcionalidades

- **Captura rápida por texto ou voz:** o parser em PT-BR (`src/parser/parseItem.ts`) entende data, hora, categoria e recorrência. A voz usa o reconhecimento do próprio sistema (`expo-speech-recognition`), e o app recebe só o texto.
- **Telas por período:** Hoje (com o progresso do dia), Amanhã, Calendário (com arrastar), Atrasados (com contador), Histórico/Feitos. Também há as telas Mês, Quinzena e Período.
- **Categorias:** 4 fixas (Pessoal, Trabalho, Diversos, Aniversário) e as que a pessoa criar.
- **Prioridade, lembretes configuráveis** (na hora, 5 min, 30 min, 1 h, 1 dia, 1 semana) e **recorrência** (diária, semanal, mensal, anual). A recorrência é gerada **no servidor**.
- **Funciona offline:** SQLite local no Android, com sincronização incremental com o servidor.
- **Várias contas no mesmo aparelho** (alternar contas), **modo escuro** e **foto de perfil**.
- **Login:** e-mail e senha, ou Google.
- **Criptografia ponta a ponta opcional:** frase secreta e código de recuperação. Cifra título, texto original e notas.
- **Compartilhar um compromisso** com outro usuário do Avia. É uma cópia (snapshot), não um link vivo, e a pessoa precisa aceitar. Há notificação push.
- **Transferir tarefas** para outra conta: a outra pessoa aceita e a tarefa passa a pertencer a ela. O pedido expira em 7 dias.
- **"Avia que alivia!":** registros privados de pensamentos (até 500 caracteres, com título). Podem ser compartilhados, por exemplo com uma psicóloga.
- **Google Agenda (só Android, opcional):** cria eventos no calendário do aparelho, num só sentido. Nada disso vai para o servidor.
- **Excluir conta** no app ou pela web (edsavia.com.br/excluir-conta).
- **Arquivamento:** tarefas concluídas há mais de 6 meses vão do D1 para o R2, por um cron mensal.

---

## 4. Arquitetura e tecnologias

| Parte | Tecnologia | Onde |
|---|---|---|
| App | Expo **SDK 57**, React Native 0.86, React 19, TypeScript | raiz (`App.tsx`, `src/`) |
| Navegação | React Navigation 7 (drawer + stack) | `src/navigation/index.tsx` |
| Banco local | `expo-sqlite`, um arquivo por conta (`avia_<usuarioId>.db`) | `src/db/database.ts` |
| Web (PWA) | `react-native-web`, cache em memória + sync incremental | arquivos `*.web.ts`, `public/`, `functions/_middleware.js` |
| Servidor | Cloudflare **Worker** `avia-api` | `worker/src/` |
| Banco do servidor | Cloudflare **D1** `avia-db` (SQLite) | `worker/migrations/` |
| Arquivo frio | Cloudflare **R2** `avia-arquivo` | `worker/src/arquivamento.ts` |
| App web | Cloudflare **Pages**, projeto `avia`, domínio **app.edsavia.com.br** (o avia-8qu.pages.dev redireciona com 301) | `npm run deploy:web` |
| Site de apresentação | Cloudflare **Pages**, projeto `avia-site`, domínio **edsavia.com.br** (também `/privacidade`, `/termos`, `/excluir-conta`) | `npm run deploy:site` |
| Notificações | Expo Push + FCM V1 (projeto Firebase próprio) | `src/notifications/` |
| Build Android | **EAS Build** (conta Expo `evandro1984`). Perfis: `preview` (APK) e `production` (AAB, versionCode automático e remoto) | `eas.json` |
| Pacote Android | `com.avia.app` | `app.json` |

**Atenção:** o `AGENTS.md` manda ler a documentação do Expo **v57** antes de escrever código. Ela mudou bastante em relação às versões antigas.

### Pastas de `src/`
`agenda/` (Google Agenda) · `alivia/` (pensamentos) · `auth/` (login, token, Google) · `components/` · `context/` (Items, Categorias, Compartilhamentos, Transferencias, Alivia) · `crypto/` (E2E) · `db/` · `navigation/` · `notifications/` · `parser/` · `screens/` · `sync/` (sincronização, `config.ts`) · `theme/` · `transferencias/` · `types/` · `utils/`

### Servidor: rotas principais (`worker/src/index.ts`)
- `/auth/registrar`, `/auth/login`, `/auth/google`: sem token, com limite de tentativas.
- `/items`, com `GET ?since=` para sync incremental (gera as ocorrências recorrentes antes de responder).
- `/categorias`, `/compartilhamentos`, `/usuarios/buscar`, `/arquivo`.
- `/usuario`: `GET` devolve o perfil, `DELETE` exclui a conta. Subrotas `senha`, `cifra`, `push-token`, `apelido` (`PUT`, como a pessoa quer ser chamada) e `contatos` (`GET`, e-mails para quem a conta já compartilhou ou transferiu, usados como sugestão).
- `/pensamentos` e `/pensamentos-compartilhados` (em `pensamentos.ts`), `/transferencias` (em `transferencias.ts`).
- **Cron** `0 3 1 * *`: arquivamento mensal para o R2.
- **Limites de tentativas** (bindings): `LIMITE_LOGIN` 5/min por e-mail, `LIMITE_IP` 30/min, `LIMITE_USUARIO` 30/min.

---

## 5. Decisões importantes (não mudar sem motivo forte)

- **A criptografia E2E é opcional.** Ninguém é obrigado a usar. A DEK é embrulhada por duas KEKs (frase e código de recuperação), com PBKDF2 + AES-256-GCM, em JS puro (`@noble/*`).
- **Compartilhar é uma cópia (snapshot)**, porque o servidor não consegue decifrar. Para mudar o conteúdo, é preciso compartilhar de novo, e a outra pessoa aceita de novo.
- **A conclusão compartilhada vai num sentido só:** quando o criador conclui, a conclusão vale para o destinatário. Quando o destinatário marca como feita, só a cópia dele muda. Ver `sincronizarConclusaoCompartilhamentos()`.
- **O cursor de sincronização é o relógio do servidor** (campo `servidorEm`). Nunca use `Date.now()` do aparelho.
- **A busca incremental usa `sincronizado_em`, não `atualizado_em`** (correção de 05/12/2026, migração 0024, `worker/src/sincronizacao.ts`). O `atualizado_em` vem do relógio do aparelho e só decide conflitos ("a versão mais nova vence"). O `sincronizado_em` é carimbado pelo **banco** (gatilhos em `items`, `categorias` e `pensamentos`) em toda gravação, de qualquer rota. O cursor devolvido fica **2 minutos no passado**, para não perder gravações simultâneas e para o app reenviar o que mudou num aparelho com o relógio atrasado. Antes disso, tarefas criadas sem internet ou vindas de um aparelho com relógio atrasado **nunca chegavam** aos outros aparelhos; o site escapava porque recarrega a lista inteira a cada 30 min.
- **Cor da marca: azul `#1877F2`** (desde 05/12/2026; antes era índigo `#5B5BD6`). Fonte única: `COR_MARCA` em `src/theme/paletas.ts`. Ícones recoloridos; as imagens originais da loja estão em `marketing/play-store/original-indigo/`.
- **A sincronização é serializada:** uma por vez, junto com a limpeza de cache e a troca de conta. Se a tabela local de categorias estiver vazia, o app ignora o cursor e baixa tudo.
- **As notificações nunca mostram conteúdo:** só quem e quantos.
- **A web nunca volta a baixar a lista inteira a cada consulta.** Isso estourou o limite de leitura do D1 em 10/11/2026.
- **A transferência move a tarefa:** o `usuario_id` muda, e a origem recebe uma "lápide" em `itens_transferidos`, que chega como exclusão. Tarefas cifradas precisam ser abertas antes de transferir.

---

## 6. Como publicar (ordem e regras)

**Ordem padrão de uma mudança:**
1. Migração do D1, se houver.
2. `npx wrangler deploy`, dentro de `worker/`.
3. `npm run deploy:web` (site).
4. Commit e push.
5. Novo build EAS, **só se** o app mudou. Mudança só no servidor não precisa de build novo; confirme isso com o Evandro.

**Regras:**
- **Migrações:** antes de rodar `wrangler d1 migrations apply avia-db --remote`, compare a lista com o esquema real (`sqlite_master`). Até 13/11/2026 as migrações 0013–0022 tinham sido aplicadas "na mão", sem registro. Isso já foi corrigido, mas não repita: aplique sempre com `migrations apply`, para ficarem registradas.
- **Nunca** rode INSERT, UPDATE, DELETE ou DROP no D1 de produção sem autorização explícita do Evandro.
- **Deploy, push, merge, migração remota e build de produção:** antes, diga ao Evandro o que vai fazer e espere a confirmação.
- **Comandos que pedem login** (`eas login`, `eas credentials`, `wrangler login`): peça para o Evandro rodar no terminal.
- **Testes do servidor:** primeiro no D1 local com `wrangler dev --port 8788`, usando contas descartáveis. Depois uma rodada em produção, apagando as contas de teste.
- **Build de produção:** `npx eas build --platform android --profile production`. A chave de assinatura é a do EAS (SHA-1 `AC:8D:16:07:53:E8:2F:E7:03:A1:D6:81:81:D6:9D:12:C4:8B:98:1B`) e **não pode ser trocada**. O arquivo para o Play é o `application-<id-do-build>.aab`, baixado do expo.dev.

---

## 7. Armadilhas conhecidas

- **Upload no Play Console:** a janela de escolher arquivo pode abrir na pasta do **EDS MORSE**, cujo `app-release.aab` usa outra chave e o minSdk 23. Isso gera erros enganosos ("chave incorreta" ou "SDK 24"). Use sempre o `application-<id>.aab` do Avia.
- **`wrangler dev` deixa processos órfãos** (`workerd.exe`, `esbuild.exe`), que travam o `node_modules` (erro EBUSY). Também pode deixar duas instâncias na porta 8788. Mate os processos antes de testar de novo.
- **O relógio deste PC está cerca de 27 s adiantado** em relação ao servidor. Nos testes, use `servidorEm` como cursor.
- **Teste com emoji:** use scripts Node (`fetch`), não `curl` no bash, que corrompe os caracteres.
- **Builds EAS não se atualizam sozinhos:** um APK de teste precisa ser reinstalado pelo link.
- **O `google-services.json` fica fora do Git.** No build em nuvem ele vem da variável `GOOGLE_SERVICES_JSON` (ver `app.config.js` e `.easignore`).
- **Teste local do servidor:** o `.dev.vars` não está mais na pasta. Use `npx wrangler dev --port 8788 --var JWT_SECRET:<qualquer-texto>`. O banco local não tem o registro de migrações: aplique uma migração nova com `wrangler d1 execute avia-db --local --file=...`. Antes, encerre todos os `workerd.exe`, `esbuild.exe` e `node` do wrangler, porque instâncias antigas na porta 8788 fazem os pedidos travarem.
- **No Pages, o `_headers` é ignorado** quando existe a pasta `functions/`. Os cabeçalhos de segurança ficam em `functions/_middleware.js`.

---

## 8. Segurança e operação

- **Segredos fora do Git:** `src/sync/secrets.ts` (sobra antiga, que o app não usa mais), `*firebase-adminsdk*.json`, `google-services.json`, `.dev.vars`, `aviatoken.txt`. Nunca mostre o conteúdo deles. Alguns ainda estão na pasta do projeto, e a recomendação é movê-los para fora.
- **Backup:** semanal e cifrado (`scripts/backup/`, ver `LEIAME.md`), com cópia local e no Google Drive, guardado por 30 dias.
- **Plano de incidentes:** `PLANO_DE_INCIDENTES.md`.
- **Aviso de conta nova (desde 29/11/2026):** a cada conta criada (e-mail e senha ou Google), o servidor manda um push para o celular do Evandro: "Nova conta no Avia 🎉 – Total de contas: N", sem nome nem e-mail. Serve de alerta de venda, já que o Google não avisa cada compra (conta nova ≈ compra, mas não é igual: dá para criar conta pela web sem comprar). A conta que recebe o aviso fica no segredo do Worker `AVISO_NOVA_CONTA_USUARIO_ID` (`wrangler secret put`); sem o segredo, nada é enviado. Código: `avisarNovaConta()` em `worker/src/index.ts`.
- **Documentos legais:** `POLITICA_DE_PRIVACIDADE.md` + `public/privacidade.html` (mantenha os dois iguais), `TERMOS_DE_USO.md` + `public/termos.html`, `public/excluir-conta.html`. A licença é "todos os direitos reservados".
- **Rodada de segurança de 09–10/11/2026 (6 etapas):** feita e publicada. Inclui limites de tentativas, cabeçalhos no site, revogação de sessões, troca de senha exigindo a atual, fim da chave antiga e dependências atualizadas.

---

## 9. Pendências

**Último acesso e versão do app (código pronto em 14/12/2026, falta publicar):** o servidor passa a gravar em `usuarios` o `visto_em` (última vez que a conta falou com o servidor, no máximo a cada 10 min), a `versao_app` e a `plataforma_app` (cabeçalhos `X-App-Versao` e `X-App-Plataforma`, enviados pelo app via `CABECALHOS_APP` em `src/sync/config.ts`). Função `registrarVisto()` em `worker/src/index.ts`, migração **0027**. Serve ao relatório diário automático ("quem abriu o app nas últimas 24 h" e "quem está na versão mais nova"). Ordem: 1) `npx wrangler d1 migrations apply avia-db --remote` em `worker/`; 2) `npx wrangler deploy` em `worker/`; 3) `npm run deploy:web`; 4) novo build Android para a loja (o build 1.9.0 `cd3a4632` **não** tem os cabeçalhos). Até lá, versões antigas só atualizam o `visto_em`.

**Google Play:** ver os "Próximos passos" na seção 2.

**Segurança e LGPD (antes da produção):**
- Serviço de e-mail para "esqueci minha senha" e confirmação de cadastro. O Evandro adiou.
- Revisão da política e dos termos por um advogado.
- 2FA nas contas Google, Cloudflare, GitHub e Expo (o Evandro confirma).
- Apagar de vez as tarefas excluídas depois de N dias. São cerca de 590 linhas e também reduzem leituras no D1.
- Exportar os dados (portabilidade).
- A web ainda baixa as categorias inteiras a cada consulta (cerca de 16 linhas, é barato).
- Restam 5 alertas de dependências do build, que exigem uma versão maior do Expo.

**Versão 1.4.0 (publicada na Play Store em 05/12/2026, 100%; site já publicado):** 8 melhorias pedidas pelo Evandro, mais a **cor azul #1877F2** em tudo. As partes do servidor (apelido e contatos) já estão publicadas.
1. Sugerir e-mails já usados ao compartilhar.
2. "Olhinho" para mostrar ou esconder a senha em todos os campos de senha.
3. Barra de progresso ao desbloquear.
4. Menu: Hoje → Calendário → Avia que alivia → resto.
5. Mensagem de incentivo, com efeito visual, quando todas as tarefas do dia forem concluídas.
6. Escolher como o app chama a pessoa (atende o pedido dos testadores abaixo).
7. Placeholder: "Crie um lembrete, digitando ou falando. Ex: Reunião amanhã, às 15 horas."
8. Microfone: segurar para falar, como no WhatsApp (o toque continua funcionando).

Também entraram as correções de versão do Expo (6 pacotes, só patch; o `expo-doctor` passa 21 de 21). O R8 **fica fora**, numa versão só dele. **Depois da 1.4.0 na loja:** trocar o ícone, o banner e as capturas no Play Console (Presença na loja), usando os arquivos azuis de `marketing/play-store/`. ✅ Capturas novas colocadas pelo Evandro em 06/12/2026; o resto ele ajusta depois.

**Regras de publicação depois do lançamento (decisão do Evandro, 05/12/2026):** não haverá mais teste fechado; a versão nova substitui a publicada. Por isso: testar antes com um APK `preview` no celular do Evandro, publicar com **lançamento gradual** (ex.: 20%, depois 100%) e manter o servidor compatível com o app 1.3.0 já instalado.

**Pedidos dos testadores (próxima versão):**
- **Escolher como o app chama o usuário** (nome de exibição/apelido na saudação, editável). Sugestão recebida em 15/11/2026 no teste fechado e citada ao Google no pedido de produção como "anotada para a próxima versão".

**Avisos do Play Console (Painel da versão 4, vistos em 29/11/2026), para a próxima versão:**
- ⚠️ **Otimização de código DEX abaixo do limite, prazo fev. 2027.** Ofuscação em 1%: o R8 (minificação e ofuscação) está desligado no build de produção. Ligar pela configuração de build do Expo (ler a documentação v57 antes), gerar um build novo e **testar no teste fechado** antes da produção, porque o R8 pode quebrar bibliotecas. Isso também resolve o aviso de "arquivo de desofuscação". Se não for feito até o prazo, o app pode perder visibilidade no Google Play.
- **APIs descontinuadas de exibição de ponta a ponta (edge-to-edge):** só recomendação, sem prazo. Alguma biblioteca ainda usa funções antigas de cor das barras do sistema. Deve se resolver com a atualização do Expo e das bibliotecas.

**Versão 1.8.0: 3 ajustes pedidos pelo Evandro (13/12/2026).** ✅ Servidor publicado (versão `ad24060b`, rota nova) e app web publicado em 13/12/2026, autorizados pelo Evandro. Build de produção 1.8.0 (versionCode 10), build EAS `44b35046`, **pronto** em 13/12/2026 e **enviado à Play Store no mesmo dia** (produção, lançamento completo, 100%) e **publicado** (confirmado pelo Evandro em 13/12/2026).
1. **Ordem por horário no Calendário:** a lista do dia fica em ordem cronológica, com as tarefas **sem horário no começo** (decisão do Evandro). `ordenarPorHorario` em `src/utils/periodos.ts`. As telas Hoje e Amanhã continuam como antes (prioridade primeiro, sem horário no fim).
2. **Recolher o Calendário:** botão ⇕ "Recolher" / "Mostrar calendário" ao lado da data, entre o calendário e a lista (`CalendarioScreen.tsx`).
3. **Compartilhados que se atualizam sozinhos:**
   - **Defeito encontrado:** o app baixava as mudanças dos compartilhados a cada 20 s, mas a tela não relia a lista (só ao abrir o app ou depois de uma ação). Por isso o "feito" de quem compartilhou não aparecia. Agora `ItemsContext.sincronizarAgora` relê os compartilhados (na web, no máximo a cada 2 min, porque lá a leitura vai ao servidor).
   - **Edições:** quando quem compartilhou edita (título, data, hora, categoria, notas), o app dele manda a cópia nova pela rota nova `PUT /compartilhamentos/item/:itemId` (servidor), sem pedir novo aceite e sem notificação. Vem do aparelho porque o servidor não lê item cifrado; item cifrado e bloqueado no aparelho fica de fora. Muda a decisão da seção 5 ("compartilhar é uma cópia"): continua sendo cópia, mas a cópia passa a se atualizar.
   - **Notas:** quem recebe vê "Notas de Fulano" no detalhe, "📝 com notas" no cartão e "✅ Feito" quando concluído; o detalhe se atualiza sozinho.
   - Testado no servidor local: 9 de 9 conferências. Só vale para quem compartilhou usando a 1.8.0 (o app antigo não manda as edições).

**Versão 1.9.0: aviso de versão nova dentro do app (13/12/2026, pedido do Evandro).** Código no GitHub; build de produção 1.9.0 (versionCode 11), build EAS `cd3a4632`; falta enviar ao Play Console.
- **Como funciona (só Android):** ao abrir o app (depois de 4 s) e ao voltar para ele, pergunta à Play Store se há versão nova. Se houver: "Versão nova do Avia" com **Atualizar** / **Agora não** ("Agora não", ou cancelar na janela do Google, não pergunta de novo no mesmo dia). Atualizar baixa em segundo plano (fluxo **flexível** do Google Play). Ao terminar: "Atualização pronta. Reiniciar o Avia?" com **Reiniciar** / **Depois** ("Depois" também só volta no dia seguinte). O app **nunca reinicia sozinho** e nunca abre a loja. No app web e no iPhone, não faz nada.
- **Biblioteca:** a `expo-in-app-updates` foi **descartada** (a 0.13 exige o Expo 58; a 0.12 reinicia o app sozinha ao terminar de baixar e abre a loja quando falha). No lugar, um **módulo local** do Avia, `modules/avia-atualizacao/` (Kotlin, `com.google.android.play:app-update:2.1.0`), ligado sozinho pelo Expo. Ponte em `src/atualizacao/atualizacaoNativa.ts` e o aviso em `src/atualizacao/AvisoAtualizacao.tsx` (incluído no `App.tsx`). O "Agora não" fica guardado no aparelho (SecureStore), não no servidor.
- **Teste:** o aviso só aparece para quem já tem a 1.9.0, quando sair uma versão **maior** que a dela (a 1.10.0). Só funciona com o app instalado pela Play Store (APK `preview` não recebe o aviso). Para testar antes, dá para usar o "Compartilhamento interno de apps" do Play Console.
- **Atenção:** para compilar o módulo no computador, o `expo prebuild` mexeu sozinho em 2 linhas do `package.json`; isso foi desfeito. Se rodar o prebuild de novo, confira o `git diff package.json`.

**Ideias de melhoria:** ver `AVALIACAO_E_MELHORIAS.md`.

---

## 9A. Plano de confiabilidade e escala

**Meta do Evandro:** pelo menos **10.000 downloads em 1 ano**, sem deixar ninguém na mão (sem queda e sem perda de dados). Análise feita em 17/11/2026.

**Retrato em 17/11/2026 (últimas 24h):** banco com 1,75 MB e cerca de 40 contas; 54 mil linhas lidas por dia (o limite gratuito é 5 milhões); cerca de 13 mil consultas por dia. O backup semanal rodou em 16/11 às 20h, sem erro; o próximo é em 23/11.

**Retrato em 28/11/2026 (média dos últimos 7 dias):**
- **Uso dos limites gratuitos:** cerca de 38 mil linhas lidas por dia (**0,8%** do limite) e cerca de 190 escritas por dia (**0,2%**). O banco tem 1,93 MB (0,4% dos 500 MB).
- **Contas e conteúdo:** 54 contas (13 criadas desde 13/11), 1.719 tarefas (685 excluídas, 40%), 17 pensamentos e nenhuma transferência ainda.
- **Atividade:** contas que mexeram em tarefas por dia: pico de 11 a 12 em 17–18/11, depois de 2 a 7 por dia. O engajamento dos testadores está caindo.
- **Leituras:** cerca de 20% das leituras da semana vieram de uma consulta manual de conferência dos testadores (lista de e-mails), não do app.
- **Conclusão:** o plano gratuito está **longe de esgotar**. Pela média de cerca de 3.600 linhas por usuário ativo por dia, o limite só seria atingido com cerca de **1.300 usuários ativos por dia**. O Workers Paid é um seguro barato contra um pico depois do lançamento, e não uma urgência.

**Projeção** (estimativa de cerca de 3 mil usuários ativos por dia no fim do ano): cerca de 11 milhões de leituras por dia e cerca de 450 MB de banco. Isso **passa do plano gratuito**, que tem limite de 5 milhões de leituras por dia e banco de até 500 MB. No **Workers Paid (US$ 5 por mês)**, cabe com folga: 25 bilhões de leituras por mês, banco de até 10 GB e Time Travel de 30 dias.

**Como o Avia reage a falhas:**
- **Servidor fora do ar:** o Android continua funcionando (SQLite local e lembretes agendados no aparelho) e sincroniza quando o servidor volta. A **web para**.
- **Proteção contra perda de dados:** são 3 camadas. A cópia em cada celular, o Time Travel do D1 (7 dias no plano grátis, 30 no pago) e o backup semanal cifrado (no PC e no Google Drive).
- **Perda irrecuperável (de propósito):** quem usa a criptografia E2E e perde a frase secreta e o código de recuperação.

**Riscos, do mais grave ao menor:**
| | Risco | Solução |
|---|---|---|
| 🔴 1 | **Plano gratuito:** desde 01/09/2026, o D1 **bloqueia as consultas** quando o limite diário é ultrapassado, até 00:00 UTC. Em 10/11 o uso chegou a 78%. | Assinar o **Workers Paid (US$ 5 por mês)** no painel da Cloudflare. Só o Evandro pode fazer, porque envolve cartão. |
| 🔴 2 | **Nenhum alerta:** um problema só é descoberto quando alguém reclama. | Alertas de uso e cobrança na Cloudflare, um monitor externo gratuito do servidor (uptime) e acompanhamento dos travamentos no Play Console (Android vitals). |
| 🟠 3 | **Uma publicação com defeito** atinge todos de uma vez. | Roteiro de testes antes de cada publicação e um procedimento de volta documentado (`npx wrangler rollback`, dentro de `worker/`). |
| 🟠 4 | **Não existe "esqueci minha senha":** gera suporte e avaliação ruim. | Serviço de e-mail para recuperação de senha e confirmação de cadastro. |
| 🟠 5 | **A restauração nunca foi ensaiada** em condição real. | Ensaio: restaurar o último `.aviabkp` num banco de teste e conferir contas e tarefas. Testar também o Time Travel (`wrangler d1 time-travel info`). |
| 🟡 6 | **Tudo depende de uma pessoa:** domínio, cartão, contas. | Lista de contas e renovações (domínio edsavia.com.br, cartão da Cloudflare, Google Play, Expo, Firebase, GitHub) e 2FA em todas. |
| 🟡 7 | **Sincronização a cada 20 s** (`INTERVALO_POLLING_MS` em `src/context/ItemsContext.tsx`): o custo cresce junto com os usuários. | No plano pago, não preocupa. Otimizar se passar de cerca de 2 mil usuários ativos por dia. |

**Fases:**
- **A. Antes de abrir a produção (meta: fim de semana de 21–22/11/2026):** itens 1, 2, 3 e 5.
- **B. Primeiros meses depois do lançamento:** itens 4 e 6, a limpeza das tarefas excluídas (cerca de 590 linhas) e o backup automático fora do PC. Hoje o backup depende do computador ligado; se ele estiver desligado às 20h de segunda, roda assim que o computador ligar.
- **C. Acima de cerca de 2 mil usuários ativos por dia:** revisar a frequência da sincronização, o tempo de resposta para o Brasil (o banco fica na região ENAM, nos EUA; avaliar a réplica de leitura do D1) e o volume de suporte.

**Status:** fase A **não iniciada** (confirmado em 28/11/2026).

**Decisão do Evandro (28/11/2026):** lançar na produção **sem** o Workers Paid e assinar **depois**. **Gatilho para assinar:** cerca de **300 usuários ativos por dia**, ou qualquer aviso de uso da Cloudflare (como o de 78% em 10/11). Ao trabalhar no projeto depois do lançamento, confira o uso com `npx wrangler d1 info avia-db`, dentro de `worker/`, e lembre o Evandro quando chegar perto do gatilho.

---

## 9B. Próximo projeto (depois do lançamento): Freemium

**Ideia do Evandro (28/11/2026):** o app passa a ser **gratuito para baixar**, com uma assinatura **Premium de R$ 4,80 por mês** que libera tudo.

**Atualização (05/12/2026, revista no mesmo dia), que substitui o que for diferente abaixo:**
- **Preço:** **R$ 1,99 por mês**.
- **Sem anúncios**, nem para quem não assina (decisão do Evandro, que desistiu da propaganda). A promessa "sem anúncios e sem rastreamento" continua valendo.
- **Só para Premium:**
  - escolher o nome (sem Premium, usa o nome do cadastro);
  - compartilhar um evento;
  - receber um lembrete de outra pessoa;
  - transferir tarefas;
  - o "Avia que alivia!";
  - **enviar para a Google Agenda**;
  - o site.
- **Grátis:** todo o resto (tarefas, lembretes, voz, recorrência, categorias, calendário etc.).
- **Site só para assinantes:** edsavia.com.br vira uma página de apresentação bonita e explicativa, e o app web passa para outro endereço, com login só para Premium.
- **Premium vitalício** para quem comprou o app ou instalou como testador. Essas pessoas precisam **saber** que são Premium, por um aviso ao abrir o app e um selo na conta.
- **Sequência:** primeiro a versão 1.4.0, depois o Freemium.

**Regra que não tem volta:** o Google permite mudar um app **pago → gratuito**, mas **nunca gratuito → pago**. Ordem obrigatória:
1. Lançar na produção **como está** (pago, R$ 4,90). Feito: enviado para revisão em 29/11/2026.
2. Construir a assinatura e testá-la no teste fechado, com compras de teste.
3. **Só então** mudar o preço do app para gratuito.

**O que precisa ser feito:**
- **Play Console:** criar o produto de assinatura (ex.: "Avia Premium", R$ 4,80 por mês). Opcionalmente, teste grátis e plano anual.
- **App:** integrar o Google Play Billing, que é obrigatório para recursos digitais no Android. Usar uma biblioteca compatível com o Expo SDK 57 e ler a documentação v57 antes. Criar a tela de assinatura (paywall) e bloquear os recursos Premium.
- **Servidor:** conferir a assinatura com a API do Google Play (e, de preferência, receber as notificações em tempo real do Google). Guardar o status Premium na conta, para valer também na **web**.
- **Documentos:** atualizar os termos de uso e a política de privacidade (assinatura, cancelamento, arrependimento) e a ficha da loja.

**Taxa do Google:** 15% (conta inscrita na taxa de 15% em 05/12/2026). Em R$ 1,99, sobra cerca de R$ 1,69 por assinatura mensal, antes de impostos.

**Esforço estimado:** de 1 a 2 semanas, mais os testes.

**Decisões do Evandro (05/12/2026):**
1. Grátis × Premium: como na lista acima.
2. **Premium vitalício:** todas as pessoas que instalaram o app (testadores ou compradores) **antes do lançamento da versão Freemium**. Na prática: as contas que existirem no dia da virada e, a partir da 1.5.0 (ainda paga), também quem instalou antes da virada e só criar a conta depois (o app confere a data de instalação no aparelho).
3. **Sem teste grátis.**
4. **Plano anual: R$ 19,90** (além do mensal de R$ 1,99).
5. **Quando a assinatura acaba:** nada é apagado. Tarefas e pensamentos ficam guardados; só os recursos Premium ficam bloqueados até a pessoa assinar de novo. A Google Agenda para de receber eventos novos.
6. **Vender pelo site (Pix ou cartão), para quem não tem Android:** projeto futuro. Por enquanto, a assinatura só é vendida pelo app Android.
7. **Compartilhar com quem é grátis:** quem envia precisa ser Premium. Se quem recebe não for Premium, o compromisso fica esperando e a pessoa vê "Assine o Premium para receber".
8. **Endereço do app web:** `app.edsavia.com.br`. O `edsavia.com.br` vira a página de apresentação; `/privacidade`, `/termos` e `/excluir-conta` continuam funcionando. ✅ **Feito em 05/12/2026**, antes do Freemium (só o Evandro usava a web). O menu da versão web ganhou "Conheça o Avia", que abre o site de apresentação.

Plano completo em PDF (só no computador do Evandro, fora do Git): `PLANO_FREEMIUM.pdf`.

**Andamento:**
- ✅ **Etapa 1 (contas do Google), 05/12/2026:** no projeto do Firebase do Avia (Google Cloud), a "Google Play Android Developer API" foi ativada e foi criada a conta de serviço `avia-assinaturas`, sem papéis no Cloud. A chave JSON foi baixada e guardada **fora** da pasta do projeto; ela vai para o Worker com `wrangler secret put` quando o código existir, e nunca para o Git. No Play Console (Usuários e permissões), a conta de serviço recebeu acesso **só ao Avia**, com: ver informações do app (somente leitura), ver dados financeiros e gerenciar pedidos e assinaturas. O Google pode levar até 36 h para a permissão valer.
- ✅ **Teste de licença, 05/12/2026:** no Play Console (Gerenciar conta → Configurações de apps do Google Play → Teste de licença), criada a lista "Licença - Evandro", só com a conta do celular do Evandro, e a resposta RESPOND_NORMALLY. Compras feitas por essa conta são de teste, sem cobrança. **Nunca marcar a lista "Testadores AVIA"** como testadores de licença: eles ganhariam o Premium de graça.
- ✅ **Taxa de serviço de 15%, 05/12/2026:** até esse dia a conta **não estava inscrita** e pagava 30% nas vendas. Foi criado o grupo de contas "EDS IDEAS FACTORY" (só esta conta; resposta "Não" às contas associadas) e feita a inscrição. Vale a partir de 05/12/2026 (não é retroativo), para o primeiro US$ 1 milhão por ano. O status fica em Gerenciar conta → Contas de desenvolvedor associadas.
- ✅ **Perfil para pagamentos** conferido em 05/12/2026: conta bancária cadastrada e sem avisos.
- ✅ **E-mail de contato da conta de desenvolvedor** trocado pelo Evandro em 06/12/2026.
- **Decisão do Evandro (06/12/2026): opção A.** Sem Pub/Sub (que exigiria cobrança ativa no Google Cloud). O servidor confere a assinatura com o Google quando ela vence e quando a pessoa abre o app; um cancelamento pode levar algumas horas para aparecer. Dá para passar para as notificações em tempo real depois, se fizer falta.
- **Ordem obrigatória do Google:** os planos de assinatura só podem ser criados no Play Console **depois** de enviar uma versão do app com a função de pagamento (Billing). Por isso: etapa 2 (servidor) → etapa 3 (app 1.5.0) → etapa 4 (enviar a 1.5.0 ao **teste interno**, só a conta do Evandro, criar os planos e fazer compras de teste) → documentos → dia da virada.

- ✅ **Etapa 2 (servidor), 06/12/2026:** publicada (`worker/src/premium.ts`, migração 0025). Testada no banco local com contas descartáveis (34 de 34 conferências).
  - **Regra:** Premium = antes da virada (todo mundo) **ou** vitalício (conta criada antes da virada, app instalado antes da virada ou `premium_vitalicio = 1`) **ou** assinatura ativa conferida com o Google.
  - **Virada:** a variável `FREEMIUM_DESDE` em `worker/wrangler.toml` (vazia = não houve virada). No dia, preencher com a data e hora em ISO/UTC e publicar o servidor. **Nenhum dado de conta precisa ser alterado:** o vitalício é calculado pela data de criação da conta.
  - **Rotas novas:** `POST /assinatura` (confere com o Google, confirma a compra (acknowledge) e liga a compra a uma só conta); `PUT /usuario/instalacao` (data de instalação, só do app, uma vez, até 90 dias depois da virada); `GET /usuario` passa a devolver `premium` e reconfere a assinatura (vencida: no máximo 1 vez por hora; ativa: 1 vez por dia).
  - **Bloqueios (só depois da virada, resposta 402):** apelido, compartilhar e aceitar, criar/alterar no "Avia que alivia!", transferir e aceitar transferência, e a versão web inteira (o navegador manda o cabeçalho Origin), exceto ver o perfil e excluir a conta. Ler, recusar e cancelar continuam livres.
  - **Risco aceito:** alguém com conhecimento técnico pode informar uma data de instalação falsa e ganhar o vitalício.
  - ✅ **Chave da conta de serviço** colocada no Worker pelo Evandro em 06/12/2026 (segredo `GOOGLE_PLAY_CONTA_SERVICO`). Teste em produção com uma conta descartável (já excluída): o login no Google funcionou e um código de compra inventado voltou como "Compra não encontrada", que é o esperado.

- 🔨 **Etapa 3 (app 1.5.0), em andamento desde 06/12/2026:** código escrito e conferido (tipos, `expo-doctor` 21/21, montagem web e Android sem erro). Servidor e versão web publicados em 06/12/2026 (antes da virada, nada muda para ninguém). **Build 1.5.0 de produção** gerado em seguida (ver a linha "Build Android").
  - **Biblioteca de pagamento:** `expo-iap` (indicada pela documentação do Expo; o Expo 57 não tem pacote próprio). Descartado o RevenueCat (serviço externo que receberia os dados de compra). Também entrou o `expo-application` (data de instalação).
  - **Produto no Play Console (a criar na etapa 4):** assinatura com id **`avia_premium`** e dois planos básicos, **`mensal`** (R$ 1,99) e **`anual`** (R$ 19,90). O app busca os preços no Google.
  - **Arquivos:** `src/premium/` (situação Premium, compras, aviso de vitalício, bloqueio da web, data de instalação) e `src/screens/AssinaturaScreen.tsx` (tela "Avia Premium").
  - **Antes da virada o app fica igual à 1.4.0:** sem cadeado, sem selo e sem oferta. Depois da virada (ou numa conta de teste): selo no menu junto do nome ("⭐ Premium vitalício", "⭐ Premium" ou "Grátis · Conheça o Premium"), item "⭐ Avia Premium" no menu, aviso único para os vitalícios e cadeados (nome, compartilhar, receber, mover para outra conta, Google Agenda e criar no "Avia que alivia!"). Na web, quem não é Premium vê o aviso "A versão web é do Avia Premium".
  - **Contas de teste:** `FREEMIUM_TESTE_CONTAS` em `worker/wrangler.toml` (ids separados por vírgula). Para elas o servidor age como se a virada já tivesse acontecido e elas não fossem vitalícias. Testado no banco local.
  - **Também entrou:** correção do campo de senha (largura) e o login web com largura máxima.

- 🔨 **Etapa 4 (teste interno e assinatura), em andamento desde 06/12/2026:**
  - ✅ 1.5.0 (versão 6) publicada no **Teste interno** do Play, só para a lista **"Interno - Evandro"** (o e-mail do celular do Evandro). Instalada e aberta no celular dele: sem diferença visível, como esperado antes da virada.
  - ✅ Assinatura **`avia_premium`** ("Avia Premium") criada, com 4 benefícios. Planos básicos **`mensal`** (BRL 1,99, carência de 7 dias) e **`anual`** (BRL 19,90, carência de 14 dias), **só no Brasil, ambos ativos**. Ninguém consegue comprar sem querer: a tela de assinatura só aparece para contas de teste ou depois da virada.
  - ✅ **Teste feito em 06/12/2026** com a conta descartável "Teste Premium" (em `FREEMIUM_TESTE_CONTAS`): cadeados, compra de teste do mensal, troca para o anual (a compra antiga ficou marcada como substituída) e confirmação (acknowledge) pelo servidor. Tudo funcionou.
  - ✅ **Correções depois do teste (06/12/2026):**
    - servidor (publicado, `66318a8e`): assinatura vencida e ainda não conferida depois do vencimento é conferida com o Google na hora (antes, quem renovava podia ficar até 1 hora como "Grátis");
    - app (no código, **sem build**, decisão do Evandro): todo toque no menu fecha o menu; espaço embaixo do botão "Assinar" para não ficar atrás da barra do Android. Entram no próximo build da 1.5.0.
  - ✅ **Site com os planos (06/12/2026), guardado para o dia da virada** (decisão do Evandro: não publicar antes, porque o app ainda é pago): seção "Planos" em `site/index.html` (Grátis × Premium, Premium vitalício e perguntas frequentes), link "Planos" no menu, selos "⭐ Premium" nos recursos e "Grátis para Android" no topo. **No dia da virada:** `npm run deploy:site`.
  - ✅ **Capturas novas da loja (06/12/2026):** 8 imagens 1080×1920 com fundo azul e frase, em `marketing/play-store/prontos para a loja/` (com o ícone e o banner azuis). Ícone e capturas enviados para revisão no Play Console em 06/12/2026 ("Alterações em análise").
  - 🔨 **Celular perdido (06/12/2026), testado no banco local (14 de 14); servidor (`8060329d`) e web publicados; a parte do app entra no próximo build:**
    - servidor: o 401 diz o motivo (`conta_excluida`, `sessao_encerrada` ou `sessao_invalida`); rota nova `POST /usuario/encerrar-outras-sessoes` ("Sair de todos os outros aparelhos", vale também para quem só entra com Google); no site, quem é grátis continua podendo trocar a senha, sair dos outros aparelhos e excluir a conta;
    - app: botão "Sair de todos os outros aparelhos" em Configurações; quando a conta é excluída ou desconectada pelo dono, o aparelho **apaga a cópia local** dela (confere de novo com o servidor antes; sessão só vencida não apaga nada);
    - web: na tela de bloqueio do Premium, "Perdeu o celular? Segurança da conta" (sair dos outros aparelhos, trocar a senha e excluir a conta). Sem isso, um usuário grátis não conseguiria excluir a conta pela web depois da virada;
    - risco aceito: trocar a senha ou sair dos outros aparelhos apaga a cópia dos outros aparelhos do próprio dono; tarefas criadas sem internet e ainda não enviadas por eles se perdem.
  - ✅ **Documentos (06/12/2026):**
    - política de privacidade (`public/privacidade.html` e `.md`): dados da assinatura, data de instalação, Premium vitalício, "Sair de todos os outros aparelhos" e "excluir a conta não cancela a assinatura". **Publicada em 06/12/2026** (site e app web), antes da 1.5.0 ir para a produção, como precisava. O `.md` agora é gerado a partir da página (`scripts/html-para-md.py`);
    - página de excluir conta: aviso da assinatura e "Perdeu o celular?" (publicada em 06/12/2026);
    - termos de uso Freemium **guardados** em `virada/termos.html` (planos, renovação, cancelamento, arrependimento de 7 dias, vitalício), com `DATA_DA_VIRADA` a preencher. **Compromissos aprovados pelo Evandro (06/12/2026):** arrependimento de 7 dias só na primeira assinatura (não nas renovações); vitalício "enquanto o Avia existir"; se o Avia for encerrado, aviso de 30 dias, fim das cobranças e devolução proporcional do período pago não usado;
    - roteiro do dia da virada em `virada/LEIAME.md`.
  - ✅ **Texto da ficha da loja (07/12/2026):** aprovado pelo Evandro, guardado em `marketing/play-store/textos-da-loja-freemium.md` (fora do Git). Colar só no dia da virada, depois de mudar o preço.
  - ✅ **Segurança dos dados (07/12/2026):** acrescentado "Informações financeiras → Histórico de compras" (coletado, não compartilhado, não efêmero, opcional, finalidades: funcionalidade do app e gerenciamento de conta). Salvo; vai para a revisão junto com a 1.5.0.
  - ⚠️ **Conferir depois (decisão do Evandro):** na visualização da Segurança dos dados, "Dados coletados" mostra só o histórico de compras, mas a etapa 4 tem também nome, e-mail, IDs de usuários, conteúdo gerado pelo usuário e IDs do dispositivo. Talvez tenham sido marcados como "efêmeros" na primeira declaração; revisar as respostas de cada um.
  - 🎉 **Virada feita em 07/12/2026, às 16h55 (`FREEMIUM_DESDE = "2026-12-07T19:55:00Z"`):** servidor publicado (versão `31757191`), com a conta de teste retirada de `FREEMIUM_TESTE_CONTAS`; termos de uso Freemium publicados (`public/termos.html` e `TERMOS_DE_USO.md`, data 7 de dezembro de 2026); app web e site com os planos publicados.
  - ✅ **Play Console (07/12/2026, pelo Evandro):** preço do app mudado para **grátis** (não tem volta) e descrição nova da loja (`marketing/play-store/textos-da-loja-freemium.md`) enviada para revisão. A página pública da loja já mostra "Instalar", sem preço, e "Compras no app".
  - ✅ **Conferência (07/12/2026):** a conta do Evandro recebeu o aviso "Você é Avia Premium para sempre!" e o selo de vitalício; a versão web funciona para ele.
  - **Falta:** confirmar a aprovação do texto da loja; conferir com uma conta nova que aparece "Grátis · Conheça o Premium" e que a web bloqueia quem é grátis (mas deixa excluir a conta).
  - **Atenção:** quem comprar o app pago entre 16h55 e a hora em que o preço grátis valer na loja, e criar a conta depois, deve ganhar o vitalício pela data de instalação (enviada pela 1.5.0); convém conferir essas contas depois.

- 🔨 **Versão 1.6.0: voz com limite no Grátis (decisão do Evandro, 08/12/2026).** No plano Grátis, **3 lembretes por voz por dia**; no Premium e para os vitalícios, sem limite. Digitar continua livre.
  - **Código pronto (sem build):** `src/premium/limiteVoz.ts` (contagem por conta e por dia, guardada no aparelho) e `src/components/CapturaRapida.tsx` (linha "🎙️ Voz grátis hoje: X de 3 restantes"; ao esgotar, o microfone vira cadeado e abre a tela Avia Premium). Conta quando um lembrete que veio da voz é salvo (Confirmar ou Corrigir); ditar e cancelar não gasta. Tela Avia Premium com o benefício novo. `app.json` em 1.6.0.
  - **Só no app:** a voz é reconhecida no próprio celular e não passa pelo servidor. Quem não atualizar continua com a voz livre. Reinstalar o app zera a contagem do dia (risco aceito).
  - **Textos já ajustados no código, a publicar quando a 1.6.0 estiver na loja:** termos (`public/termos.html`, com `DATA_VOZ` a preencher e o `.md` a gerar), site (plano Grátis, plano Premium e pergunta frequente) e texto da loja (`marketing/play-store/textos-da-loja-freemium.md`).
  - **Para testar:** a conta do Evandro é vitalícia, e uma conta nova criada no celular dele também viraria vitalícia (o app foi instalado antes da virada). Por isso a conta "Teste Premium" voltou para `FREEMIUM_TESTE_CONTAS` (servidor `f0824c57`, 08/12/2026) e ficou lá de vez (decisão de 12/12/2026).
  - ✅ **Publicada:** AAB 1.6.0 (versionCode 8), build EAS `7094825b`, **aprovada e publicada na produção (100%) em 08/12/2026 às 17h32** (envio 8). Termos (data 8 de dezembro de 2026) e site publicados no mesmo dia; o site ganhou a pergunta "Como funcionam as tarefas que se repetem?". ✅ **Teste da voz feito e aprovado pelo Evandro** (limite de 3 com a conta "Teste Premium") e **texto novo da loja colado** (confirmado em 12/12/2026). **Decisão do Evandro (12/12/2026):** a conta "Teste Premium" **fica em `FREEMIUM_TESTE_CONTAS` de forma permanente**, para ele continuar testando o plano Grátis (o servidor a trata como Grátis, mesmo criada num aparelho com o app instalado antes da virada). Não tirar.
  - **Build:** AAB de produção 1.6.0 (versionCode 8), build EAS `7094825b` (08/12/2026), autorizado pelo Evandro. Caminho (decisão do Evandro, 08/12/2026): **direto para a produção com 100%, sem teste interno** (ele foi avisado do risco); depois da aprovação, testar com a conta "Teste Premium" e publicar termos (`DATA_VOZ`), site e texto da loja.

- ✅ **Repetições "uma à frente" (pedido do Evandro, 08/12/2026), testado no banco local (13 de 13) e publicado no servidor (`659a0f22`):**
  - **Antes:** o servidor só criava a repetição quando o dia chegava. A diária de amanhã não aparecia em "Amanhã" nem no Calendário, o aniversário do ano que vem só aparecia no próprio dia, e os avisos antecipados (1 dia, 1 semana) **não tocavam** a partir da segunda repetição.
  - **Regra nova (`worker/src/recorrencia.ts`):** sempre existe a **próxima** repetição criada (a primeira data depois de hoje, no horário de Brasília). Aniversário de hoje já mostra o do ano que vem; quando ele chega, aparece o seguinte.
  - **Configuração segue a mais recente (`levarConfiguracaoParaAsProximas` em `worker/src/index.ts`):** editar qualquer repetição (título, categoria, horário, aviso, prioridade) muda o modelo da série e a próxima já criada. Desligar a repetição ou excluir a raiz apaga a próxima que estava à frente. Pular um dia (excluir só aquela) não a recria.
  - Só no servidor: vale para todas as versões do app. Em produção há 167 séries ativas (156 anuais).

**Status:** 🎉 **Freemium no ar desde 07/12/2026, às 16h55.** Etapas 1 a 4 feitas; documentos e texto da loja prontos; build final (versionCode 7) publicado no teste interno e aprovado no celular do Evandro em 07/12/2026 (menu, botão novo, uso normal e sincronização com a web); aprovado e publicado na produção (100%) no mesmo dia.

🎉 **Primeira assinatura real (08/12/2026, 23h21):** plano **anual**, conta nova (e-mail e senha), app instalado minutos antes. No servidor: ativa, confirmada com o Google (acknowledge), não é de teste, vence em 09/12/2027.

---

## 9C. Versão 1.7.0: 5 ajustes pedidos pelo Evandro (12/12/2026)

**Situação:** 🎉 **publicada na Play Store em 12/12/2026 (envio 10, 100%)** e no app web no mesmo dia. `app.json` em 1.7.0.

1. **Configurações reorganizadas:** a tela virou uma lista com 5 partes, cada uma com a sua tela (`src/screens/config/`): Conta (nome no app, trocar de conta, sair, excluir conta na "Zona de perigo"), Preferências (aparência e dados do aparelho), Senhas e segurança (senha, criptografia, sair dos outros aparelhos), Agenda Google e Sobre (site, feedback, privacidade, termos, versão). Saíram só o botão "Sincronizar agora" (o app sincroniza sozinho) e o texto longo do Sobre (trocado pelo link do site).
2. **Tarefa feita não mostra a estrelinha de prioridade.** A prioridade continua guardada: desmarcar o "feita" traz a estrela de volta, e as próximas repetições continuam com prioridade (decisões do Evandro). Só no app (`ItemCard`, `MenuTarefa`, `ItemDetailScreen`).
3. **Botão ☰ abre e fecha o menu** (`alternarDrawer` em `src/navigation/navigationRef.ts`).
4. **"Avia que alivia!" como bloco de notas:** abas "Minhas notas" e "Compartilhadas" (por mim e comigo), convite para escrever, título opcional (sem título vira "Sem título – dd/mm/aaaa"), limite de 500 caracteres mantido. Os textos da tela passaram de "registro" para "nota".
5. **E-mail de boas-vindas automático** (opção A, texto aprovado pelo Evandro): `worker/src/boasVindas.ts`, enviado pelo **Resend** (plano grátis) ao criar a conta (e-mail e senha ou Google). Sem o segredo `RESEND_API_KEY`, nada é enviado. Sem rastreamento de abertura e de cliques. Quem já é Premium ao criar a conta recebe "Você é Avia Premium" no lugar da oferta (quem vira vitalício só depois, pela data de instalação, recebe a oferta: risco aceito).
   - **Política de privacidade** (`public/privacidade.html`): Resend citado (finalidade, prestador e transferência internacional). Data `DATA_EMAIL` a preencher; gerar o `.md` com `scripts/html-para-md.py`. **Publicar antes de ligar o envio.**

   - ✅ **Contas (12/12/2026, pelo Evandro):** conta no Resend; domínio edsavia.com.br **verificado** (região São Paulo, Return-Path `send`), com os registros `send`, `rsend` e `resend._domainkey` colocados pela autorização automática da Cloudflare; rastreamento de abertura e de cliques **desligado**; chave só de envio (`avia-servidor`, domínio edsavia.com.br) guardada no Worker como segredo `RESEND_API_KEY`. **Email Routing** da Cloudflare ativado: `ola@edsavia.com.br` encaminha para o Gmail do Evandro (catch-all desligado). Para isso foram apagados o MX nulo (`.`) e o TXT `v=spf1 -all` da raiz (a proteção antiga de "não recebe e-mail"); o `_dmarc` (`p=reject`) continua.

   - ✅ **Publicado em 12/12/2026:** política de privacidade no site (data 12 de dezembro de 2026; o `.md` foi gerado de novo) e servidor (versão `74070bb3`): **o e-mail de boas-vindas já sai para toda conta nova.** Teste com uma conta descartável (apelido "+boasvindas" do Gmail do Evandro): e-mail recebido, texto conferido e resposta chegando pelo ola@ (aprovado pelo Evandro); conta excluída em seguida.

**Build:** AAB de produção 1.7.0, build EAS `b8166a87` (12/12/2026), **pronto** (versionCode 9). Decisão do Evandro: **sem APK de teste**, direto para a loja.

✅ **Enviado ao Play Console em 12/12/2026** (produção, **lançamento completo, 100%**, decisão do Evandro; único aviso: o de sempre, do arquivo de desofuscação/R8). 🎉 **Aprovado e publicado no mesmo dia** (envio 10).

✅ **App web publicado em 12/12/2026** (app.edsavia.com.br: ajustes 1 a 4 e a política de privacidade nova, conferida no ar). Enviado para o GitHub.

**Falta:** o Evandro atualizar o app pela loja e conferir os 4 ajustes no celular.

### Vídeos tutoriais no site (12/12/2026)
- Na página inicial, logo depois do topo, só uma **faixa azul** "Aprenda a usar o Avia em vídeos curtos" com o botão "Assistir aos vídeos" (e "Vídeos" no menu), que leva à página **edsavia.com.br/videos** (`site/videos.html`): **um vídeo por vez**, com os botões "Parte 1, 2…", cabendo na tela sem rolar (decisão do Evandro: a primeira versão, com os vídeos em fileira na página inicial, ocupava espaço demais). **Publicada** (site e política no app web).
- Os vídeos ficam no canal do YouTube do Evandro como **não listados** (decisão dele). ✅ **Partes 1 a 5 no ar** (a parte 5, código `gu0hWLzKufo`, publicada em 13/12/2026, deploy `5ad4d6e3`; capa em `site/videos/capa-5.jpg`). Para pôr ou trocar um vídeo: o código do link do YouTube vai em `data-video` do botão em `site/videos.html`, depois `npm run deploy:site`. Item com `data-video` vazio fica escondido sozinho.
- Os vídeos passam de 3 minutos, então o YouTube não os trata como Shorts; isso não muda nada no site.
- **Privacidade:** até o toque, só a capa (em `site/videos/`, tirada do próprio vídeo); ao tocar, o vídeo carrega por `youtube-nocookie.com`, o único endereço liberado em `frame-src` (`site/_headers`). A política de privacidade cita o YouTube (Google) entre os prestadores.

### E-mails de engajamento (14/12/2026)
- **Pedido e textos aprovados pelo Evandro ("Ok, pode enviar", 14/12/2026).** 3 versões: Premium vitalício, Avia Premium (assinante) e Grátis. Mesmo remetente e visual do e-mail de boas-vindas (Resend, ola@edsavia.com.br, sem rastreamento). Código em `worker/src/campanhas.ts` (textos em `MODELOS`).
- ✅ **Enviado em 14/12/2026 só para os Premium vitalícios: 57 enviados, 0 falhas** (campanha `engajamento-2026-12`). Antes, as 3 versões foram mandadas como teste para o e-mail da conta do Evandro, e o Resend aceitou as 3. Ficaram de fora 2 endereços que não são e-mail de verdade (a conta interna antiga e a "Teste Premium", que é conta de teste).
- ✅ **Enviado em 16/12/2026 aos 2 assinantes Premium: 2 enviados, 0 falhas** (mesma campanha, `engajamento-2026-12`), a pedido do Evandro, com o **texto novo dele**, que substituiu a versão Premium de 14/12 em `MODELOS`. Uma das contas tinha menos de 7 dias: foi usada a opção nova `"incluirContasNovas": true`, que só vale no plano `premium`. Antes, uma cópia foi para o e-mail da conta do Evandro. Servidor `575621a4`, publicado **sem** a mudança do `visto_em` (migração 0027), que continua pendente.
- ✅ **Segundo e-mail aos Premium vitalícios, 16/12/2026: 57 enviados, 0 falhas** (campanha nova, `vitalicio-2026-12-16`), com o texto aprovado pelo Evandro ("Envie!"): reforça que eles são Premium vitalícios e traz os mesmos 7 itens do e-mail dos assinantes. Substituiu o texto de 14/12 em `MODELOS` (o antigo está no histórico do Git). Antes, uma cópia foi para o e-mail da conta do Evandro. Servidor `ddbb95ad`, também **sem** a mudança do `visto_em` (migração 0027).
- **Descadastro:** link "Clique aqui para sair da lista" no rodapé e os cabeçalhos `List-Unsubscribe` e `List-Unsubscribe-Post` (o "cancelar inscrição" de um clique do Gmail). Rota pública `/email/sair?u=<id>&t=<assinatura>`, assinada com o segredo `EMAIL_SAIR_SEGREDO` (não apagar: sem ele, os links já enviados param de funcionar). Marca `usuarios.emails_avisos_off = 1`; não afeta o e-mail de boas-vindas. Excluir a conta apaga também o registro dos envios.
- **Ninguém recebe a mesma campanha duas vezes:** cada envio fica na tabela `emails_campanhas` (migração 0026).
- **Regras do envio:** pula quem saiu da lista, as contas de `FREEMIUM_TESTE_CONTAS`, contas com menos de 7 dias e endereços inválidos. Plano pela regra de `premium.ts`. O nome é o apelido; sem apelido, o primeiro nome do cadastro.
- **Rota de envio DESLIGADA** (o segredo `ADMIN_CAMPANHA_SEGREDO` foi apagado; a rota `/admin/campanha` responde 404).
- **Falta (decisão do Evandro: cada conta só depois de 7 dias):** enviar a versão **Grátis**. **Como enviar depois (Claude faz):** (1) gerar uma senha forte e guardar com `npx wrangler secret put ADMIN_CAMPANHA_SEGREDO`, dentro de `worker/`; (2) `POST /admin/campanha` com `Authorization: Bearer <senha>` e `{"modo":"simular","plano":"gratis"}` (ou `"premium"`, para assinantes novos) para contar; (3) `{"modo":"enviar","plano":"gratis","limite":15}` repetido até `restantes` chegar a 0 (respeitar o limite do Resend grátis: 100 por dia, contando os de boas-vindas); (4) `npx wrangler secret delete ADMIN_CAMPANHA_SEGREDO`. Quem ficar com 7 dias depois pode ser incluído rodando de novo, porque quem já recebeu é pulado.

### Topo animado e faixa de novidades (18/12/2026)
- Pedido do Evandro ("algo em movimento, como uma central de notícias"; "pode fazer direto e já publicar"). ✅ **Publicado em 18/12/2026** (deploy `d72b2a3a`). Página inicial (`site/index.html`, `estilo.css`, `script.js`, versões `?v=3`).
- **Faixa de novidades** logo abaixo do menu (rola junto com a página, não fica presa no topo): rótulo "Novidades" e os itens passando devagar, com links; para ao passar o mouse ou focar. Para pôr ou tirar uma novidade, editar os `<li>` de `.novidades-lista` (o script duplica a lista sozinho para o giro não ter emenda). Com "reduzir movimento" ligado no aparelho, fica parada e rola com o dedo.
- **Celular do topo animado** (no lugar do print `hoje-lista.jpg`, que continua na galeria): tela Hoje feita em HTML, em loop de cerca de 12 s, só quando está visível: marca "Jantar com a família" como feito (3 → 4 de 5), digita "Ligar para a vó às 19 horas", mostra o cartão Cancelar/Corrigir/Confirmar, confirma, o lembrete entra na lista (4 de 6) e depois é feito (5 de 6). As datas são as de hoje. Com "reduzir movimento", fica parado como um print.
- Saiu a linha "Novo artigo: …" abaixo da faixa dos vídeos: a faixa de novidades faz esse papel (inclusive no celular).
- **Pergunta frequente nova:** "Como acessar a versão web do Avia?" (`id="pergunta-web"`, abre sozinha pelo link da faixa): web só para Premium; no navegador só e-mail e senha; quem entra com Google cria a senha antes em ☰ → Configurações → Senhas e segurança → Salvar senha (senha atual em branco, mínimo 6 caracteres); frase secreta pedida na primeira vez para quem usa a criptografia.

### Artigos no site (12/12/2026, **publicado**)
- Página **edsavia.com.br/artigos** (`site/artigos/index.html`): lista de cartões (capa, título, resumo). Para pôr um artigo novo, copiar o `<li>` comentado na página; o mais novo fica em cima.
- Primeiro artigo: **/artigos/cabeca-que-nao-desliga** (`site/artigos/cabeca-que-nao-desliga.html`), adaptado do texto do The Guardian sobre listas de tarefas (efeito Zeigarnik, Masicampo e Baumeister, David Cohen, David Allen), ligando cada problema a um recurso que o app já tem. Rascunho editável no Claude Docs.
- Capa = foto da jovem exausta às 23h47 enviada pelo Evandro (1200×630, também na prévia do WhatsApp, com `?v=2` no endereço); no meio do artigo, as fotos da Ana e do João gravando lembretes por voz (`site/artigos/voz-ana.jpg` e `voz-joao.jpg`, 800×800, lado a lado no computador e uma embaixo da outra no celular). As imagens originais (PNG) ficam em `marketing/artigos/`, fora do site. O `marketing/capa-cabeca-que-nao-desliga.html` é a capa antiga, sem uso. ✅ **Troca publicada em 12/12/2026** (aprovada pelo Evandro, deploy `93b6bc2c`): página, capa e as 2 fotos respondem 200.
- Estilo da seção em `site/artigos.css` (não mexe no `estilo.css`).
- Página inicial (decisão do Evandro: manter limpa): só "Artigos" no menu e no rodapé, e uma linha "Novo artigo: …" abaixo da faixa dos vídeos (o menu some no celular, por isso a linha). `sitemap.xml` com as 2 páginas novas.
- ✅ **Publicado em 12/12/2026** (autorizado pelo Evandro, deploy `a3f5b859`): /artigos, o artigo e a capa respondem 200, e a página inicial mostra o link "Artigos".

- **Segundo artigo (12/12/2026):** "Sabe aquilo que não sai da sua cabeça? Escreva, anote, registre." em **/artigos/escreva-anote-registre** (`site/artigos/escreva-anote-registre.html`), sobre o "Avia que alivia!": ruminação e ideias que surgem do nada, estudo de Pennebaker (1986) e o texto de Trish Harper (CTRI). Valoriza o diário de papel ("Papel ou celular? Os dois."), avisa que o recurso é do Premium e traz o aviso de procurar psicólogo e o CVV (188). Capa: mulher gravando uma ideia por voz (`capa-escreva-anote-registre*.jpg`); no meio, o rapaz com a lâmpada (`ideia-no-celular.jpg`). Rascunho editável no Claude Docs. A linha "Novo artigo" da página inicial agora aponta para ele.

- **Terceiro artigo (13/12/2026):** "Esqueci de novo: por que a gente esquece o que tinha para fazer (e como resolver)" em **/artigos/esqueci-de-novo** (`site/artigos/esqueci-de-novo.html`), sobre contas, remédios e aniversários esquecidos e os lembretes. Fontes: Gilbert et al. 2023 (lembretes externos: cerca de 45% de esquecimento sem ajuda contra cerca de 5% com lembrete, em experimentos), Thakkar et al. 2016 (JAMA Intern Med: adesão a remédios de 50% para 67,8% com mensagens), PNAUM 2016 (30,8% com baixa adesão no Brasil), UFRGS 2003 (memória prospectiva) e Masicampo e Baumeister 2011. Capa: mulher na cama à noite com boleto, remédio e cartão de aniversário (`capa-esqueci-de-novo*.jpg`); no meio, homem na cozinha com o lembrete do remédio da pressão (`lembrete-remedio.jpg`, 1200×675). Originais PNG em `marketing/artigos/`. Rascunho editável no Claude Docs. A linha "Novo artigo" da página inicial agora aponta para ele. Publicado em 13/12/2026 (deploy `4f76c852`).

- **Quarto artigo (13/12/2026):** "“Avia, menino!”: de onde vem o nome do Avia" em **/artigos/por-que-avia** (`site/artigos/por-que-avia.html`), sobre a origem do nome: aviar = a- + via + -ar (Priberam, Dicio), o uso no Nordeste (tese da UFC de 2013 sobre Rachel de Queiroz, p. 95; prefácio de *O Tempo das Lebres*, 2018) e a ligação com o app. Fontes da pesquisa do ChatGPT que não se confirmaram foram descartadas (tese da UNIRIO, frase de *O Cabeleira*, dissertação da UFPB). Capa: o menino amarrando o tênis e a avó chamando da porta (`capa-por-que-avia*.jpg`); no meio, o mesmo menino adulto com o lembrete "Avia, João! Ligar para a vó" (`lembrete-avia.jpg`). Originais PNG em `marketing/artigos/`. A linha "Novo artigo" da página inicial agora aponta para ele. Publicado em 13/12/2026 (deploy `8770ee36`).

---

## 10. Histórico resumido

| Data | Marco |
|---|---|
| 19–20/07/2026 | Começo: parser PT-BR, SQLite, Worker + D1, login (e-mail e Google), várias contas, recorrência, microfone. |
| 25/07/2026 | Recorrência passa a ser gerada no servidor. Arquivamento no R2. |
| 21–25/08/2026 | Criptografia E2E, compartilhamento de itens, notificações push, modo escuro, foto, troca de contas, exclusão de conta. |
| 17–18/10/2026 | "Avia que alivia!", versões 1.1.0 e 1.2.0, nova identidade visual (índigo). |
| 31/10–01/11/2026 | Preparação para o Play: política, exclusão pela web, app criado (pago, R$ 1,49), chave do EAS, teste fechado com a versão 1.2.0 (3). |
| 08/11/2026 | Google Agenda (Android). Troca da frase secreta. |
| 09–10/11/2026 | Rodada de segurança (6 etapas), backup cifrado, plano de incidentes. |
| 10/11/2026 | Transferência de tarefas (migração 0021). Correção da sincronização. |
| 12/11/2026 | Redução de leituras no D1 (migração 0022, cache na web). |
| 13/11/2026 | Tudo juntado no `master`. Política atualizada. Versão **1.3.0 (4)** aprovada no teste fechado. |
| ~15/11/2026 | Convite enviado. 12 testadores ativos: começa a contagem dos 14 dias. Status de comerciante declarado. |
| 28/11/2026 | 14 dias cumpridos. **Pedido de acesso à produção enviado** (10h40). Decisão: Workers Paid só depois. Freemium anotado como próximo projeto. |
| 29/11/2026 | **Google concede o acesso à produção.** Preço muda para R$ 4,90. Versão 4 (1.3.0) **publicada na Play Store** (Brasil, 100%), às 17h53. Aviso de conta nova (push para o Evandro) publicado no servidor. |
| 07/12/2026 | Versão **1.5.0 (7)** aprovada e publicada na produção (100%). 🎉 **Virada do Freemium às 16h55**: o Avia passa a ser grátis com o Avia Premium; quem já tinha conta vira Premium vitalício. |
| 08/12/2026 | Versão **1.6.0 (8)** publicada (100%): voz com limite de 3 lembretes por dia no Grátis. Servidor: as repetições passam a ter sempre a próxima criada ("uma à frente"), e os avisos antecipados voltam a funcionar em todas. |
| 08/12/2026, 23h21 | 🎉 **Primeira assinatura real** do Avia Premium (plano anual). |
| 13/12/2026 | Versão **1.8.0 (10)** publicada: ordem por horário no Calendário, recolher o calendário e compartilhados que se atualizam sozinhos. Versão **1.9.0 (11)** gerada: aviso de versão nova com atualização dentro do app. |
| 14/12/2026 | 📧 **E-mails de engajamento:** 57 enviados aos Premium vitalícios (0 falhas), com descadastro (migração 0026, servidor `ad83650f`). |
| 16/12/2026 | 📧 E-mail com o guia do Premium enviado aos 2 assinantes e aos 57 vitalícios (0 falhas). |
| 12/12/2026 | Versão **1.7.0 (9)** publicada (100%) e no app web: Configurações em partes, estrela some ao concluir, menu abre e fecha, "Avia que alivia!" como bloco de notas. E-mail de boas-vindas automático (Resend) e ola@edsavia.com.br. |
| 05/12/2026 | Checagem geral (tudo no ar; o backup de 23/11 não rodou). **Correção da sincronização** entre aparelhos (migração 0024, publicada; os aparelhos recebem tudo de novo uma vez). Apelido e sugestão de e-mails no servidor (0023). Versão **1.4.0** (8 melhorias e a cor azul): APK testado e aprovado, site publicado e versão 5 **aprovada e publicada** na produção no mesmo dia (100%). Todas as decisões do Freemium tomadas. **Site de apresentação** no ar em edsavia.com.br; o app web mudou para **app.edsavia.com.br**. |

---

## 11. Outros documentos

- `CLAUDE.md` / `AGENTS.md`: instruções para o Claude.
- `RELATORIO_PLAY_STORE.md`: auditoria do Play de 31/10/2026.
- `AVALIACAO_E_MELHORIAS.md`: avaliação e ideias.
- `scripts/backup/LEIAME.md`: backup.
- `PROMPT_CLAUDE_CODE_*.md`: roteiros de trabalho do Evandro. Ficam fora do Git e são só para consulta.
