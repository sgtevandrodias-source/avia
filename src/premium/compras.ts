/**
 * Compras da assinatura Avia Premium pelo Google Play (biblioteca expo-iap).
 * Na web não existe compra: ver compras.web.ts.
 *
 * No Play Console: uma assinatura com o id PRODUTO_PREMIUM e dois planos
 * básicos (base plans), "mensal" (R$ 1,99) e "anual" (R$ 19,90).
 *
 * Quem confirma a compra (acknowledge) é o SERVIDOR (worker/src/premium.ts),
 * depois de conferir com o Google. O app só manda o código da compra.
 */
import {
  deepLinkToSubscriptions,
  fetchProducts,
  finishTransaction,
  getAvailablePurchases,
  initConnection,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestPurchase,
  type Purchase,

} from 'expo-iap';

export const PRODUTO_PREMIUM = 'avia_premium';
export const PACOTE_ANDROID = 'com.avia.app';
export const compraDisponivel = true;

export type Plano = 'mensal' | 'anual';

export interface OfertaPlano {
  plano: Plano;
  /** Preço já formatado pelo Google, ex.: "R$ 1,99". */
  preco: string;
  /** Preço em micros (1 real = 1.000.000), para calcular a economia do anual. */
  precoMicros: number | null;
  offerToken: string;
}

export interface CompraRecebida {
  purchaseToken: string;
  pendente: boolean;
  original: Purchase;
}

let conectado = false;

export async function conectar(): Promise<boolean> {
  if (conectado) return true;
  try {
    conectado = (await initConnection()) === true;
  } catch {
    conectado = false;
  }
  return conectado;
}

/** Os dois planos, com o preço que o Google vai cobrar. Lista vazia se não der para consultar. */
export async function buscarPlanos(): Promise<OfertaPlano[]> {
  if (!(await conectar())) return [];
  const produtos = (await fetchProducts({ skus: [PRODUTO_PREMIUM], type: 'subs' })) as any[] | null;
  const produto = (produtos ?? []).find((p) => p?.id === PRODUTO_PREMIUM);
  if (!produto) return [];

  const ofertas: OfertaPlano[] = [];
  for (const plano of ['mensal', 'anual'] as Plano[]) {
    // Só a oferta "pura" do plano básico (sem desconto/promoção).
    const candidatas = (produto.subscriptionOffers ?? []).filter(
      (o: any) => o?.basePlanIdAndroid === plano && o?.offerTokenAndroid,
    );
    const oferta =
      candidatas.find((o: any) => (o.pricingPhasesAndroid?.pricingPhaseList?.length ?? 1) === 1) ?? candidatas[0];
    if (!oferta) continue;
    const fases = oferta.pricingPhasesAndroid?.pricingPhaseList ?? [];
    const fase = fases[fases.length - 1];
    ofertas.push({
      plano,
      preco: fase?.formattedPrice ?? oferta.displayPrice,
      precoMicros: fase?.priceAmountMicros ? Number(fase.priceAmountMicros) : null,
      offerToken: oferta.offerTokenAndroid,
    });
  }
  return ofertas;
}

/**
 * Abre a tela de pagamento do Google. O resultado chega por ouvirCompras().
 * `contaOfuscada` liga a compra à conta do Avia sem mandar dados pessoais.
 */
export async function comprar(oferta: OfertaPlano, contaOfuscada: string): Promise<void> {
  if (!(await conectar())) throw new Error('Não foi possível falar com o Google Play.');
  await requestPurchase({
    type: 'subs',
    request: {
      google: {
        skus: [PRODUTO_PREMIUM],
        subscriptionOffers: [{ sku: PRODUTO_PREMIUM, offerToken: oferta.offerToken }],
        obfuscatedAccountId: contaOfuscada,
      },
    },
  });
}

function paraCompraRecebida(compra: Purchase): CompraRecebida | null {
  if (compra.productId !== PRODUTO_PREMIUM || !compra.purchaseToken) return null;
  return { purchaseToken: compra.purchaseToken, pendente: compra.purchaseState === 'pending', original: compra };
}

/** Escuta as compras concluídas e os erros. Devolve a função para parar de escutar. */
export function ouvirCompras(
  aoComprar: (compra: CompraRecebida) => void,
  aoFalhar: (erro: { cancelado: boolean; mensagem: string }) => void,
): () => void {
  const a = purchaseUpdatedListener((compra: Purchase) => {
    const recebida = paraCompraRecebida(compra);
    if (recebida) aoComprar(recebida);
  });
  const b = purchaseErrorListener((erro) => {
    const codigo = String(erro?.code ?? '');
    aoFalhar({ cancelado: codigo === 'user-cancelled', mensagem: erro?.message ?? 'A compra não foi concluída.' });
  });
  return () => {
    a.remove();
    b.remove();
  };
}

/** Assinaturas que o Google diz que esta conta do Play já tem (para "Restaurar compra"). */
export async function comprasExistentes(): Promise<CompraRecebida[]> {
  if (!(await conectar())) return [];
  const compras = ((await getAvailablePurchases()) ?? []) as Purchase[];
  return compras.map(paraCompraRecebida).filter((c): c is CompraRecebida => c !== null && !c.pendente);
}

/** Tira a compra da fila do aparelho depois que o servidor confirmou. Nunca lança erro. */
export async function concluirCompra(compra: CompraRecebida): Promise<void> {
  try {
    await finishTransaction({ purchase: compra.original, isConsumable: false });
  } catch {
    // o servidor já confirmou a compra no Google; isto é só limpeza local
  }
}

/** Abre a página do Google Play onde a pessoa cancela ou troca a assinatura. */
export async function abrirGerenciarAssinatura(): Promise<void> {
  await deepLinkToSubscriptions({ packageNameAndroid: PACOTE_ANDROID, skuAndroid: PRODUTO_PREMIUM });
}
