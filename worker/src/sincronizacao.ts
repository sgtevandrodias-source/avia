/**
 * Relógio da sincronização (correção de 05/12/2026).
 *
 * Problema antigo: `atualizado_em` vem do relógio do APARELHO que fez a
 * alteração (é ele que decide "a versão mais nova vence"). Mas a busca
 * incremental (`?since=`) comparava esse mesmo campo com o cursor, que é o
 * relógio do SERVIDOR. Uma alteração feita sem internet e enviada depois, ou
 * vinda de um aparelho com relógio atrasado, chegava com `atualizado_em`
 * ANTERIOR ao cursor dos outros aparelhos e nunca era entregue a eles.
 *
 * Correção: o próprio banco carimba `sincronizado_em` com o relógio do
 * servidor em TODA gravação (gatilhos criados em migrations/0024), e a busca
 * incremental usa esse carimbo. O `atualizado_em` continua decidindo
 * conflitos, como antes.
 */

// O cursor devolvido ao app fica um pouco no passado. Assim:
// - uma gravação que estava terminando no mesmo instante da busca não escapa;
// - o próprio app reenvia o que mudou nesses minutos (o envio do app compara
//   o relógio do aparelho com esse cursor), cobrindo aparelhos com o relógio
//   até 2 minutos atrasado. Reenvio repetido é inofensivo: o servidor
//   recusa versões iguais sem gravar nada.
// Receber de novo o que já tinha também é inofensivo: o app aplica a regra
// "a versão mais nova vence" item a item.
const MARGEM_CURSOR_MS = 2 * 60 * 1000;

export function cursorDaSincronizacao(): string {
  return new Date(Date.now() - MARGEM_CURSOR_MS).toISOString();
}
