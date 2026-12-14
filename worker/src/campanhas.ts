/**
 * E-mails de engajamento (campanhas), pedido do Evandro em 14/12/2026, com os
 * textos aprovados por ele. Mesmo remetente e mesmo visual do e-mail de
 * boas-vindas (src/boasVindas.ts), enviado pelo Resend, SEM rastreamento de
 * abertura e de cliques (desligado no painel do Resend; o e-mail não tem
 * imagens).
 *
 * Duas rotas, as duas fora do login do app:
 *
 *   GET/POST /email/sair?u=<id>&t=<assinatura>
 *     Descadastro. A assinatura é um HMAC-SHA256 do id com o segredo
 *     EMAIL_SAIR_SEGREDO, então ninguém consegue tirar outra pessoa da lista.
 *     O POST atende o "cancelar inscrição" de um clique do Gmail
 *     (List-Unsubscribe-Post). Não afeta o e-mail de boas-vindas.
 *
 *   POST /admin/campanha   (cabeçalho Authorization: Bearer <ADMIN_CAMPANHA_SEGREDO>)
 *     Dispara uma campanha. Sem o segredo ADMIN_CAMPANHA_SEGREDO no Worker, a
 *     rota responde 404 (é assim que ela fica DESLIGADA entre uma campanha e
 *     outra: `npx wrangler secret delete ADMIN_CAMPANHA_SEGREDO`).
 *     Corpo JSON:
 *       { "plano": "vitalicio" | "premium" | "gratis",
 *         "modo": "simular" | "enviar" | "teste",
 *         "campanha": "engajamento-2026-12",   (opcional, este é o padrão)
 *         "limite": 10,                        (enviar: quantos por chamada, até 15)
 *         "testePara": "email@..." }           (teste: manda as 3 versões para esta conta)
 *     - simular: só conta quem receberia (e quantos foram pulados, por motivo).
 *     - enviar: manda até `limite` e-mails e grava cada um em emails_campanhas;
 *       chame de novo até "restantes" chegar a 0. Ninguém recebe duas vezes.
 *     - teste: manda as 3 versões para UMA conta, sem gravar nada.
 *     Pula: quem pediu para sair, contas de teste do Freemium, contas criadas
 *     há menos de 7 dias e endereços que não são e-mail de verdade.
 */

import { dataParaMs, ehContaDeTeste, viradaMs, type EnvPremium } from './premium';
import { primeiroNome } from './boasVindas';

export interface EnvCampanhas extends EnvPremium {
  RESEND_API_KEY?: string;
  EMAIL_REMETENTE?: string;
  EMAIL_SAIR_SEGREDO?: string;
  ADMIN_CAMPANHA_SEGREDO?: string;
}

type Json = (data: unknown, status?: number) => Response;
export type Plano = 'vitalicio' | 'premium' | 'gratis';

const REMETENTE_PADRAO = 'Evandro, do Avia <ola@edsavia.com.br>';
const ENDERECO_API = 'https://avia-api.sgtevandrodias.workers.dev';
export const CAMPANHA_PADRAO = 'engajamento-2026-12';
const DIAS_MINIMOS_DE_CONTA = 7;
const LIMITE_MAXIMO_POR_CHAMADA = 15; // o plano grátis do Worker permite 50 subpedidos por chamada
const PAUSA_ENTRE_ENVIOS_MS = 600; // o Resend grátis aceita cerca de 2 por segundo

// ---------------------------------------------------------------------------
// Textos aprovados pelo Evandro (14/12/2026). **negrito**, "- " = item de lista.
// ---------------------------------------------------------------------------

interface Modelo {
  assunto: (nome: string) => string;
  preCabecalho: string;
  corpo: string[]; // um parágrafo por posição; listas como linhas "- " dentro do mesmo bloco
}

const ATUALIZAR_COMUM =
  'Abra a Google Play, procure por Avia e toque em Atualizar, se o botão aparecer.';

