import * as Application from 'expo-application';

/** Quando o app foi instalado neste aparelho (Android). Null se não der para saber. */
export async function dataDeInstalacao(): Promise<Date | null> {
  try {
    return await Application.getInstallationTimeAsync();
  } catch {
    return null;
  }
}
