/**
 * Freemium (etapa 2, 06/12/2026): quem é Premium, assinaturas do Google Play
 * e os bloqueios dos recursos Premium.
 *
 * Regra única (decisões do Evandro em ESTADO_DO_PROJETO.md, seção 9B):
 *   1. Antes da virada (FREEMIUM_DESDE vazio ou no futuro): TODO MUNDO é
 *      Premium. Os bloqueios ficam desligados e nada muda para ninguém.
 *   2. Vitalício: conta criada antes da virada, app instalado antes da
 *      virada (data informada pelo app 1.5.0+) ou concessão manual
 *      (usuarios.premium_vitalicio = 1).
 *   3. Assinatura ativa no Google Play, conferida com a API do Google
 *      (opção A: sem Pub/Sub; o servidor pergunta de novo ao Google quando a
 *      assinatura vence e, no máximo uma vez por dia, quando o app abre).
 *
 * Quando a assinatura acaba, nada é apagado: só os recursos Premium ficam
 * bloqueados.
 */

export interface EnvPremium {
  DB: D1Database;
  // Data e hora da virada para o Freemium, em ISO (ex.: 2027-01-15T03:00:00Z).
  // Vazio = ainda não houve virada (todo mundo é Premium).
  FREEMIUM_DESDE?: string;
  // JSON da chave da conta de serviço "avia-assinaturas" (wrangler secret put).
  GOOGLE_PLAY_CONTA_SERVICO?: string;
  // Contas de teste, separadas por vírgula (ids). Para elas o servidor age
  // como se a virada já tivesse acontecido e elas NÃO fossem vitalícias,
  // para o Evandro testar cadeados e compra antes da virada. Vazio = nenhuma.
  FREEMIUM_TESTE_CONTAS?: string;
}

type Json = (data: unknown, status?: number) => Response;

export const PACOTE_ANDROID = 'com.avia.app';
const UM_DIA_MS = 24 * 60 * 60 * 1000;
const UMA_HORA_MS = 60 * 60 * 1000;
// Até quantos dias depois da virada o app ainda pode informar a data de
// instalação (para quem comprou o app pago e só criou a conta depois).
const PRAZO_INSTALACAO_DIAS = 90;

export type MotivoPremium = 'antes_da_virada' | 'vitalicio' | 'assinatura' | null;

export interface StatusPremium {
  premium: boolean;
  motivo: MotivoPremium;
  vitalicio: boolean;
  freemiumAtivo: boolean;
  assinatura: {
    plano: string | null;
    produtoId: string | null;
    expiraEm: string | null;
    ativa: boolean;
    estado: string;
  } | null;
}

interface AssinaturaRow {
  purchase_token: string;
  usuario_id: string;
  produto_id: string | null;
  plano_base: string | null;
  estado: string;
  expira_em: string | null;
  ativa: number;
  reconhecida: number;
  teste: number;
  substituida_por: string | null;
  criado_em: string;
  conferida_em: string;
}

interface ContaPremiumRow {
  criado_em: string;
  app_instalado_em: string | null;
  premium_vitalicio: number | null;
}

/** Converte as datas do banco (ISO ou "AAAA-MM-DD HH:MM:SS" em UTC) em ms. */
export function dataParaMs(valor: string | null | undefined): number | null {
  if (!valor) return null;
  let texto = valor.trim();
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(texto)) texto = texto.replace(' ', 'T') + 'Z';
  const ms = Date.parse(texto);
  return Number.isFinite(ms) ? ms : null;
}

/** Momento da virada em ms, ou null se ainda não foi definida. */
export function viradaMs(env: EnvPremium): number | null {
  return dataParaMs(env.FREEMIUM_DESDE ?? null);
}

/** true depois da virada: só então os bloqueios valem. */
export function freemiumAtivo(env: EnvPremium, agora = Date.now()): boolean {
  const virada = viradaMs(env);
  return virada !== null && agora >= virada;
}