export const MODELOS: Record<Plano, Modelo> = {
  vitalicio: {
    assunto: (n) => (n ? `${n}, você estava aqui desde o começo. Obrigado!` : 'Você estava aqui desde o começo. Obrigado!'),
    preCabecalho: 'Seu Premium é para sempre. Veja o que tem de novo para você.',
    corpo: [
      'Oi, {nome}!',
      'Você conheceu o Avia antes de todo mundo, quando ele ainda estava sendo testado e ajustado. Foi gente como você, usando, reclamando e dando ideia, que fez o app chegar até aqui. Por isso, quando o Avia ficou grátis, quem já estava com a gente ganhou o Premium vitalício. Sem pagar nada a mais, enquanto o Avia existir.',
      'Você vê o selo ⭐ Premium vitalício no menu, junto do seu nome.',
      'O Avia mudou bastante nos últimos tempos, então vale relembrar tudo o que está liberado para você:',
      [
        '- **Fale à vontade.** Lembretes por voz sem limite. Diga "consulta dia 20 às 14 horas" e o Avia entende a data, a hora e a categoria.',
        '- **Avia que alivia!** Agora como bloco de notas, com as abas "Minhas notas" e "Compartilhadas". Escreva ou fale o que está sentindo, com até 500 caracteres. Só você vê, a não ser que decida compartilhar.',
        '- **Compartilhe compromissos** com outras pessoas do Avia e receba os delas.',
        '- **Passe a tarefa adiante.** No Calendário, segure um item e mova para outra conta do Avia.',
        '- **Google Agenda** no Android e **o Avia no computador**, em app.edsavia.com.br, com a mesma conta.',
        '- **Repetições sempre à vista.** A próxima vez de uma tarefa que se repete já aparece no Calendário: o aniversário deste ano já mostra o do ano que vem.',
        '- **Do seu jeito.** Escolha como o app te chama: "Avia, {nome}!"',
      ].join('\n'),
      '**Um pedido, se puder:** se o Avia faz diferença no seu dia, conte para alguém. O app é grátis para baixar na Google Play, e uma avaliação na loja ajuda outras pessoas a encontrá-lo.',
      `**Para ver as novidades, atualize o Avia.** Algumas coisas desta lista, como as abas do "Avia que alivia!", só aparecem na versão mais nova. ${ATUALIZAR_COMUM} Se aparecer só Abrir, você já está em dia. Dica: na página do Avia na Google Play, toque nos três pontinhos lá em cima e marque Ativar atualização automática.`,
      'Tem vídeos curtos mostrando cada recurso em edsavia.com.br/videos.',
      'E continue mandando suas ideias: é só responder este e-mail. Eu leio pessoalmente.',
    ],
  },

  gratis: {
    assunto: (n) => (n ? `${n}, o Avia faz mais do que você imagina` : 'O Avia faz mais do que você imagina'),
    preCabecalho: 'Tudo isso de graça, para sempre. E um convite sem pressa.',
    corpo: [
      'Oi, {nome}!',
      'Aqui no Nordeste, quando tem coisa esperando para ser feita, a gente diz: avia! Foi daí que nasceu o Avia. Anotou, lembrou, fez.',
      'Quero te mostrar o que você já pode fazer no plano Grátis, que é seu para sempre:',
      [
        '- **Fale e pronto.** Toque no microfone e diga "dentista sexta às 10 horas". O Avia entende a data, a hora e a categoria sozinho. No Grátis são 3 lembretes por voz por dia, e digitando é à vontade.',
        '- **Aviso na hora certa.** Escolha ser lembrado no horário, 5 minutos, 30 minutos, 1 hora, 1 dia ou até 1 semana antes.',
        '- **O que se repete, se repete sozinho.** Conta de luz todo mês, remédio todo dia, aniversário todo ano. Escreva "aniversário" e o Avia já marca como anual.',
        '- **Seu dia à vista.** A tela Hoje mostra quantas tarefas você já fez. O que ficou para trás aparece em vermelho, e o que é prioridade ganha uma estrela e vai para o topo.',
        '- **Terminou tudo? Tem festa.** Quando você conclui a última tarefa do dia, o Avia comemora com você.',
        '- **E mais:** funciona sem internet, categorias com cores, busca rápida, modo escuro e criptografia opcional.',
      ].join('\n'),
      '**Dica para hoje:** antes de dormir, abra o Avia e coloque lá tudo o que está rodando na sua cabeça para amanhã. Cabeça leve, sono melhor.',
      '**Quer ir além?**',
      'Se um dia sentir vontade de mais, o Avia Premium custa R$ 1,99 por mês (ou R$ 19,90 por ano) e libera:',
      [
        '- lembretes por voz sem limite;',
        '- o "Avia que alivia!", um cantinho privado para escrever ou falar o que você está sentindo;',
        '- compartilhar compromissos com a família e os amigos, e receber os deles;',
        '- mover tarefas para outra conta do Avia;',
        '- enviar seus compromissos para a Google Agenda;',
        '- usar o Avia no computador, em app.edsavia.com.br;',
        '- escolher como o app te chama: "Avia, {nome}!"',
      ].join('\n'),
      'Para assinar, é só abrir o menu do app e tocar em ⭐ Avia Premium. Sem pressa: o Grátis continua seu do mesmo jeito.',
      `**Mantenha o Avia atualizado.** As novidades chegam pelas atualizações. ${ATUALIZAR_COMUM} Se aparecer só Abrir, você já está com a versão mais nova. Dica: na página do Avia na Google Play, toque nos três pontinhos lá em cima e marque Ativar atualização automática. Assim você não precisa lembrar disso.`,
      'Tem vídeos curtos mostrando cada passo em edsavia.com.br/videos.',
      'Ficou com alguma dúvida ou tem uma ideia para o Avia? Responda este e-mail. Eu leio pessoalmente.',
    ],
  },

  premium: {
    assunto: (n) => (n ? `Obrigado por assinar, ${n}! Já usou tudo do seu Premium?` : 'Obrigado por assinar! Já usou tudo do seu Premium?'),
    preCabecalho: 'Um guia rápido para tirar o máximo do Avia.',
    corpo: [
      'Oi, {nome}!',
      'Primeiro, obrigado. Você escolheu apoiar o Avia, e isso ajuda o app a continuar crescendo do jeito que ele nasceu: simples, sem anúncios e sem rastreamento.',
      'Agora, deixa eu te mostrar o que a sua assinatura libera. Tem coisa aqui que muita gente ainda não descobriu:',
      [
        '- **Fale à vontade.** Sem limite de lembretes por voz. Toque no microfone, ou segure como num áudio de mensagem, e diga do seu jeito: "pagar o aluguel dia 5 todo mês".',
        '- **Avia que alivia!** Um cantinho privado para escrever ou falar o que você está sentindo, com título e até 500 caracteres. Só você vê. Se quiser, compartilha uma nota com seu psicólogo ou psicóloga.',
        '- **Compartilhe compromissos.** O churrasco de domingo, a consulta da sua mãe, a reunião do condomínio: mande para outra pessoa do Avia, ela aceita e recebe o lembrete. Quem recebe também precisa ser Premium.',
        '- **Passe a tarefa adiante.** No Calendário, segure um item, selecione um ou vários e mova para outra conta do Avia. A tarefa passa a ser da outra pessoa.',
        '- **Google Agenda.** No Android, seus compromissos podem ir também para a agenda do celular.',
        '- **No computador.** Entre em app.edsavia.com.br com a mesma conta e use o Avia pelo navegador, junto com o celular.',
        '- **Do seu jeito.** Escolha como o app te chama na tela inicial: "Avia, {nome}!"',
      ].join('\n'),
      '**Dica para esta semana:** compartilhe um compromisso com alguém da sua casa. Quando a tarefa é dividida, ninguém precisa ficar lembrando o outro.',
      'Para ver os detalhes ou gerenciar sua assinatura, abra o menu do app e toque em ⭐ Avia Premium. Se preferir aprender vendo, tem vídeos curtos em edsavia.com.br/videos.',
      `**Mantenha o Avia atualizado.** Os recursos novos chegam pelas atualizações. ${ATUALIZAR_COMUM} Se aparecer só Abrir, você já está com a versão mais nova. Dica: na página do Avia na Google Play, toque nos três pontinhos lá em cima e marque Ativar atualização automática.`,
      'Alguma ideia, dúvida ou recurso que faz falta? Responda este e-mail. Eu leio pessoalmente, e muita coisa do Avia nasceu assim.',
    ],
  },
};

