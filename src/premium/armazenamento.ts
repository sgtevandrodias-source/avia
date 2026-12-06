import * as SecureStore from 'expo-secure-store';

// Guarda pequenos valores do Premium no aparelho (situação da última
// consulta e avisos já mostrados). Na web, ver armazenamento.web.ts.
export async function lerValor(chave: string): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(chave);
  } catch {
    return null;
  }
}

export async function salvarValor(chave: string, valor: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(chave, valor);
  } catch {
    // sem problema: só perde o cache
  }
}
