import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { API_URL } from '../sync/config';
import { navegarPara } from '../navigation/navigationRef';
import { aoExpirarSessao, reiniciarAvisoDeSessao } from './sessaoExpirada';
import {
  alternarSessaoParaUsuario,
  prepararSessaoParaUsuario,
  redecifrarCacheLocalAposDesbloqueio,
} from '../sync/sync';
import * as db from '../db/database';
import { buscarEnvelopeCifra, salvarEnvelopeCifra, type EnvelopeCifra } from '../crypto/apiCifra';
import { definirChaveAtual } from '../crypto/chaveAtual';
import { lerChaveLocal, limparChaveLocal, salvarChaveLocal } from '../crypto/chaveCriptografia';
import { embrulharDek, gerarDek, ITERACOES_PBKDF2, desembrulharDek } from '../crypto/dek';
import { gerarCodigoRecuperacao, normalizarCodigoRecuperacao } from '../crypto/codigoRecuperacao';
import { googleDisponivel, loginComGoogleNativo } from './googleSignIn';
import { definirTokenAtual, obterTokenAtual } from './sessionToken';
import { lerSessao, limparSessao, salvarSessao } from './tokenStorage';
import { registrarTokenPush } from '../notifications/pushToken';

export interface Usuario {
  id: string;
  email: string;
  nome: string;
  fotoUrl?: string | null;
  /** Como a pessoa quer ser chamada na saudação (null = primeiro nome). Só ela vê. */
  apelido?: string | null;
}

interface SessaoSalva {
  token: string;
  usuario: Usuario;
}

// Todas as contas já logadas neste aparelho, guardadas juntas sob a mesma
// chave de armazenamento (avia_sessao) — `ativoId` diz qual delas está em
// uso agora. Quem já usava o app antes desta versão tinha o formato antigo
// (uma SessaoSalva direta, sem lista); normalizarContasSalvas migra isso em
// memória na primeira leitura, sem exigir logar de novo.
interface ContasSalvas {
  contas: SessaoSalva[];
  ativoId: string | null;
}