// ---------------------------------------------------------------------------
// Montagem do e-mail
// ---------------------------------------------------------------------------

function escaparHtml(texto: string): string {
  return texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function trocarNome(texto: string, nome: string): string {
  if (!nome) {
    return texto.replace('Oi, {nome}!', 'Oi!').replace(/\{nome\}/g, 'você');
  }
  return texto.replace(/\{nome\}/g, nome);
}

/** Negrito e links (só os endereços do próprio Avia, sem rastreamento). */
function linhaParaHtml(linha: string): string {
  let html = escaparHtml(linha).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\b(app\.edsavia\.com\.br|edsavia\.com\.br\/videos)\b/g, (endereco) =>
    `<a href="https://${endereco}" style="color:#1877F2;">${endereco}</a>`,
  );
  return html;
}

function linhaParaTexto(linha: string): string {
  return linha.replace(/\*\*(.+?)\*\*/g, '$1');
}

/** Nome usado no e-mail: o apelido; sem apelido, o primeiro nome do cadastro. */
export function nomeParaEmail(apelido: string | null | undefined, nome: string | null | undefined): string {
  const escolhido = (apelido ?? '').trim().slice(0, 40) || primeiroNome(nome);
  if (!escolhido || escolhido.includes('@')) return '';
  return escolhido.charAt(0).toLocaleUpperCase('pt-BR') + escolhido.slice(1);
}

