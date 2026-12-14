import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import * as SplashScreen from 'expo-splash-screen';
import { RootNavigator } from './src/navigation';
import { navigationRef } from './src/navigation/navigationRef';
import { ItemsProvider } from './src/context/ItemsContext';
import { CategoriasProvider } from './src/context/CategoriasContext';
import { CompartilhamentosProvider } from './src/context/CompartilhamentosContext';
import { AliviaProvider } from './src/context/AliviaContext';
import { TransferenciasProvider } from './src/context/TransferenciasContext';
import { AuthProvider, useAuth } from './src/auth/AuthContext';
import { PremiumProvider } from './src/premium/PremiumContext';
import { BloqueioWeb } from './src/premium/BloqueioWeb';
import { AvisoVitalicio } from './src/premium/AvisoVitalicio';
import { AvisoAtualizacao } from './src/atualizacao/AvisoAtualizacao';
import { LoginScreen } from './src/screens/LoginScreen';
import { SplashAnimado } from './src/components/SplashAnimado';
import { MenuTarefa } from './src/components/MenuTarefa';
import { useAviaFonts } from './src/theme/typography';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { configurarCanalAndroid, solicitarPermissaoNotificacoes } from './src/notifications/notifications';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Conteudo() {
  const { usuario, carregando } = useAuth();

  if (carregando) return null;

  return (
    <NavigationContainer ref={navigationRef}>
      {usuario ? (
        // Freemium (src/premium/): situação Premium da conta; na web, quem não
        // é Premium (depois da virada) vê o aviso no lugar do app.
        <PremiumProvider>
          <BloqueioWeb>
            <CategoriasProvider>
              <CompartilhamentosProvider>
                <AliviaProvider>
                  <ItemsProvider>
                    <TransferenciasProvider>
                      <RootNavigator />
                      {/* Menu de "segurar o dedo" numa tarefa — aqui pra funcionar em qualquer tela. */}
                      <MenuTarefa />
                      <AvisoVitalicio />
                    </TransferenciasProvider>
                  </ItemsProvider>
                </AliviaProvider>
              </CompartilhamentosProvider>
            </CategoriasProvider>
          </BloqueioWeb>
        </PremiumProvider>
      ) : (
        <LoginScreen />
      )}
    </NavigationContainer>
  );
}

function BarraDeStatus() {
  const { esquemaAtivo } = useTheme();
  return <StatusBar style={esquemaAtivo === 'escuro' ? 'light' : 'dark'} />;
}

export default function App() {
  const [fontesCarregadas] = useAviaFonts();
  // Splash animado (ver SplashAnimado.tsx) fica por cima do app um instante
  // fixo na abertura — o resto do app (AuthProvider etc.) já monta e carrega
  // em paralelo por baixo, então quando o splash termina de desvanecer o
  // conteúdo real já está pronto, sem espera adicional.
  const [mostrarSplashAnimado, setMostrarSplashAnimado] = useState(true);

  useEffect(() => {
    configurarCanalAndroid();
    solicitarPermissaoNotificacoes().catch(() => {});
  }, []);

  useEffect(() => {
    if (fontesCarregadas) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontesCarregadas]);

  // Nota: o tratamento de toque na notificação de compartilhamento mora
  // dentro de CompartilhamentosProvider (ver
  // src/context/CompartilhamentosContext.tsx), não aqui — precisa chamar o
  // recarregar() daquele contexto pra atualizar a tela na hora. Só chamar
  // sincronizar() sem isso deixava o convite visível somente depois de
  // fechar e abrir o app de novo, já que este componente fica fora da
  // árvore dos providers.

  if (!fontesCarregadas) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <SafeAreaProvider>
          <AuthProvider>
            <Conteudo />
          </AuthProvider>
          {/* Versão nova na Play Store (só Android; ver src/atualizacao/). */}
          <AvisoAtualizacao />
          <BarraDeStatus />
          {mostrarSplashAnimado && (
            <SplashAnimado aoTerminar={() => setMostrarSplashAnimado(false)} />
          )}
        </SafeAreaProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