interface AuthContextValue {
  usuario: Usuario | null;
  token: string | null;
  contas: Usuario[];
  carregando: boolean;
  erro: string | null;
  googleDisponivel: boolean;
  registrar: (email: string, senha: string, nome: string) => Promise<void>;
  login: (email: string, senha: string) => Promise<void>;
  loginComGoogle: () => Promise<void>;
  /** `senhaAtual` é obrigatória pra TROCAR a senha; vazia só na primeira senha de quem entra com Google. */
  definirSenha: (senha: string, senhaAtual?: string) => Promise<void>;
  /** Desconecta todos os outros aparelhos e o site (celular perdido). Este continua conectado. */
  encerrarOutrasSessoes: () => Promise<void>;
  logout: () => Promise<void>;
  alternarConta: (usuarioId: string) => Promise<void>;
  removerConta: (usuarioId: string) => Promise<void>;
  excluirConta: () => Promise<void>;
  /** Salva como a pessoa quer ser chamada na saudação (vazio = volta ao primeiro nome). */
  definirApelido: (apelido: string) => Promise<void>;
  // Criptografia ponta a ponta (opcional) — ver src/crypto/.
  // `null` = ainda não verificou (logo após abrir o app/logar).
  criptografiaConfigurada: boolean | null;
  criptografiaBloqueada: boolean;
  configurarCriptografia: (fraseSenha: string) => Promise<string>;
  desbloquearCriptografia: (segredo: string) => Promise<boolean>;
  trocarFraseSecreta: (novaFraseSenha: string) => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Embrulha `dek` com a frase-senha e com um código de recuperação novo e grava o envelope no servidor (sobrescreve o anterior). Retorna o código. */
async function salvarEnvelopeParaDek(dek: Uint8Array, fraseSenha: string): Promise<string> {
  const codigoRecuperacao = gerarCodigoRecuperacao();
  const embrulhadaSenha = embrulharDek(dek, fraseSenha);
  const embrulhadaRecuperacao = embrulharDek(dek, normalizarCodigoRecuperacao(codigoRecuperacao));
  const envelope: EnvelopeCifra = {
    versao: 1,
    kdfIteracoes: ITERACOES_PBKDF2,
    saltSenha: embrulhadaSenha.saltB64,
    dekCifradaPorSenha: embrulhadaSenha.dekCifradaB64,
    saltRecuperacao: embrulhadaRecuperacao.saltB64,
    dekCifradaPorRecuperacao: embrulhadaRecuperacao.dekCifradaB64,
  };
  await salvarEnvelopeCifra(envelope);
  return codigoRecuperacao;
}

async function chamarAuth(caminho: string, corpo: unknown): Promise<SessaoSalva> {
  const resposta = await fetch(`${API_URL}/auth/${caminho}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
  const dados = await resposta.json();
  if (!resposta.ok) {
    throw new Error(dados?.erro ?? 'Não foi possível completar a operação.');
  }
  return dados as SessaoSalva;
}

function normalizarContasSalvas(bruto: unknown): ContasSalvas {
  if (bruto && typeof bruto === 'object' && Array.isArray((bruto as { contas?: unknown }).contas)) {
    const tipado = bruto as ContasSalvas;
    return { contas: tipado.contas, ativoId: tipado.ativoId ?? null };
  }
  // Formato antigo (versões anteriores à alternância de contas): uma sessão
  // única salva direto, sem envelope de lista.
  const antiga = bruto as SessaoSalva | null;
  if (antiga && antiga.token && antiga.usuario) {
    return { contas: [antiga], ativoId: antiga.usuario.id };
  }
  return { contas: [], ativoId: null };
}

async function lerContasSalvas(): Promise<ContasSalvas> {
  const dados = await lerSessao();
  if (!dados) return { contas: [], ativoId: null };
  try {
    return normalizarContasSalvas(JSON.parse(dados));
  } catch {
    return { contas: [], ativoId: null };
  }
}

async function salvarContasSalvas(estado: ContasSalvas): Promise<void> {
  await salvarSessao(JSON.stringify(estado));
}

const TITULO_SESSAO_EXPIRADA = 'Entre de novo';
const MENSAGEM_SESSAO_EXPIRADA =
  'Sua sessão neste aparelho expirou (por exemplo, porque a senha foi trocada em outro aparelho). ' +
  'As tarefas deste aparelho continuam guardadas e voltam a sincronizar quando você entrar de novo com a mesma conta.';

/** Pergunta se a pessoa quer entrar de novo agora; "Entrar" abre a tela de login por cima do app. */
function avisarSessaoExpirada(): void {
  const abrirLogin = () => navegarPara('AdicionarConta');
  if (Platform.OS === 'web') {
    if (window.confirm(`${TITULO_SESSAO_EXPIRADA}\n\n${MENSAGEM_SESSAO_EXPIRADA}`)) abrirLogin();
    return;
  }
  Alert.alert(TITULO_SESSAO_EXPIRADA, MENSAGEM_SESSAO_EXPIRADA, [
    { text: 'Agora não', style: 'cancel' },
    { text: 'Entrar', onPress: abrirLogin },
  ]);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [contas, setContas] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [criptografiaBloqueada, setCriptografiaBloqueada] = useState(false);
  const [criptografiaConfigurada, setCriptografiaConfigurada] = useState<boolean | null>(null);

  // Servidor recusou a sessão (401) — ver sessaoExpirada.ts. Só avisa com
  // alguém logado; o ref evita registrar o ouvinte de novo a cada render.
  const usuarioRef = useRef<Usuario | null>(null);
  usuarioRef.current = usuario;
  // Preenchido logo abaixo (removerConta é declarada depois deste efeito).
  const removerContaRef = useRef<((usuarioId: string) => Promise<void>) | null>(null);
  useEffect(() => {
    aoExpirarSessao((codigo) => {
      const conta = usuarioRef.current;
      if (!conta) return;
      if (codigo === 'conta_excluida' || codigo === 'sessao_encerrada') {
        apagarContaDesconectadaRemotamente(conta).catch(() => avisarSessaoExpirada());
        return;
      }
      avisarSessaoExpirada();
    });
    return () => aoExpirarSessao(null);
  }, []);

  /**
   * Celular perdido: o dono excluiu a conta ou saiu dos outros aparelhos (de
   * outro celular ou pelo site). Este aparelho apaga a cópia local da conta.
   * Antes de apagar, confere de novo com o token ATUAL: uma resposta atrasada
   * de outra conta (depois de trocar de conta) nunca apaga a conta errada.
   */
  async function apagarContaDesconectadaRemotamente(conta: Usuario): Promise<void> {
    const resposta = await fetch(`${API_URL}/usuario`, {
      headers: { Authorization: `Bearer ${obterTokenAtual()}` },
    });
    if (resposta.status !== 401) return;
    const dados = (await resposta.json().catch(() => null)) as { codigo?: string } | null;
    const codigo = dados?.codigo;
    if (codigo !== 'conta_excluida' && codigo !== 'sessao_encerrada') {
      avisarSessaoExpirada();
      return;
    }
    if (usuarioRef.current?.id !== conta.id || !removerContaRef.current) return;
    await removerContaRef.current(conta.id);
    const mensagem =
      codigo === 'conta_excluida'
        ? `A conta ${conta.email} foi excluída. Por segurança, os dados dela foram apagados deste aparelho.`
        : `A conta ${conta.email} foi desconectada deste aparelho por você, em outro aparelho ou no site. Por segurança, os dados dela foram apagados daqui. Para usar de novo, é só entrar: tudo volta do servidor.`;
    if (Platform.OS === 'web') window.alert(mensagem);
    else Alert.alert('Conta desconectada', mensagem);
  }

  // Depois de restaurar sessão OU logar: se a conta tem criptografia
  // configurada no servidor mas este aparelho não tem a DEK em cache, marca
  // como bloqueada (a UI degrada — ver campoOuBloqueado/tituloOuNotasBloqueados
  // — em vez de travar o app inteiro).
  const verificarCriptografia = useCallback(async (usuarioId: string) => {
    try {
      const envelope = await buscarEnvelopeCifra();
      if (!envelope) {
        definirChaveAtual(null);
        setCriptografiaBloqueada(false);
        setCriptografiaConfigurada(false);
        return;
      }
      setCriptografiaConfigurada(true);
      const chaveEmCache = await lerChaveLocal(usuarioId);
      if (chaveEmCache) {
        definirChaveAtual(chaveEmCache);
        setCriptografiaBloqueada(false);
      } else {
        definirChaveAtual(null);
        setCriptografiaBloqueada(true);
      }
    } catch {
      // Sem rede/erro no servidor: não trava nada, só não sabemos ainda —
      // próxima sincronização/reabertura tenta de novo.
    }
  }, []);

  /** Atualiza dados de uma conta salva neste aparelho (lista guardada + tela, se for a conta ativa). */
  const atualizarUsuarioSalvo = useCallback(async (usuarioId: string, mudancas: Partial<Usuario>) => {
    const estado = await lerContasSalvas();
    const contasNovas = estado.contas.map((c) =>
      c.usuario.id === usuarioId ? { ...c, usuario: { ...c.usuario, ...mudancas } } : c,
    );
    await salvarContasSalvas({ ...estado, contas: contasNovas });
    setContas(contasNovas.map((c) => c.usuario));
    setUsuario((atual) => (atual && atual.id === usuarioId ? { ...atual, ...mudancas } : atual));
  }, []);

  // Traz do servidor o apelido (pode ter sido trocado em outro aparelho ou
  // na web). Sem rede ou com erro, fica o que já estava salvo — nada trava.
  const atualizarPerfilDoServidor = useCallback(
    async (usuarioId: string) => {
      try {
        const resposta = await fetch(`${API_URL}/usuario`, {
          headers: { Authorization: `Bearer ${obterTokenAtual()}` },
        });
        if (!resposta.ok) return;
        const dados = await resposta.json();
        const perfil = dados?.usuario;
        if (!perfil || perfil.id !== usuarioId) return;
        await atualizarUsuarioSalvo(usuarioId, { apelido: perfil.apelido ?? null });
      } catch {
        // best-effort
      }
    },
    [atualizarUsuarioSalvo],
  );

  useEffect(() => {
    lerContasSalvas()
      .then(async (estado) => {
        setContas(estado.contas.map((c) => c.usuario));
        const ativa = estado.contas.find((c) => c.usuario.id === estado.ativoId);
        if (ativa) {
          definirTokenAtual(ativa.token);
          reiniciarAvisoDeSessao();
          // Precisa apontar pro arquivo SQLite certo ANTES de setUsuario —
          // é só depois que usuario deixa de ser null que o resto da árvore
          // (Categorias/Compartilhamentos/Items providers) monta e começa a
          // ler o banco local (ver App.tsx Conteudo()).
          db.definirUsuarioAtivo(ativa.usuario.id);
          setToken(ativa.token);
          setUsuario(ativa.usuario);
          await verificarCriptografia(ativa.usuario.id);
          registrarTokenPush();
          atualizarPerfilDoServidor(ativa.usuario.id);
        }
      })
      .catch(() => {})
      .finally(() => setCarregando(false));
  }, [verificarCriptografia, atualizarPerfilDoServidor]);

  const salvar = useCallback(
    async (sessao: SessaoSalva) => {
      // Login novo (tela de login OU "Adicionar conta") — insere ou
      // atualiza essa conta na lista salva neste aparelho e marca como
      // ativa. É o mesmo caminho pro primeiro login e pra "adicionar outra
      // conta"; a única diferença é de qual tela isso foi chamado.
      const estadoAtual = await lerContasSalvas();
      const outras = estadoAtual.contas.filter((c) => c.usuario.id !== sessao.usuario.id);
      const novoEstado: ContasSalvas = { contas: [...outras, sessao], ativoId: sessao.usuario.id };
      await salvarContasSalvas(novoEstado);
      setContas(novoEstado.contas.map((c) => c.usuario));

      definirTokenAtual(sessao.token);
      reiniciarAvisoDeSessao();
      // Cada conta tem seu próprio arquivo SQLite local (ver
      // definirUsuarioAtivo em database.ts) — prepararSessaoParaUsuario só
      // troca pra ele e força uma sincronização completa, sem risco de
      // misturar dados de contas diferentes.
      await prepararSessaoParaUsuario(sessao.usuario.id);
      setToken(sessao.token);
      setUsuario(sessao.usuario);
      await verificarCriptografia(sessao.usuario.id);
      registrarTokenPush();
    },
    [verificarCriptografia],
  );

  const definirApelido = useCallback(
    async (apelido: string) => {
      if (!usuario) return;
      const resposta = await fetch(`${API_URL}/usuario/apelido`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${obterTokenAtual()}`,
        },
        body: JSON.stringify({ apelido }),
      });
      const dados = await resposta.json().catch(() => null);
      if (!resposta.ok) {
        throw new Error(dados?.erro ?? 'Não foi possível salvar. Confira sua internet e tente de novo.');
      }
      await atualizarUsuarioSalvo(usuario.id, { apelido: dados?.apelido ?? null });
    },
    [usuario, atualizarUsuarioSalvo],
  );

  /** Troca pra outra conta JÁ salva neste aparelho — ver ContasScreen. */
  const alternarConta = useCallback(
    async (usuarioId: string) => {
      const estado = await lerContasSalvas();
      const alvo = estado.contas.find((c) => c.usuario.id === usuarioId);
      if (!alvo || alvo.usuario.id === usuario?.id) return;
      await salvarContasSalvas({ ...estado, ativoId: usuarioId });

      definirTokenAtual(alvo.token);
      reiniciarAvisoDeSessao();
      await alternarSessaoParaUsuario(alvo.usuario.id);
      setToken(alvo.token);
      setUsuario(alvo.usuario);
      await verificarCriptografia(alvo.usuario.id);
      registrarTokenPush();
      atualizarPerfilDoServidor(alvo.usuario.id);
    },
    [usuario, verificarCriptografia, atualizarPerfilDoServidor],
  );

  /**
   * Esquece uma conta deste aparelho (remove da lista salva e apaga o
   * cache local dela). Se era a conta ativa, alterna pra outra salva
   * restante ou, se não sobrar nenhuma, volta pra tela de login — mesmo
   * efeito do "Sair" de antes, quando só existia uma conta possível.
   */
  const removerConta = useCallback(
    async (usuarioId: string) => {
      const eraAtiva = usuario?.id === usuarioId;
      const estado = await lerContasSalvas();
      const restantes = estado.contas.filter((c) => c.usuario.id !== usuarioId);

      if (eraAtiva) {
        await limparChaveLocal(usuarioId);
        definirChaveAtual(null);
        setCriptografiaBloqueada(false);
        setCriptografiaConfigurada(null);
      }
      await db.apagarBancoDaConta(usuarioId);

      if (restantes.length === 0) {
        await limparSessao();
        setContas([]);
        if (eraAtiva) {
          definirTokenAtual(null);
          setToken(null);
          setUsuario(null);
        }
        return;
      }

      const novoAtivoId = eraAtiva ? restantes[0].usuario.id : estado.ativoId;
      await salvarContasSalvas({ contas: restantes, ativoId: novoAtivoId });
      setContas(restantes.map((c) => c.usuario));

      if (eraAtiva) {
        const novaAtiva = restantes[0];
        definirTokenAtual(novaAtiva.token);
        reiniciarAvisoDeSessao();
        await alternarSessaoParaUsuario(novaAtiva.usuario.id);
        setToken(novaAtiva.token);
        setUsuario(novaAtiva.usuario);
        await verificarCriptografia(novaAtiva.usuario.id);
        registrarTokenPush();
      }
    },
    [usuario, verificarCriptografia],
  );
  removerContaRef.current = removerConta;

  const registrar = useCallback(
    async (email: string, senha: string, nome: string) => {
      setErro(null);
      try {
        const sessao = await chamarAuth('registrar', { email, senha, nome });
        await salvar(sessao);
      } catch (e) {
        setErro(e instanceof Error ? e.message : 'Erro ao criar conta.');
        throw e;
      }
    },
    [salvar],
  );

  const login = useCallback(
    async (email: string, senha: string) => {
      setErro(null);
      try {
        const sessao = await chamarAuth('login', { email, senha });
        await salvar(sessao);
      } catch (e) {
        setErro(e instanceof Error ? e.message : 'Erro ao entrar.');
        throw e;
      }
    },
    [salvar],
  );

  const loginComGoogle = useCallback(async () => {
    setErro(null);
    try {
      const idToken = await loginComGoogleNativo();
      if (!idToken) return; // usuário cancelou
      const sessao = await chamarAuth('google', { idToken });
      await salvar(sessao);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao entrar com Google.');
      throw e;
    }
  }, [salvar]);

  /** Troca o token da conta ativa (o servidor emitiu um novo e invalidou os outros). */
  const guardarTokenNovo = useCallback(
    async (novoToken: string) => {
      if (!usuario) return;
      const estado = await lerContasSalvas();
      await salvarContasSalvas({
        ...estado,
        contas: estado.contas.map((c) => (c.usuario.id === usuario.id ? { ...c, token: novoToken } : c)),
      });
      definirTokenAtual(novoToken);
      reiniciarAvisoDeSessao();
      setToken(novoToken);
    },
    [usuario],
  );

  const definirSenha = useCallback(
    async (senha: string, senhaAtual?: string) => {
      setErro(null);
      const resposta = await fetch(`${API_URL}/usuario/senha`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${obterTokenAtual()}`,
        },
        body: JSON.stringify(senhaAtual ? { senha, senhaAtual } : { senha }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) {
        const mensagem = dados?.erro ?? 'Não foi possível definir a senha.';
        setErro(mensagem);
        throw new Error(mensagem);
      }
      // Na TROCA de senha o servidor desconecta todos os aparelhos e manda
      // uma sessão nova só pra este — sem guardá-la, este aparelho também
      // cairia na próxima sincronização.
      if (typeof dados?.token === 'string') await guardarTokenNovo(dados.token);
    },
    [usuario, guardarTokenNovo],
  );

  /**
   * "Sair de todos os outros aparelhos" (ex.: celular perdido). Funciona
   * também para quem só entra com Google. Os outros aparelhos apagam a cópia
   * local desta conta na próxima vez que falarem com o servidor; este
   * continua conectado com uma sessão nova.
   */
  const encerrarOutrasSessoes = useCallback(async () => {
    const resposta = await fetch(`${API_URL}/usuario/encerrar-outras-sessoes`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${obterTokenAtual()}` },
    });
    const dados = await resposta.json().catch(() => null);
    if (!resposta.ok || typeof dados?.token !== 'string') {
      throw new Error(dados?.erro ?? 'Não foi possível desconectar os outros aparelhos.');
    }
    await guardarTokenNovo(dados.token);
  }, [guardarTokenNovo]);

  /**
   * Apaga a conta DE VERDADE — servidor primeiro (item por item, categorias,
   * compartilhamentos, criptografia, tudo, ver excluirContaCompleta no
   * Worker), e só depois de confirmado o sucesso é que limpa este aparelho
   * (removerConta). Nessa ordem: se a chamada ao servidor falhar (rede,
   * etc.), nada muda localmente e o usuário pode tentar de novo — nunca gera
   * um estado "esqueci localmente mas os dados continuam vivos no servidor".
   */
  const excluirConta = useCallback(async () => {
    if (!usuario) throw new Error('Sem sessão ativa.');
    const resposta = await fetch(`${API_URL}/usuario`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${obterTokenAtual()}` },
    });
    if (!resposta.ok) {
      const dados = await resposta.json().catch(() => null);
      throw new Error(dados?.erro ?? 'Não foi possível excluir a conta.');
    }
    await removerConta(usuario.id);
  }, [usuario, removerConta]);

  // "Sair" continua removendo só a conta ativa deste aparelho — se houver
  // outras contas salvas, o app alterna pra uma delas em vez de voltar pra
  // tela de login (ver removerConta acima).
  const logout = useCallback(async () => {
    if (usuario) await removerConta(usuario.id);
  }, [usuario, removerConta]);

  /** Gera a DEK, embrulha com a frase-senha e com um novo código de recuperação, salva no servidor e no aparelho. Retorna o código de recuperação (mostrar UMA vez). */
  const configurarCriptografia = useCallback(
    async (fraseSenha: string) => {
      if (!usuario) throw new Error('Sem sessão ativa.');
      const dek = gerarDek();
      const codigoRecuperacao = await salvarEnvelopeParaDek(dek, fraseSenha);
      await salvarChaveLocal(usuario.id, dek);
      definirChaveAtual(dek);
      setCriptografiaBloqueada(false);
      setCriptografiaConfigurada(true);
      return codigoRecuperacao;
    },
    [usuario],
  );

  /**
   * Troca a frase secreta SEM pedir a antiga: só funciona num aparelho que já
   * tem a DEK destravada em cache. Reembrulha a MESMA DEK com a nova frase e
   * um novo código de recuperação — os itens já cifrados continuam valendo,
   * nada precisa ser recifrado. A frase e o código antigos deixam de
   * funcionar (o servidor sobrescreve o envelope). Retorna o novo código.
   */
  const trocarFraseSecreta = useCallback(
    async (novaFraseSenha: string) => {
      if (!usuario) throw new Error('Sem sessão ativa.');
      const dek = await lerChaveLocal(usuario.id);
      if (!dek) throw new Error('Este aparelho não tem a chave da criptografia. Desbloqueie primeiro.');
      return salvarEnvelopeParaDek(dek, novaFraseSenha);
    },
    [usuario],
  );

  /** Tenta `segredo` como frase-senha e, se não bater, como código de recuperação. */
  const desbloquearCriptografia = useCallback(
    async (segredo: string) => {
      if (!usuario) return false;
      const envelope = await buscarEnvelopeCifra();
      if (!envelope) return false;

      // Não sabemos de antemão se o usuário digitou a frase-senha ou o código
      // de recuperação — tenta contra o envelope da senha primeiro e, se a
      // tag de autenticação não bater (segredo errado pra esse envelope),
      // tenta contra o envelope da recuperação.
      let dek = desembrulharDek(
        { saltB64: envelope.saltSenha, dekCifradaB64: envelope.dekCifradaPorSenha },
        segredo,
        envelope.kdfIteracoes,
      );
      if (!dek) {
        dek = desembrulharDek(
          { saltB64: envelope.saltRecuperacao, dekCifradaB64: envelope.dekCifradaPorRecuperacao },
          normalizarCodigoRecuperacao(segredo),
          envelope.kdfIteracoes,
        );
      }
      if (!dek) return false;

      await salvarChaveLocal(usuario.id, dek);
      definirChaveAtual(dek);
      setCriptografiaBloqueada(false);
      await redecifrarCacheLocalAposDesbloqueio();
      return true;
    },
    [usuario],
  );

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,
        contas,
        carregando,
        erro,
        googleDisponivel: googleDisponivel(),
        registrar,
        login,
        loginComGoogle,
        definirSenha,
        encerrarOutrasSessoes,
        logout,
        alternarConta,
        removerConta,
        excluirConta,
        definirApelido,
        criptografiaConfigurada,
        criptografiaBloqueada,
        configurarCriptografia,
        desbloquearCriptografia,
        trocarFraseSecreta,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