export function montarEmailCampanha(
  plano: Plano,
  nome: string,
  linkSair: string,
): { assunto: string; texto: string; html: string } {
  const modelo = MODELOS[plano];
  const blocos = modelo.corpo.map((b) => trocarNome(b, nome));
  const rodape =
    'Você recebeu este e-mail porque tem uma conta no Avia. Não quer mais receber e-mails como este? Clique aqui para sair da lista.';

  const texto = [
    ...blocos.map((b) => linhaParaTexto(b)),
    'Avia!\nEvandro, criador do Avia',
    '---',
    `${rodape}\n${linkSair}`,
  ].join('\n\n');

  const blocosHtml = blocos
    .map((b) => {
      const linhas = b.split('\n');
      if (linhas.every((l) => l.startsWith('- '))) {
        const itens = linhas.map((l) => `<li style="margin-bottom:6px;">${linhaParaHtml(l.slice(2))}</li>`).join('\n');
        return `<ul style="margin:0 0 16px;padding-left:22px;">\n${itens}\n</ul>`;
      }
      return `<p style="margin:0 0 16px;">${linhaParaHtml(b)}</p>`;
    })
    .join('\n');

  const rodapeHtml = escaparHtml(rodape).replace(
    'Clique aqui para sair da lista.',
    `<a href="${escaparHtml(linkSair)}" style="color:#65676b;">Clique aqui para sair da lista.</a>`,
  );

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<body style="margin:0;padding:0;background:#f4f6fa;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escaparHtml(modelo.preCabecalho)}</div>
<div style="max-width:560px;margin:0 auto;padding:24px 20px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#1c1e21;">
${blocosHtml}
<p style="margin:0 0 24px;"><strong>Avia!</strong><br>Evandro, criador do Avia</p>
<p style="margin:0;padding-top:16px;border-top:1px solid #dddfe2;font-size:13px;line-height:1.4;color:#65676b;">${rodapeHtml}</p>
</div>
</body>
</html>`;

  return { assunto: modelo.assunto(nome), texto, html };
}

// ---------------------------------------------------------------------------
// Assinatura do link de descadastro (HMAC-SHA256)
// ---------------------------------------------------------------------------

function base64Url(bytes: ArrayBuffer): string {
  let bin = '';
  for (const b of new Uint8Array(bytes)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function assinar(segredo: string, usuarioId: string): Promise<string> {
  const chave = await crypto.subtle.importKey('raw', new TextEncoder().encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', chave, new TextEncoder().encode(`sair:${usuarioId}`));
  return base64Url(sig);
}

function iguais(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let dif = 0;
  for (let i = 0; i < a.length; i++) dif |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return dif === 0;
}

export async function linkDeSaida(segredo: string, usuarioId: string): Promise<string> {
  const t = await assinar(segredo, usuarioId);
  return `${ENDERECO_API}/email/sair?u=${encodeURIComponent(usuarioId)}&t=${t}`;
}

// ---------------------------------------------------------------------------
// Rota pública: /email/sair
// ---------------------------------------------------------------------------

function paginaHtml(titulo: string, mensagem: string, status = 200): Response {
  const html = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${escaparHtml(titulo)}</title></head>
<body style="margin:0;background:#f4f6fa;font-family:Arial,Helvetica,sans-serif;color:#1c1e21;">
<div style="max-width:480px;margin:48px auto;padding:28px 24px;background:#fff;border-radius:12px;text-align:center;line-height:1.5;">
<p style="font-size:28px;margin:0 0 8px;color:#1877F2;font-weight:bold;">Avia</p>
<h1 style="font-size:20px;margin:0 0 12px;">${escaparHtml(titulo)}</h1>
<p style="margin:0 0 20px;">${escaparHtml(mensagem)}</p>
<p style="margin:0;"><a href="https://edsavia.com.br" style="color:#1877F2;">edsavia.com.br</a></p>
</div></body></html>`;
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function tratarSaidaDaLista(request: Request, env: EnvCampanhas, url: URL): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'POST') return new Response(null, { status: 405 });
  const u = (url.searchParams.get('u') ?? '').slice(0, 100);
  const t = (url.searchParams.get('t') ?? '').slice(0, 100);
  const segredo = env.EMAIL_SAIR_SEGREDO;
  const invalido = () => paginaHtml('Link inválido', 'Este link não é válido. Se quiser sair da lista, responda qualquer e-mail do Avia pedindo, que eu tiro você.', 400);
  if (!segredo || !u || !t) return invalido();
  if (!iguais(await assinar(segredo, u), t)) return invalido();

  await env.DB.prepare('UPDATE usuarios SET emails_avisos_off = 1 WHERE id = ?').bind(u).run();

  if (request.method === 'POST') return new Response('ok', { status: 200 }); // um clique do Gmail
  return paginaHtml('Pronto, você não vai mais receber esses e-mails.', 'Sua conta e suas tarefas continuam do mesmo jeito no Avia. Mudou de ideia? É só responder qualquer e-mail do Avia.');
}