/** A conta está na lista de contas de teste do Freemium? */
export function ehContaDeTeste(env: EnvPremium, usuarioId: string): boolean {
  const lista = (env.FREEMIUM_TESTE_CONTAS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return lista.includes(usuarioId);
}

/** Os bloqueios valem para esta conta? (depois da virada, ou conta de teste) */
export function freemiumAtivoParaConta(env: EnvPremium, usuarioId: string, agora = Date.now()): boolean {
  return freemiumAtivo(env, agora) || ehContaDeTeste(env, usuarioId);
}

function ehVitalicio(conta: ContaPremiumRow, virada: number | null): boolean {
  if (conta.premium_vitalicio === 1) return true;
  if (virada === null) return false;
  const criada = dataParaMs(conta.criado_em);
  if (criada !== null && criada < virada) return true;
  const instalado = dataParaMs(conta.app_instalado_em);
  return instalado !== null && instalado < virada;
}

function assinaturaParaStatus(row: AssinaturaRow | null): StatusPremium['assinatura'] {
  if (!row) return null;
  return {
    plano: row.plano_base,
    produtoId: row.produto_id,
    expiraEm: row.expira_em,
    ativa: row.ativa === 1,
    estado: row.estado,
  };
}

/** Assinatura mais recente da conta (a ativa primeiro). */
async function assinaturaDaConta(db: D1Database, usuarioId: string): Promise<AssinaturaRow | null> {
  return db
    .prepare(
      `SELECT * FROM assinaturas WHERE usuario_id = ? AND substituida_por IS NULL
       ORDER BY ativa DESC, expira_em DESC LIMIT 1`,
    )
    .bind(usuarioId)
    .first<AssinaturaRow>();
}

/**
 * Situação Premium da conta, só com o que está no banco (sem chamar o
 * Google). Antes da virada não lê nada do banco: todo mundo é Premium.
 */
export async function statusPremium(env: EnvPremium, usuarioId: string, agora = Date.now()): Promise<StatusPremium> {
  const teste = ehContaDeTeste(env, usuarioId);
  const virada = viradaMs(env);
  const ativo = teste || (virada !== null && agora >= virada);
  if (!ativo) {
    return { premium: true, motivo: 'antes_da_virada', vitalicio: false, freemiumAtivo: false, assinatura: null };
  }
  const conta = await env.DB.prepare('SELECT criado_em, app_instalado_em, premium_vitalicio FROM usuarios WHERE id = ?')
    .bind(usuarioId)
    .first<ContaPremiumRow>();
  if (!conta) {
    return { premium: false, motivo: null, vitalicio: false, freemiumAtivo: true, assinatura: null };
  }
  const assinatura = await assinaturaDaConta(env.DB, usuarioId);
  if (!teste && ehVitalicio(conta, virada)) {
    return { premium: true, motivo: 'vitalicio', vitalicio: true, freemiumAtivo: true, assinatura: assinaturaParaStatus(assinatura) };
  }
  const expira = dataParaMs(assinatura?.expira_em);
  const valendo = !!assinatura && assinatura.ativa === 1 && expira !== null && expira > agora;
  return {
    premium: valendo,
    motivo: valendo ? 'assinatura' : null,
    vitalicio: false,
    freemiumAtivo: true,
    assinatura: assinaturaParaStatus(assinatura),
  };
}

/** Atalho para os bloqueios: Premium ou não. Antes da virada, sempre true e sem ler o banco. */
export async function ehPremium(env: EnvPremium, usuarioId: string): Promise<boolean> {
  if (!freemiumAtivoParaConta(env, usuarioId)) return true;
  return (await statusPremium(env, usuarioId)).premium;
}

export function respostaPremiumNecessario(json: Json, mensagem = 'Este recurso é do Avia Premium.'): Response {
  return json({ erro: mensagem, codigo: 'premium_necessario' }, 402);
}

// ---------------------------------------------------------------------------
// Bloqueios por rota (só valem depois da virada)
// ---------------------------------------------------------------------------

/**
 * Diz se esta requisição usa um recurso Premium. É chamada no roteador
 * (index.ts) depois do login, antes de a rota rodar. Consultas (GET),
 * recusar e cancelar continuam livres: quem deixa de ser Premium ainda vê o
 * que já tem, e nada é apagado.
 */
export async function exigePremium(request: Request, partes: string[]): Promise<string | null> {
  const metodo = request.method;
  const [raiz, id, sub] = partes;

  // Uso pelo site (app.edsavia.com.br): só para Premium. Navegador sempre
  // manda o cabeçalho Origin; o app Android não manda. Ficam livres: ver o
  // perfil (para o site mostrar "assine") e a segurança da conta, para quem
  // perdeu o celular: excluir a conta, trocar a senha e sair dos outros aparelhos.
  if (request.headers.get('Origin')) {
    const livreNoSite =
      raiz === 'usuario' &&
      ((!id && (metodo === 'GET' || metodo === 'DELETE')) ||
        (metodo === 'POST' && (id === 'senha' || id === 'encerrar-outras-sessoes')));
    if (!livreNoSite) return 'A versão web é do Avia Premium.';
  }

  // Escolher como o app chama a pessoa.
  if (raiz === 'usuario' && id === 'apelido' && metodo === 'PUT') return 'Escolher o nome é do Avia Premium.';

  // Compartilhar um compromisso (quem envia) e aceitar um (quem recebe).
  if (raiz === 'compartilhamentos') {
    if (metodo === 'POST' && !id) return 'Compartilhar é do Avia Premium.';
    if (metodo === 'POST' && sub === 'responder' && (await querAceitar(request))) {
      return 'Assine o Premium para receber.';
    }
  }

  // "Avia que alivia!": consultar continua livre; criar, mudar, apagar e compartilhar, não.
  if (raiz === 'pensamentos' && metodo !== 'GET') return 'O "Avia que alivia!" é do Avia Premium.';
  if (raiz === 'pensamentos-compartilhados') {
    if (metodo === 'POST' && !id) return 'O "Avia que alivia!" é do Avia Premium.';
    if (metodo === 'POST' && sub === 'responder' && (await querAceitar(request))) {
      return 'Assine o Premium para receber.';
    }
  }

  // Transferir tarefas (enviar e aceitar). Recusar e cancelar continuam livres.
  if (raiz === 'transferencias' && metodo === 'POST') {
    if (!id) return 'Transferir tarefas é do Avia Premium.';
    if (sub === 'aceitar') return 'Assine o Premium para receber.';
  }

  return null;
}

/** Lê o "aceitar" do corpo sem consumir a requisição original. */
async function querAceitar(request: Request): Promise<boolean> {
  try {
    const corpo = (await request.clone().json()) as { aceitar?: unknown };
    return corpo?.aceitar === true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Data de instalação (app 1.5.0+)
// ---------------------------------------------------------------------------

/**
 * PUT /usuario/instalacao { instaladoEm } — o app informa quando foi
 * instalado no aparelho. Grava só a primeira vez (não dá para trocar
 * depois), só uma data no passado e só até PRAZO_INSTALACAO_DIAS depois da
 * virada. Vem só do app Android (o roteador recusa do navegador).
 */
export async function tratarInstalacao(request: Request, env: EnvPremium, usuarioId: string, json: Json): Promise<Response> {
  const { instaladoEm } = (await request.json().catch(() => ({}))) as { instaladoEm?: unknown };
  const ms = typeof instaladoEm === 'string' && instaladoEm.length <= 40 ? dataParaMs(instaladoEm) : null;
  const agora = Date.now();
  if (ms === null || ms > agora + UMA_HORA_MS || ms < Date.UTC(2026, 0, 1)) {
    return json({ erro: 'Data de instalação inválida' }, 400);
  }
  const virada = viradaMs(env);
  if (virada !== null && agora > virada + PRAZO_INSTALACAO_DIAS * UM_DIA_MS) {
    return json({ ok: true, gravado: false });
  }
  const resultado = await env.DB.prepare('UPDATE usuarios SET app_instalado_em = ? WHERE id = ? AND app_instalado_em IS NULL')
    .bind(new Date(ms).toISOString(), usuarioId)
    .run();
  return json({ ok: true, gravado: (resultado.meta?.changes ?? 0) > 0 });
}

// ---------------------------------------------------------------------------
// Google Play: login da conta de serviço e consulta das assinaturas
// ---------------------------------------------------------------------------

interface ContaServico {
  client_email: string;
  private_key: string;
}

let tokenGoogleEmCache: { token: string; expiraMs: number } | null = null;

function base64Url(bytes: ArrayBuffer | Uint8Array | string): string {
  const dados = typeof bytes === 'string' ? new TextEncoder().encode(bytes) : new Uint8Array(bytes);
  let binario = '';
  for (const b of dados) binario += String.fromCharCode(b);
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function pemParaBytes(pem: string): Uint8Array {
  const corpo = pem.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const binario = atob(corpo);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return bytes;
}

export class ErroGoogle extends Error {
  constructor(
    public readonly status: number,
    mensagem: string,
  ) {
    super(mensagem);
    this.name = 'ErroGoogle';
  }
}

async function tokenDoGoogle(env: EnvPremium): Promise<string> {
  const agora = Date.now();
  if (tokenGoogleEmCache && tokenGoogleEmCache.expiraMs - 60_000 > agora) return tokenGoogleEmCache.token;
  if (!env.GOOGLE_PLAY_CONTA_SERVICO) throw new ErroGoogle(503, 'Conta de serviço do Google não configurada');

  const conta = JSON.parse(env.GOOGLE_PLAY_CONTA_SERVICO) as ContaServico;
  const iat = Math.floor(agora / 1000);
  const cabecalho = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const dados = base64Url(
    JSON.stringify({
      iss: conta.client_email,
      scope: 'https://www.googleapis.com/auth/androidpublisher',
      aud: 'https://oauth2.googleapis.com/token',
      iat,
      exp: iat + 3600,
    }),
  );
  const chave = await crypto.subtle.importKey(
    'pkcs8',
    pemParaBytes(conta.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const assinatura = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', chave, new TextEncoder().encode(`${cabecalho}.${dados}`));
  const jwt = `${cabecalho}.${dados}.${base64Url(assinatura)}`;

  const resposta = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
  });
  if (!resposta.ok) throw new ErroGoogle(503, `Login no Google falhou (${resposta.status})`);
  const corpo = (await resposta.json()) as { access_token: string; expires_in: number };
  tokenGoogleEmCache = { token: corpo.access_token, expiraMs: agora + corpo.expires_in * 1000 };
  return corpo.access_token;
}

interface AssinaturaGoogle {
  subscriptionState?: string;
  acknowledgementState?: string;
  linkedPurchaseToken?: string;
  testPurchase?: object;
  lineItems?: { productId?: string; expiryTime?: string; offerDetails?: { basePlanId?: string } }[];
}

const URL_PUBLISHER = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACOTE_ANDROID}`;

async function consultarNoGoogle(env: EnvPremium, token: string): Promise<AssinaturaGoogle> {
  const acesso = await tokenDoGoogle(env);
  const resposta = await fetch(`${URL_PUBLISHER}/purchases/subscriptionsv2/tokens/${encodeURIComponent(token)}`, {
    headers: { Authorization: `Bearer ${acesso}` },
  });
  if (resposta.status === 400 || resposta.status === 404 || resposta.status === 410) {
    throw new ErroGoogle(400, 'Compra não encontrada no Google Play');
  }
  if (!resposta.ok) throw new ErroGoogle(503, `Google Play respondeu ${resposta.status}`);
  return (await resposta.json()) as AssinaturaGoogle;
}

/** Confirma a compra no Google. Sem isso, o Google devolve o dinheiro em 3 dias. */
async function reconhecerNoGoogle(env: EnvPremium, produtoId: string, token: string): Promise<boolean> {
  const acesso = await tokenDoGoogle(env);
  const resposta = await fetch(
    `${URL_PUBLISHER}/purchases/subscriptions/${encodeURIComponent(produtoId)}/tokens/${encodeURIComponent(token)}:acknowledge`,
    { method: 'POST', headers: { Authorization: `Bearer ${acesso}`, 'Content-Type': 'application/json' }, body: '{}' },
  );
  return resposta.ok;
}

const ESTADOS_COM_ACESSO = new Set([
  'SUBSCRIPTION_STATE_ACTIVE',
  'SUBSCRIPTION_STATE_IN_GRACE_PERIOD', // pagamento com problema, o Google ainda tenta cobrar
  'SUBSCRIPTION_STATE_CANCELED', // cancelou, mas o período pago continua valendo até expirar
]);

/** Consulta o token no Google e grava/atualiza a linha em `assinaturas`. */
async function conferirEGravar(env: EnvPremium, usuarioId: string, token: string): Promise<AssinaturaRow> {
  const dados = await consultarNoGoogle(env, token);
  const agora = Date.now();
  const agoraIso = new Date(agora).toISOString();
  const estado = dados.subscriptionState ?? 'SUBSCRIPTION_STATE_UNSPECIFIED';

  // Um só item por assinatura no Avia; se vierem vários, vale o que expira por último.
  const itens = dados.lineItems ?? [];
  const item = itens.reduce<(typeof itens)[number] | undefined>(
    (melhor, atual) => ((dataParaMs(atual.expiryTime) ?? 0) > (dataParaMs(melhor?.expiryTime) ?? 0) ? atual : melhor),
    undefined,
  );
  const expiraMs = dataParaMs(item?.expiryTime);
  let expiraIso = expiraMs !== null ? new Date(expiraMs).toISOString() : null;
  // No período de carência o acesso continua; reconfere no dia seguinte.
  if (estado === 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD' && (expiraMs ?? 0) < agora + UM_DIA_MS) {
    expiraIso = new Date(agora + UM_DIA_MS).toISOString();
  }
  const ativa = ESTADOS_COM_ACESSO.has(estado) && dataParaMs(expiraIso) !== null && (dataParaMs(expiraIso) as number) > agora;

  let reconhecida = dados.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED';
  if (!reconhecida && item?.productId && ESTADOS_COM_ACESSO.has(estado)) {
    reconhecida = await reconhecerNoGoogle(env, item.productId, token).catch(() => false);
  }

  const comandos = [
    env.DB.prepare(
      `INSERT INTO assinaturas (purchase_token, usuario_id, produto_id, plano_base, estado, expira_em, ativa, reconhecida, teste, criado_em, conferida_em)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?10)
       ON CONFLICT(purchase_token) DO UPDATE SET
         produto_id = excluded.produto_id, plano_base = excluded.plano_base, estado = excluded.estado,
         expira_em = excluded.expira_em, ativa = excluded.ativa, reconhecida = excluded.reconhecida,
         teste = excluded.teste, conferida_em = excluded.conferida_em
       WHERE assinaturas.usuario_id = ?2`,
    ).bind(
      token,
      usuarioId,
      item?.productId ?? null,
      item?.offerDetails?.basePlanId ?? null,
      estado,
      expiraIso,
      ativa ? 1 : 0,
      reconhecida ? 1 : 0,
      dados.testPurchase ? 1 : 0,
      agoraIso,
    ),
  ];
  // Troca de plano ou nova assinatura: a compra antiga deixa de valer sozinha.
  if (dados.linkedPurchaseToken && dados.linkedPurchaseToken !== token) {
    comandos.push(
      env.DB.prepare('UPDATE assinaturas SET substituida_por = ?, ativa = 0 WHERE purchase_token = ? AND usuario_id = ?').bind(
        token,
        dados.linkedPurchaseToken,
        usuarioId,
      ),
    );
  }
  await env.DB.batch(comandos);

  return {
    purchase_token: token,
    usuario_id: usuarioId,
    produto_id: item?.productId ?? null,
    plano_base: item?.offerDetails?.basePlanId ?? null,
    estado,
    expira_em: expiraIso,
    ativa: ativa ? 1 : 0,
    reconhecida: reconhecida ? 1 : 0,
    teste: dados.testPurchase ? 1 : 0,
    substituida_por: null,
    criado_em: agoraIso,
    conferida_em: agoraIso,
  };
}

/**
 * POST /assinatura { purchaseToken } — o app manda o código da compra feita
 * no Google Play. O servidor confere com o Google, confirma a compra e
 * devolve a situação Premium atualizada. Uma compra só vale para uma conta.
 */
export async function tratarAssinatura(request: Request, env: EnvPremium, usuarioId: string, json: Json): Promise<Response> {
  if (request.method !== 'POST') return json({ erro: 'Método não suportado' }, 405);
  const { purchaseToken } = (await request.json().catch(() => ({}))) as { purchaseToken?: unknown };
  if (typeof purchaseToken !== 'string' || purchaseToken.length < 10 || purchaseToken.length > 1000) {
    return json({ erro: 'Código da compra inválido' }, 400);
  }

  const dono = await env.DB.prepare('SELECT usuario_id FROM assinaturas WHERE purchase_token = ?')
    .bind(purchaseToken)
    .first<{ usuario_id: string }>();
  if (dono && dono.usuario_id !== usuarioId) {
    return json({ erro: 'Esta assinatura já está ligada a outra conta do Avia.', codigo: 'assinatura_de_outra_conta' }, 409);
  }

  try {
    await conferirEGravar(env, usuarioId, purchaseToken);
  } catch (erro) {
    if (erro instanceof ErroGoogle) {
      console.error('Assinatura: erro no Google', erro.status);
      return json(
        { erro: erro.status === 400 ? 'Compra não encontrada no Google Play' : 'Não foi possível conferir a compra agora. Tente de novo.' },
        erro.status,
      );
    }
    throw erro;
  }
  return json({ premium: await statusPremium(env, usuarioId) });
}

/**
 * Reconferência da opção A: chamada quando o app abre (GET /usuario). Só
 * fala com o Google se a assinatura venceu (no máximo 1 vez por hora) ou se
 * a última conferência tem mais de 1 dia (pega reembolso e cancelamento).
 * Qualquer falha do Google mantém o que já está gravado.
 */
export async function reconferirSeNecessario(env: EnvPremium, usuarioId: string): Promise<void> {
  if (!env.GOOGLE_PLAY_CONTA_SERVICO) return;
  const assinatura = await assinaturaDaConta(env.DB, usuarioId);
  if (!assinatura) return;
  const agora = Date.now();
  const conferida = dataParaMs(assinatura.conferida_em) ?? 0;
  const expira = dataParaMs(assinatura.expira_em) ?? 0;
  const venceu = expira <= agora;
  // Assinatura vencida há mais de 30 dias e já conferida depois disso: não volta sozinha.
  if (venceu && conferida > expira + 30 * UM_DIA_MS) return;
  // Vencida e ainda não conferida depois do vencimento: confere na hora (a
  // renovação acontece no vencimento). Depois disso, no máximo 1 vez por hora.
  const precisa = venceu
    ? conferida <= expira || agora - conferida > UMA_HORA_MS
    : agora - conferida > UM_DIA_MS;
  if (!precisa) return;
  try {
    await conferirEGravar(env, usuarioId, assinatura.purchase_token);
  } catch (erro) {
    console.error('Reconferência da assinatura falhou', erro instanceof ErroGoogle ? erro.status : 'interno');
  }
}

/** Ao excluir a conta, as assinaturas dela saem do banco (LGPD). */
export function apagarAssinaturasDaConta(db: D1Database, usuarioId: string): D1PreparedStatement {
  return db.prepare('DELETE FROM assinaturas WHERE usuario_id = ?').bind(usuarioId);
}
