/**
 * Situação Avia Premium da conta ativa (Freemium, etapa 3).
 *
 * Quem decide é o SERVIDOR (worker/src/premium.ts); o app só mostra e
 * guarda a última resposta para funcionar sem internet. Regras:
 *   - Antes da virada, todo mundo é Premium e o app fica igual à 1.4.0
 *     (sem cadeado, sem oferta de assinatura). `freemiumAtivo` = false.
 *   - Na dúvida (sem rede e sem nada guardado), nada é bloqueado.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import * as Crypto from 'expo-crypto';
import { useAuth } from '../auth/AuthContext';
import { obterTokenAtual } from '../auth/sessionToken';
import { navegarPara } from '../navigation/navigationRef';
import { API_URL } from '../sync/config';
import { lerValor, salvarValor } from './armazenamento';
import { comprar, compraDisponivel, comprasExistentes, concluirCompra, ouvirCompras, type CompraRecebida, type OfertaPlano } from './compras';
import { definirPremiumAgora } from './estadoPremium';
import { dataDeInstalacao } from './instalacao';

export interface StatusPremium {
  premium: boolean;
  motivo: 'antes_da_virada' | 'vitalicio' | 'assinatura' | null;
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

const STATUS_PADRAO: StatusPremium = {
  premium: true,
  motivo: 'antes_da_virada',
  vitalicio: false,
  freemiumAtivo: false,
  assinatura: null,
};

type SituacaoCompra = 'livre' | 'comprando' | 'conferindo' | 'pendente';

interface PremiumContextValue {
  status: StatusPremium;
  /** true depois da primeira resposta do servidor (ou do que estava guardado). */
  carregado: boolean;
  recarregar: () => Promise<void>;
  /** Se a conta é Premium, devolve true. Se não, abre a tela Avia Premium e devolve false. */
  exigirPremium: (mensagem?: string) => boolean;
  assinar: (oferta: OfertaPlano) => Promise<void>;
  restaurar: () => Promise<'restaurada' | 'nada' | 'erro'>;
  situacaoCompra: SituacaoCompra;
  erroCompra: string | null;
}

const PremiumContext = createContext<PremiumContextValue | null>(null);

const chaveStatus = (id: string) => `avia_premium_${id}`;
const chaveInstalacao = (id: string) => `avia_instalacao_enviada_${id}`;

