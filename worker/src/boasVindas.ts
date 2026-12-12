/**
 * E-mail de boas-vindas para quem cria uma conta (pedido do Evandro, 12/12/2026;
 * texto aprovado por ele). Enviado pelo Resend (plano grátis: 3.000 por mês, 100
 * por dia), a partir de um endereço do domínio edsavia.com.br.
 *
 * - Sem a chave RESEND_API_KEY (segredo do Worker, wrangler secret put), nada é
 *   enviado: dá para publicar o código antes de a conta do Resend existir.
 * - Sem rastreamento: o e-mail não tem imagens nem links que contam cliques, e o
 *   rastreamento de abertura e de cliques fica DESLIGADO no painel do Resend.
 * - Nunca lança: uma falha aqui não pode atrapalhar o cadastro.
 */

export interface EnvBoasVindas {
  RESEND_API_KEY?: string;
  // Remetente, ex.: "Evandro, do Avia <ola@edsavia.com.br>". O domínio precisa
  // estar confirmado no Resend.
  EMAIL_REMETENTE?: string;
}

const REMETENTE_PADRAO = 'Evandro, do Avia <ola@edsavia.com.br>';

function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function primeiroNome(nome: string | null | undefined): string {
  return (nome ?? '').trim().split(/\s+/)[0]?.slice(0, 40) ?? '';
}

/** Monta o assunto, o texto puro e o HTML. Exportado para os testes. */
export function montarEmailBoasVindas(nome: string, premium: boolean): { assunto: string; texto: string; html: string } {
  const primeiro = primeiroNome(nome);
  const saudacao = primeiro ? `Olá, ${primeiro}!` : 'Olá!';
  const dica3Texto = premium
    ? '⭐ Você é Avia Premium. Aproveite tudo!'
    : '⭐ Conheça o Avia Premium: voz à vontade, compartilhar compromissos, o "Avia que alivia!", a Google Agenda e a versão web. Por R$ 1,99 por mês ou R$ 19,90 por ano.';

  const texto = [
    `${saudacao} Seja bem-vindo à Comunidade Avia.`,
    '',
    'Obrigado por confiar no Avia para organizar o seu dia. Agora é só falar ou digitar, que ele entende o resto. Por exemplo:',
    '- "Reunião amanhã às 15h"',
    '- "Pagar a conta de luz dia 10"',
    '- "Aniversário da Ana 20 de março"',
    '',
    'Três dicas para começar bem:',
    '1. 🎙️ Segure o microfone e fale o lembrete, como num áudio de WhatsApp.',
    '2. 🔁 Tarefas que se repetem: diga "todo dia", "toda semana" ou "todo ano", e o Avia cuida das próximas.',
    `3. ${dica3Texto}`,
    '',
    'Tem alguma dúvida ou sugestão? É só responder este e-mail. Eu leio todos.',
    '',
    'Um abraço,',
    'Evandro',
    'Criador do Avia',
    'edsavia.com.br',
  ].join('\n');

  const dica3Html = premium
    ? '⭐ <strong>Você é Avia Premium.</strong> Aproveite tudo!'
    : '⭐ <strong>Conheça o Avia Premium:</strong> voz à vontade, compartilhar compromissos, o "Avia que alivia!", a Google Agenda e a versão web. Por R$ 1,99 por mês ou R$ 19,90 por ano.';

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<body style="margin:0;padding:0;background:#f4f6fa;">
<div style="max-width:560px;margin:0 auto;padding:24px 20px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#1c1e21;">
<p style="margin:0 0 16px;">${escaparHtml(saudacao)} Seja bem-vindo à <strong>Comunidade Avia</strong>.</p>
<p style="margin:0 0 8px;">Obrigado por confiar no Avia para organizar o seu dia. Agora é só falar ou digitar, que ele entende o resto. Por exemplo:</p>
<ul style="margin:0 0 16px;padding-left:22px;">
<li>"Reunião amanhã às 15h"</li>
<li>"Pagar a conta de luz dia 10"</li>
<li>"Aniversário da Ana 20 de março"</li>
</ul>
<p style="margin:0 0 8px;">Três dicas para começar bem:</p>
<ol style="margin:0 0 16px;padding-left:22px;">
<li style="margin-bottom:6px;">🎙️ <strong>Segure o microfone</strong> e fale o lembrete, como num áudio de WhatsApp.</li>
<li style="margin-bottom:6px;">🔁 <strong>Tarefas que se repetem:</strong> diga "todo dia", "toda semana" ou "todo ano", e o Avia cuida das próximas.</li>
<li>${dica3Html}</li>
</ol>
<p style="margin:0 0 16px;">Tem alguma dúvida ou sugestão? É só responder este e-mail. Eu leio todos.</p>
<p style="margin:0;">Um abraço,<br><strong>Evandro</strong><br>Criador do Avia<br><a href="https://edsavia.com.br" style="color:#1877F2;">edsavia.com.br</a></p>
</div>
</body>
</html>`;

  return { assunto: 'Bem-vindo à Comunidade Avia! 💙', texto, html };
}

export async function enviarBoasVindas(env: EnvBoasVindas, email: string, nome: string, premium: boolean): Promise<void> {
  const chave = env.RESEND_API_KEY;
  if (!chave || !email) return;
  try {
    const { assunto, texto, html } = montarEmailBoasVindas(nome, premium);
    const resposta = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.EMAIL_REMETENTE || REMETENTE_PADRAO,
        to: [email],
        subject: assunto,
        text: texto,
        html,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!resposta.ok) {
      // Só o código do erro no log, nunca o e-mail da pessoa.
      console.log(`boas-vindas: Resend respondeu ${resposta.status}`);
    }
  } catch {
    // best-effort
  }
}
