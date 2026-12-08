/**
 * Limite de lembretes criados por voz no plano Grátis (decisão do Evandro,
 * 08/12/2026): 3 por dia. No Premium (e para os vitalícios) não há limite.
 *
 * A contagem fica guardada no próprio aparelho, por conta e por dia (data
 * local do celular). Conta quando um lembrete que veio da voz é salvo
 * (Confirmar ou Corrigir); ditar e cancelar não gasta.
 */
import { format } from 'date-fns';
import { lerValor, salvarValor } from './armazenamento';

export const LIMITE_VOZ_GRATIS = 3;

const chave = (usuarioId: string) => `avia_voz_usos_${usuarioId}`;
const hoje = () => format(new Date(), 'yyyy-MM-dd');

export async function usosDeVozHoje(usuarioId: string): Promise<number> {
  try {
    const guardado = await lerValor(chave(usuarioId));
    if (!guardado) return 0;
    const dados = JSON.parse(guardado) as { dia?: string; usos?: number };
    return dados.dia === hoje() ? Math.max(0, Number(dados.usos) || 0) : 0;
  } catch {
    return 0;
  }
}

/** Soma 1 uso de hoje e devolve o total do dia. */
export async function registrarUsoDeVoz(usuarioId: string): Promise<number> {
  const usos = (await usosDeVozHoje(usuarioId)) + 1;
  await salvarValor(chave(usuarioId), JSON.stringify({ dia: hoje(), usos })).catch(() => {});
  return usos;
}