async function pedir(caminho: string, opcoes: RequestInit = {}): Promise<Response> {
  return fetch(`${API_URL}${caminho}`, {
    ...opcoes,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${obterTokenAtual()}`,
      ...(opcoes.headers ?? {}),
    },
  });
}

export function PremiumProvider({ children }: { children: React.ReactNode }) {
  const { usuario } = useAuth();
  const usuarioId = usuario?.id ?? null;
  const [status, setStatus] = useState<StatusPremium>(STATUS_PADRAO);
  const [carregado, setCarregado] = useState(false);
  const [situacaoCompra, setSituacaoCompra] = useState<SituacaoCompra>('livre');
  const [erroCompra, setErroCompra] = useState<string | null>(null);
  const ultimaConsulta = useRef(0);

  const aplicar = useCallback((id: string, novo: StatusPremium) => {
    setStatus(novo);
    setCarregado(true);
    definirPremiumAgora(novo.premium);
    salvarValor(chaveStatus(id), JSON.stringify(novo));
  }, []);

  // Manda a data de instalação ao servidor, uma vez por conta (só Android).
  const enviarInstalacao = useCallback(async (id: string): Promise<boolean> => {
    if (Platform.OS !== 'android' || (await lerValor(chaveInstalacao(id)))) return false;
    const data = await dataDeInstalacao();
    if (!data) return false;
    try {
      const resposta = await pedir('/usuario/instalacao', {
        method: 'PUT',
        body: JSON.stringify({ instaladoEm: data.toISOString() }),
      });
      if (resposta.ok || resposta.status === 400) {
        await salvarValor(chaveInstalacao(id), '1');
        const dados = await resposta.json().catch(() => null);
        return dados?.gravado === true;
      }
    } catch {
      // tenta de novo na próxima abertura
    }
    return false;
  }, []);

  const recarregar = useCallback(async () => {
    if (!usuarioId) return;
    ultimaConsulta.current = Date.now();
    try {
      const resposta = await pedir('/usuario');
      if (!resposta.ok) return;
      const dados = await resposta.json();
      if (dados?.usuario?.id !== usuarioId || !dados?.premium) return;
      aplicar(usuarioId, dados.premium as StatusPremium);
      if (await enviarInstalacao(usuarioId)) {
        const outra = await pedir('/usuario');
        const novos = outra.ok ? await outra.json() : null;
        if (novos?.premium) aplicar(usuarioId, novos.premium as StatusPremium);
      }
    } catch {
      // sem rede: fica o que já estava
    }
  }, [usuarioId, aplicar, enviarInstalacao]);

  // Troca de conta: primeiro o que estava guardado (abre rápido e offline), depois o servidor.
  useEffect(() => {
    setStatus(STATUS_PADRAO);
    setCarregado(false);
    definirPremiumAgora(true);
    if (!usuarioId) return;
    let ativo = true;
    lerValor(chaveStatus(usuarioId)).then((guardado) => {
      if (!ativo || !guardado) return;
      try {
        const s = JSON.parse(guardado) as StatusPremium;
        setStatus(s);
        setCarregado(true);
        definirPremiumAgora(s.premium);
      } catch {
        // ignora cache estragado
      }
    });
    recarregar();
    return () => {
      ativo = false;
    };
  }, [usuarioId, recarregar]);

  // Ao voltar para o app, consulta de novo (no máximo a cada 5 minutos).
  useEffect(() => {
    const sub = AppState.addEventListener('change', (estado) => {
      if (estado === 'active' && Date.now() - ultimaConsulta.current > 5 * 60 * 1000) recarregar();
    });
    return () => sub.remove();
  }, [recarregar]);

  // Manda uma compra ao servidor; se ele confirmar, a conta vira Premium.
  const registrarCompra = useCallback(
    async (compra: CompraRecebida): Promise<boolean> => {
      if (!usuarioId) return false;
      if (compra.pendente) {
        setSituacaoCompra('pendente');
        return false;
      }
      setSituacaoCompra('conferindo');
      try {
        const resposta = await pedir('/assinatura', {
          method: 'POST',
          body: JSON.stringify({ purchaseToken: compra.purchaseToken }),
        });
        const dados = await resposta.json().catch(() => null);
        if (!resposta.ok) {
          setErroCompra(dados?.erro ?? 'Não foi possível confirmar a assinatura. Tente "Restaurar compra" daqui a pouco.');
          return false;
        }
        if (dados?.premium) aplicar(usuarioId, dados.premium as StatusPremium);
        await concluirCompra(compra);
        setErroCompra(null);
        return true;
      } catch {
        setErroCompra('Sem conexão para confirmar a assinatura. Tente "Restaurar compra" quando a internet voltar.');
        return false;
      } finally {
        setSituacaoCompra((s) => (s === 'conferindo' ? 'livre' : s));
      }
    },
    [usuarioId, aplicar],
  );

  // Compras chegam por aqui (inclusive as que ficaram pendentes e concluíram depois).
  useEffect(() => {
    if (!compraDisponivel || !usuarioId || !status.freemiumAtivo) return;
    return ouvirCompras(
      (compra) => {
        registrarCompra(compra);
      },
      (erro) => {
        setSituacaoCompra('livre');
        setErroCompra(erro.cancelado ? null : erro.mensagem);
      },
    );
  }, [usuarioId, status.freemiumAtivo, registrarCompra]);

  const assinar = useCallback(
    async (oferta: OfertaPlano) => {
      if (!usuarioId) return;
      setErroCompra(null);
      setSituacaoCompra('comprando');
      try {
        const contaOfuscada = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, usuarioId);
        await comprar(oferta, contaOfuscada);
      } catch (e) {
        setSituacaoCompra('livre');
        setErroCompra(e instanceof Error ? e.message : 'A compra não foi concluída.');
      }
    },
    [usuarioId],
  );

  const restaurar = useCallback(async () => {
    setErroCompra(null);
    try {
      const compras = await comprasExistentes();
      if (compras.length === 0) {
        await recarregar();
        return 'nada' as const;
      }
      for (const compra of compras) {
        if (await registrarCompra(compra)) return 'restaurada' as const;
      }
      return 'erro' as const;
    } catch {
      return 'erro' as const;
    }
  }, [recarregar, registrarCompra]);

  const exigirPremium = useCallback(
    (mensagem?: string) => {
      if (status.premium) return true;
      navegarPara('Premium', mensagem ? { mensagem } : undefined);
      return false;
    },
    [status.premium],
  );

  const valor = useMemo<PremiumContextValue>(
    () => ({ status, carregado, recarregar, exigirPremium, assinar, restaurar, situacaoCompra, erroCompra }),
    [status, carregado, recarregar, exigirPremium, assinar, restaurar, situacaoCompra, erroCompra],
  );

  return <PremiumContext.Provider value={valor}>{children}</PremiumContext.Provider>;
}

export function usePremium(): PremiumContextValue {
  const ctx = useContext(PremiumContext);
  if (!ctx) throw new Error('usePremium precisa estar dentro de PremiumProvider');
  return ctx;
}
