// Versão web de armazenamento.ts: localStorage (pode falhar em aba anônima).
export async function lerValor(chave: string): Promise<string | null> {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}

export async function salvarValor(chave: string, valor: string): Promise<void> {
  try {
    localStorage.setItem(chave, valor);
  } catch {
    // sem problema: só perde o cache
  }
}
