import React, { useMemo } from 'react';
import { Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { useTheme } from '../../theme/ThemeContext';
import { fonts } from '../../theme/typography';
import { criarEstilosConfig } from './estilos';
import { LinhaConfig } from './LinhaConfig';

const EMAIL_CONTATO = 'edsideasfactory@gmail.com';
const URL_SITE = 'https://edsavia.com.br';
const URL_PRIVACIDADE = 'https://edsavia.com.br/privacidade';
const URL_TERMOS = 'https://edsavia.com.br/termos';

/**
 * Configurações → Sobre. O texto longo de apresentação saiu (12/12/2026, pedido
 * do Evandro): no lugar dele, o link do site, que conta a história do Avia.
 */
export function SobreScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilosConfig(colors), [colors]);
  const versao = Constants.expoConfig?.version ?? '—';

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={locais.marca}>
          <Image source={require('../../../assets/icon.png')} style={locais.logo} />
          <Text style={[locais.nome, { color: colors.textPrimary }]}>Avia</Text>
          <Text style={[locais.versao, { color: colors.textSecondary }]}>Versão {versao}</Text>
        </View>

        <View style={styles.grupo}>
          <LinhaConfig
            externo
            icone="globe-outline"
            titulo="Conheça o Avia"
            subtitulo="edsavia.com.br"
            onPress={() => Linking.openURL(URL_SITE)}
          />
          <LinhaConfig
            divisor
            externo
            icone="mail-outline"
            titulo="Enviar sugestão ou feedback"
            subtitulo={EMAIL_CONTATO}
            onPress={() => Linking.openURL(`mailto:${EMAIL_CONTATO}?subject=${encodeURIComponent('Avia: sugestão')}`)}
          />
          <LinhaConfig
            divisor
            externo
            icone="lock-closed-outline"
            titulo="Política de Privacidade"
            onPress={() => Linking.openURL(URL_PRIVACIDADE)}
          />
          <LinhaConfig
            divisor
            externo
            icone="document-text-outline"
            titulo="Termos de Uso"
            onPress={() => Linking.openURL(URL_TERMOS)}
          />
        </View>

        <Text style={styles.rodape}>Desenvolvido por Evandro Dias · Versão {versao}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const locais = StyleSheet.create({
  marca: { alignItems: 'center', paddingTop: 28, paddingBottom: 20 },
  logo: { width: 72, height: 72, borderRadius: 18 },
  nome: { fontFamily: fonts.bold, fontSize: 22, marginTop: 10 },
  versao: { fontFamily: fonts.regular, fontSize: 13, marginTop: 2 },
});
