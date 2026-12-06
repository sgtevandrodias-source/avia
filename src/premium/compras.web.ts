// Versão web de compras.ts: a assinatura só é vendida pelo app Android
// (decisão do Evandro, 05/12/2026). Tudo aqui é vazio de propósito.
export const PRODUTO_PREMIUM = 'avia_premium';
export const PACOTE_ANDROID = 'com.avia.app';
export const compraDisponivel = false;

export type Plano = 'mensal' | 'anual';

export interface OfertaPlano {
  plano: Plano;
  preco: string;
  precoMicros: number | null;
  offerToken: string;
}

export interface CompraRecebida {
  purchaseToken: string;
  pendente: boolean;
  original: unknown;
}

export async function conectar(): Promise<boolean> {
  return false;
}

export async function buscarPlanos(): Promise<OfertaPlano[]> {
  return [];
}

export async function comprar(_oferta: OfertaPlano, _contaOfuscada: string): Promise<void> {
  throw new Error('A assinatura é feita pelo app Android.');
}

export function ouvirCompras(
  _aoComprar: (compra: CompraRecebida) => void,
  _aoFalhar: (erro: { cancelado: boolean; mensagem: string }) => void,
): () => void {
  return () => {};
}

export async function comprasExistentes(): Promise<CompraRecebida[]> {
  return [];
}

export async function concluirCompra(_compra: CompraRecebida): Promise<void> {}

export async function abrirGerenciarAssinatura(): Promise<void> {}
