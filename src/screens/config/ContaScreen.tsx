import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { decidirEventosAoSair } from '../../agenda/agenda';
import { useAuth } from '../../auth/AuthContext';
import { Avatar } from '../../components/Avatar';
import { usePremium } from '../../premium/PremiumContext';
import { useTheme } from '../../theme/ThemeContext';
import { avisar, confirmar } from '../../utils/confirm';
import { criarEstilosConfig } from './estilos';
import { LinhaConfig } from './LinhaConfig';

/** Configurações → Conta: nome no app, trocar de conta, sair e excluir a conta. */
export function ContaScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilosConfig(colors), [colors]);
  const navigation = useNavigation<any>();
  const { usuario, contas, logout, definirApelido } = useAuth();
  const { exigirPremium } = usePremium();
  const [apelido, setApelido] = useState(usuario?.apelido ?? '');
  const [salvandoApelido, setSalvandoApelido] = useState(false);
  const outrasContasSalvas = contas.length > 1;

  // Se o apelido chegar do servidor depois (trocado em outro aparelho), o
  // campo acompanha.
  useEffect(() => {
    setApelido(usuario?.apelido ?? '');
  }, [usuario?.apelido]);

  const salvarApelido = async () => {
    if (!exigirPremium('Escolher como o app te chama é do Avia Premium.')) return;
    setSalvandoApelido(true);
    try {
      await definirApelido(apelido);
      const limpo = apelido.trim();
      avisar('Pronto!', limpo ? `Agora o Avia vai chamar você de ${limpo}.` : 'O Avia volta a usar o seu primeiro nome.');
    } catch (e) {
      avisar('Não foi possível salvar', e instanceof Error ? e.message : 'Tente de novo em alguns instantes.');
    } finally {
      setSalvandoApelido(false);
    }
  };

  const confirmarLogout = () => {
    confirmar(
      outrasContasSalvas ? 'Sair desta conta' : 'Sair',
      outrasContasSalvas
        ? 'Vai remover essa conta deste aparelho — as outras salvas continuam disponíveis. Continuar?'
        : 'Tem certeza que deseja sair da sua conta?',
      async () => {
        if (usuario && !(await decidirEventosAoSair(usuario.id, true))) return;
        await logout();
      },
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {usuario && (
          <View style={styles.cartaoConta}>
            <Avatar nome={usuario.nome} email={usuario.email} fotoUrl={usuario.fotoUrl} tamanho={48} />
            <View style={styles.contaInfo}>
              <Text style={styles.contaNome} numberOfLines={1}>
                {usuario.nome}
              </Text>
              <Text style={styles.contaEmail} numberOfLines={1}>
                {usuario.email}
              </Text>
            </View>
          </View>
        )}

        <Text style={styles.secao}>Como quer ser chamado?</Text>
        <View style={styles.cartao}>
          <Text style={styles.textoAjuda}>
            É o nome que aparece na saudação do app (&quot;Avia, …!&quot;). Só você vê. Deixe vazio para usar o seu
            primeiro nome.
          </Text>
          <TextInput
            style={styles.input}
            value={apelido}
            onChangeText={setApelido}
            placeholder={usuario?.nome?.trim().split(/\s+/)[0] || 'Seu nome'}
            placeholderTextColor={colors.textMuted}
            maxLength={30}
            autoCapitalize="words"
          />
          <Pressable style={styles.botao} onPress={salvarApelido} disabled={salvandoApelido}>
            {salvandoApelido ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.botaoTexto}>Salvar nome</Text>
            )}
          </Pressable>
        </View>

        <Text style={styles.secao}>Contas neste aparelho</Text>
        <View style={styles.grupo}>
          <LinhaConfig
            icone="people-outline"
            titulo="Trocar ou adicionar conta"
            subtitulo="Use mais de uma conta neste aparelho"
            onPress={() => navigation.navigate('Contas')}
          />
          <LinhaConfig
            divisor
            perigo
            icone="log-out-outline"
            titulo={outrasContasSalvas ? 'Sair desta conta' : 'Sair'}
            onPress={confirmarLogout}
          />
        </View>

        {/* Separada no fim, em vermelho: não dá para desfazer. */}
        <Text style={styles.secao}>Zona de perigo</Text>
        <View style={styles.grupo}>
          <LinhaConfig
            perigo
            icone="trash-outline"
            titulo="Excluir conta e todos os dados"
            onPress={() => navigation.navigate('ExcluirConta')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
