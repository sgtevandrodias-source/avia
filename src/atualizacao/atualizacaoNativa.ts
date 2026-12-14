// Ponte para o módulo local "avia-atualizacao" (modules/avia-atualizacao),
// que usa a atualização dentro do app do Google Play (fluxo flexível).
//
// Só existe no Android. No app web e no iPhone, e num Android sem o módulo
// (versão antiga do app, Expo Go), tudo aqui vira "não há atualização" e
// nada dá erro. Toda falha do Google (ex.: APK que não veio da Play Store,
// sem internet) também vira "não há atualização".
import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo-modules-core';

export type EstadoAtualizacao = 'baixando' | 'baixada' | 'instalada' | 'falhou' | 'recusada';

export interface MudancaDeEstado {
  estado: EstadoAtualizacao;
  baixados: number;
  total: number;
}

export interface SituacaoAtualizacao {
  /** Há versão nova na loja que pode ser baixada sem fechar o app. */
  disponivel: boolean;
  /** Já foi baixada antes e só falta reiniciar para instalar. */
  baixada: boolean;
}

interface ModuloNativo {
  verificar(): Promise<{ disponivel: boolean; flexivelPermitido: boolean; baixada: boolean; versaoLoja: number }>;
  iniciar(): Promise<boolean>;
  concluir(): Promise<boolean>;
  addListener(evento: 'aoMudarEstado', ouvinte: (e: MudancaDeEstado) => void): { remove(): void };
}

const modulo: ModuloNativo | null =
  Platform.OS === 'android' ? requireOptionalNativeModule<ModuloNativo>('AviaAtualizacao') : null;

const NADA: SituacaoAtualizacao = { disponivel: false, baixada: false };

export async function verificarAtualizacao(): Promise<SituacaoAtualizacao> {
  if (!modulo) return NADA;
  try {
    const r = await modulo.verificar();
    return { disponivel: r.disponivel && r.flexivelPermitido, baixada: r.baixada };
  } catch {
    return NADA;
  }
}

/** Abre a janela do Google para baixar em segundo plano. true = começou. */
export async function iniciarAtualizacao(): Promise<boolean> {
  if (!modulo) return false;
  try {
    return await modulo.iniciar();
  } catch {
    return false;
  }
}

/** Instala o que já foi baixado. O Android fecha e abre o Avia de novo. */
export async function concluirAtualizacao(): Promise<boolean> {
  if (!modulo) return false;
  try {
    return await modulo.concluir();
  } catch {
    return false;
  }
}

export function ouvirAtualizacao(ouvinte: (e: MudancaDeEstado) => void): () => void {
  if (!modulo) return () => {};
  try {
    const assinatura = modulo.addListener('aoMudarEstado', ouvinte);
    return () => assinatura.remove();
  } catch {
    return () => {};
  }
}
