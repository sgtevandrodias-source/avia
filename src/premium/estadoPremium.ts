// Situação Premium da conta ativa, para código fora do React (ex.: o envio
// para a Google Agenda em ItemsContext). Quem atualiza é o PremiumProvider.
// Começa em true: na dúvida (sem rede, antes de consultar), nada é bloqueado.
let premiumAgora = true;

export function definirPremiumAgora(valor: boolean): void {
  premiumAgora = valor;
}

export function ehPremiumAgora(): boolean {
  return premiumAgora;
}
