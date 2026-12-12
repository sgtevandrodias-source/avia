import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useAuth } from '../auth/AuthContext';
import { Avatar } from '../components/Avatar';
import { useTheme } from '../theme/ThemeContext';
import { criarEstilosConfig } from './config/estilos';
import { LinhaConfig } from './config/LinhaConfig';

/**
 * Configurações (reorganizada em 12/12/2026, pedido do Evandro): em vez de uma
 * tela comprida com tudo, uma lista de partes, e cada uma abre a própria tela
 * (ver src/screens/config/). Nada do que existia foi tirado, só mudou de lugar,
 * exceto o botão "Sincronizar agora" (o app sincroniza sozinho) e o texto longo
 * do Sobre (trocado pelo link do site).
 */
export function SettingsScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilosConfig(colors), [colors]);
  const navigation = useNavigation<any>();
  const { usuario } = useAuth();

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {usuario && (
          <Pressable
            style={styles.cartaoConta}
            onPress={() => navigation.navigate('ConfigConta')}
            accessibilityRole="button"
            accessibilityLabel={`Conta de ${usuario.nome}, ${usuario.email}`}
          >
            <Avatar nome={usuario.nome} email={usuario.email} fotoUrl={usuario.fotoUrl} tamanho={48} />
            <View style={styles.contaInfo}>
              <Text style={styles.contaNome} numberOfLines={1}>
                {usuario.nome}
              </Text>
              <Text style={styles.contaEmail} numberOfLines={1}>
                {usuario.email}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        )}

        <View style={[styles.grupo, { marginTop: 16 }]}>
          <LinhaConfig
            icone="person-outline"
            titulo="Conta"
            subtitulo="Como o app te chama, trocar de conta, sair e excluir"
            onPress={() => navigation.navigate('ConfigConta')}
          />
          <LinhaConfig
            divisor
            icone="color-palette-outline"
            titulo="Preferências"
            subtitulo="Aparência (claro ou escuro) e dados deste aparelho"
            onPress={() => navigation.navigate('ConfigPreferencias')}
          />
          <LinhaConfig
            divisor
            icone="shield-checkmark-outline"
            titulo="Senhas e segurança"
            subtitulo="Senha, criptografia e outros aparelhos"
            onPress={() => navigation.navigate('ConfigSeguranca')}
          />
          <LinhaConfig
            divisor
            icone="calendar-outline"
            titulo="Agenda Google"
            subtitulo="Enviar suas tarefas para a Google Agenda"
            onPress={() => navigation.navigate('ConfigAgenda')}
          />
          <LinhaConfig
            divisor
            icone="information-circle-outline"
            titulo="Sobre"
            subtitulo="Site do Avia, privacidade, termos e versão"
            onPress={() => navigation.navigate('ConfigSobre')}
          />
        </View>

        <Text style={styles.rodape}>Avia · Versão {Constants.expoConfig?.version ?? '—'}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