// ---------------------------------------------------------------------------
// Rota de administração: /admin/campanha
// ---------------------------------------------------------------------------

interface ContaRow {
  id: string;
  email: string;
  nome: string | null;
  apelido: string | null;
  criado_em: string;
  app_instalado_em: string | null;
  premium_vitalicio: number | null;
  emails_avisos_off: number | null;
  assinatura_ativa: number;
}

/** Plano da conta, pela mesma regra de src/premium.ts (só com o banco). */
export function planoDaConta(conta: ContaRow, virada: number | null): Plano {
  if (conta.premium_vitalicio === 1) return 'vitalicio';
  if (virada !== null) {
    const criada = dataParaMs(conta.criado_em);
    const instalado = dataParaMs(conta.app_instalado_em);
    if ((criada !== null && criada < virada) || (instalado !== null && instalado < virada)) return 'vitalicio';
  }
  return conta.assinatura_ativa > 0 ? 'premium' : 'gratis';
}

function emailValido(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email) && !/\.(local|test|invalid|example)$/i.test(email);
}

async function enviarPeloResend(
  env: EnvCampanhas,
  para: string,
  email: { assunto: string; texto: string; html: string },
  linkSair: string,
): Promise<{ ok: boolean; id?: string; status?: number }> {
  try {
    const resposta = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.EMAIL_REMETENTE || REMETENTE_PADRAO,
        to: [para],
        subject: email.assunto,
        text: email.texto,
        html: email.html,
        headers: {
          'List-Unsubscribe': `<${linkSair}>, <mailto:ola@edsavia.com.br?subject=Sair%20da%20lista>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        },
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!resposta.ok) return { ok: false, status: resposta.status };
    const corpo = (await resposta.json().catch(() => ({}))) as { id?: string };
    return { ok: true, id: corpo.id };
  } catch {
    return { ok: false, status: 0 };
  }
}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function tratarAdminCampanha(request: Request, env: EnvCampanhas, json: Json): Promise<Response> {
  const segredoAdmin = env.ADMIN_CAMPANHA_SEGREDO;
  // Sem o segredo, a rota não existe (fica desligada entre campanhas).
  if (!segredoAdmin || segredoAdmin.length < 32) return json({ erro: 'Rota não encontrada' }, 404);
  const enviado = (request.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!iguais(enviado, segredoAdmin)) return json({ erro: 'Não autorizado' }, 401);
  if (request.method !== 'POST') return json({ erro: 'Use POST' }, 405);
  if (!env.RESEND_API_KEY || !env.EMAIL_SAIR_SEGREDO) {
    return json({ erro: 'Faltam os segredos RESEND_API_KEY ou EMAIL_SAIR_SEGREDO no Worker.' }, 500);
  }

  const corpo = (await request.json().catch(() => ({}))) as {
    plano?: string;
    modo?: string;
    campanha?: string;
    limite?: number;
    testePara?: string;
  };
  const campanha = (corpo.campanha ?? CAMPANHA_PADRAO).slice(0, 60);
  const modo = corpo.modo;

  // Teste: as 3 versões (ou só a do plano pedido) para UMA conta, sem gravar.
  if (modo === 'teste') {
    const para = (corpo.testePara ?? '').trim().toLowerCase();
    const conta = await env.DB.prepare('SELECT id, nome, apelido FROM usuarios WHERE lower(email) = ?')
      .bind(para)
      .first<{ id: string; nome: string | null; apelido: string | null }>();
    if (!conta) return json({ erro: 'testePara precisa ser o e-mail de uma conta do Avia.' }, 400);
    const planos: Plano[] = corpo.plano && corpo.plano in MODELOS ? [corpo.plano as Plano] : ['vitalicio', 'gratis', 'premium'];
    const nome = nomeParaEmail(conta.apelido, conta.nome);
    const linkSair = await linkDeSaida(env.EMAIL_SAIR_SEGREDO, conta.id);
    const resultados: Array<{ plano: Plano; ok: boolean; id?: string; status?: number }> = [];
    for (const plano of planos) {
      const r = await enviarPeloResend(env, para, montarEmailCampanha(plano, nome, linkSair), linkSair);
      resultados.push({ plano, ...r });
      await esperar(PAUSA_ENTRE_ENVIOS_MS);
    }
    return json({ modo, resultados });
  }

  if (modo !== 'simular' && modo !== 'enviar') return json({ erro: 'modo deve ser simular, enviar ou teste' }, 400);
  if (corpo.plano !== 'vitalicio' && corpo.plano !== 'premium' && corpo.plano !== 'gratis') {
    return json({ erro: 'plano deve ser vitalicio, premium ou gratis' }, 400);
  }
  const plano: Plano = corpo.plano;
  const agoraIso = new Date().toISOString();

  const { results } = await env.DB.prepare(
    `SELECT u.id, u.email, u.nome, u.apelido, u.criado_em, u.app_instalado_em, u.premium_vitalicio, u.emails_avisos_off,
            (SELECT COUNT(*) FROM assinaturas a
              WHERE a.usuario_id = u.id AND a.ativa = 1 AND a.teste = 0 AND a.substituida_por IS NULL
                AND a.expira_em > ?) AS assinatura_ativa
       FROM usuarios u
      WHERE NOT EXISTS (SELECT 1 FROM emails_campanhas e WHERE e.usuario_id = u.id AND e.campanha = ?)
      ORDER BY u.criado_em`,
  )
    .bind(agoraIso, campanha)
    .all<ContaRow>();

  const jaEnviados = await env.DB.prepare('SELECT COUNT(*) AS n FROM emails_campanhas WHERE campanha = ? AND plano = ?')
    .bind(campanha, plano)
    .first<{ n: number }>();

  const virada = viradaMs(env);
  const limiteIdade = Date.now() - DIAS_MINIMOS_DE_CONTA * 24 * 60 * 60 * 1000;
  const pulados = { saiu_da_lista: 0, conta_de_teste: 0, conta_nova: 0, email_invalido: 0, outro_plano: 0 };
  const destinatarios: ContaRow[] = [];
  for (const c of results ?? []) {
    if (!emailValido(c.email)) { pulados.email_invalido++; continue; }
    if (ehContaDeTeste(env, c.id)) { pulados.conta_de_teste++; continue; }
    if (planoDaConta(c, virada) !== plano) { pulados.outro_plano++; continue; }
    if (c.emails_avisos_off === 1) { pulados.saiu_da_lista++; continue; }
    const criada = dataParaMs(c.criado_em);
    if (criada === null || criada > limiteIdade) { pulados.conta_nova++; continue; }
    destinatarios.push(c);
  }

  if (modo === 'simular') {
    return json({ modo, campanha, plano, receberiam: destinatarios.length, jaEnviados: jaEnviados?.n ?? 0, pulados });
  }

  const limite = Math.max(1, Math.min(Number(corpo.limite) || 10, LIMITE_MAXIMO_POR_CHAMADA));
  const lote = destinatarios.slice(0, limite);
  let enviados = 0;
  const falhas: Array<{ usuarioId: string; status?: number }> = [];
  for (const c of lote) {
    const linkSair = await linkDeSaida(env.EMAIL_SAIR_SEGREDO, c.id);
    const nome = nomeParaEmail(c.apelido, c.nome);
    const r = await enviarPeloResend(env, c.email, montarEmailCampanha(plano, nome, linkSair), linkSair);
    if (r.ok) {
      enviados++;
      await env.DB.prepare(
        'INSERT OR IGNORE INTO emails_campanhas (usuario_id, campanha, plano, enviado_em, resend_id) VALUES (?, ?, ?, ?, ?)',
      )
        .bind(c.id, campanha, plano, new Date().toISOString(), r.id ?? null)
        .run();
    } else {
      falhas.push({ usuarioId: c.id, status: r.status });
      // 429 = limite do Resend (por segundo ou do dia); 401/403 = chave errada: para o lote aqui.
      if (r.status === 429 || r.status === 401 || r.status === 403) break;
    }
    await esperar(PAUSA_ENTRE_ENVIOS_MS);
  }

  return json({
    modo,
    campanha,
    plano,
    enviados,
    falhas,
    restantes: destinatarios.length - enviados,
  });
}

/** Ao excluir a conta: some também o registro dos e-mails enviados. */
export function apagarCampanhasDaConta(db: D1Database, usuarioId: string): D1PreparedStatement {
  return db.prepare('DELETE FROM emails_campanhas WHERE usuario_id = ?').bind(usuarioId);
}
