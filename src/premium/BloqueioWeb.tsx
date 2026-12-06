/**
 * Versão web (app.edsavia.com.br) só para Premium, depois da virada. Quem
 * não é Premium vê esta tela no lugar do app. Os dados continuam guardados
 * e aparecem no app Android. No celular este componente não faz nada.
 */
import React, { useMemo } from 'react';
import { Image, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
import { fonts } from '../theme/typography';
import { usePremium } from './PremiumContext';

export function BloqueioWeb({ children }: { children: React.ReactNode }) {
  const { status, carregado } = usePremium();
  const { usuario, logout } = useAuth();
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);

  const bloquear = Platform.OS === 'web' && carregado && status.freemiumAtivo && !status.premium;
  if (!bloquear) return <>{children}</>;

  return (
    <View style={styles.container}>
      <View style={styles.caixa}>
        <Image source={require('../../assets/icon.png')} style={styles.logo} />
        <Text style={styles.titulo}>A versão web é do Avia Premium</Text>
        <Text style={styles.texto}>
          Para usar o Avia no computador, assine o Avia Premium pelo app Android (no menu, ⭐ Avia Premium). Depois é só entrar
          aqui com a mesma conta.
        </Text>
        <Text style={styles.texto}>Suas tarefas continuam guardadas e aparecem normalmente no app do celular.</Text>
        {usuario && <Text style={styles.conta}>Conta: {usuario.email}</Text>}
        <Pressable style={styles.botao} onPress={() => Linking.openURL('https://edsavia.com.br')}>
          <Text style={styles.botaoTexto}>Conheça o Avia Premium</Text>
        </Pressable>
        <Pressable style={styles.link} onPress={() => logout()}>
          <Text style={styles.linkTexto}>Sair</Text>
        </Pressable>
      </View>
    </View>
  );
}

function criarEstilos(colors: Paleta) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: 24 },
    caixa: { width: '100%', maxWidth: 420, alignItems: 'center' },
    logo: { width: 96, height: 96, borderRadius: 22, marginBottom: 16 },
    titulo: { fontFamily: fonts.extraBold, fontSize: 22, color: colors.marca, textAlign: 'center', marginBottom: 12 },
    texto: {
      fontFamily: fonts.regular,
      fontSize: 15,
      lineHeight: 22,
      color: colors.textPrimary,
      textAlign: 'center',
      marginBottom: 10,
    },
    conta: { fontFamily: fonts.medium, fontSize: 13, color: colors.textSecondary, marginVertical: 8 },
    botao: {
      marginTop: 8,
      backgroundColor: colors.marca,
      borderRadius: 12,
      paddingVertical: 13,
      alignSelf: 'stretch',
      alignItems: 'center',
    },
    botaoTexto: { fontFamily: fonts.bold, fontSize: 15, color: colors.white },
    link: { paddingVertical: 14 },
    linkTexto: { fontFamily: fonts.medium, fontSize: 14, color: colors.marca },
  });
}
