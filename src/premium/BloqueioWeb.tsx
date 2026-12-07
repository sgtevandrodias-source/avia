/**
 * Versão web (app.edsavia.com.br) só para Premium, depois da virada. Quem
 * não é Premium vê esta tela no lugar do app. Os dados continuam guardados
 * e aparecem no app Android. No celular este componente não faz nada.
 *
 * A segurança da conta continua liberada para todos aqui (ex.: celular
 * perdido): sair dos outros aparelhos, trocar a senha e excluir a conta. O
 * servidor libera essas rotas no site (exigePremium em worker/src/premium.ts).
 */
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Image, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { CampoSenha } from '../components/CampoSenha';
import { SairDosOutrosAparelhos } from '../components/SairDosOutrosAparelhos';
import { ExcluirContaConteudo } from '../screens/ExcluirContaScreen';
import { useTheme } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
import { fonts } from '../theme/typography';
import { avisar } from '../utils/confirm';
import { usePremium } from './PremiumContext';

export function BloqueioWeb({ children }: { children: React.ReactNode }) {
  const { status, carregado } = usePremium();
  const { usuario, logout } = useAuth();
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const [mostrarSeguranca, setMostrarSeguranca] = useState(false);

  const bloquear = Platform.OS === 'web' && carregado && status.freemiumAtivo && !status.premium;
  if (!bloquear) return <>{children}</>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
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

        <Pressable
          style={styles.linkSeguranca}
          onPress={() => setMostrarSeguranca((v) => !v)}
          accessibilityRole="button"
          accessibilityState={{ expanded: mostrarSeguranca }}
        >
          <Text style={styles.linkSegurancaTexto}>
            {mostrarSeguranca ? '▾' : '▸'} Perdeu o celular? Segurança da conta
          </Text>
        </Pressable>
      </View>

      {mostrarSeguranca && (
        <View style={styles.seguranca}>
          <SairDosOutrosAparelhos />
          <TrocarSenha />
          <View style={styles.cartao}>
            <Text style={styles.cartaoTitulo}>Excluir conta e todos os dados</Text>
            <ExcluirContaConteudo />
          </View>
        </View>
      )}
    </ScrollView>
  );
}

/** Trocar (ou criar) a senha pelo site. Trocar desconecta os outros aparelhos. */
function TrocarSenha() {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const { definirSenha } = useAuth();
  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [confirma, setConfirma] = useState('');
  const [salvando, setSalvando] = useState(false);

  const salvar = async () => {
    if (nova.length < 6) return avisar('Senha curta', 'A senha precisa ter pelo menos 6 caracteres.');
    if (nova !== confirma) return avisar('Senhas diferentes', 'As duas senhas digitadas não são iguais.');
    setSalvando(true);
    try {
      const trocando = atual.length > 0;
      await definirSenha(nova, trocando ? atual : undefined);
      setAtual('');
      setNova('');
      setConfirma('');
      avisar(
        trocando ? 'Senha trocada' : 'Senha definida',
        trocando
          ? 'Pronto! Os outros aparelhos foram desconectados e apagam os dados desta conta assim que se conectarem.'
          : 'Agora você também pode entrar com seu e-mail e essa senha.',
      );
    } catch (e) {
      avisar('Não foi possível salvar', e instanceof Error ? e.message : 'Tente de novo em alguns instantes.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <View style={styles.cartao}>
      <Text style={styles.cartaoTitulo}>Trocar a senha</Text>
      <Text style={styles.cartaoTexto}>
        Trocar a senha também desconecta os outros aparelhos. Se você só entra com Google e ainda não tem senha, deixe a
        senha atual vazia.
      </Text>
      <CampoSenha
        style={styles.input}
        value={atual}
        onChangeText={setAtual}
        placeholder="Senha atual (vazio se ainda não tem)"
        placeholderTextColor={colors.textMuted}
      />
      <CampoSenha
        style={styles.input}
        value={nova}
        onChangeText={setNova}
        placeholder="Nova senha"
        placeholderTextColor={colors.textMuted}
      />
      <CampoSenha
        style={styles.input}
        value={confirma}
        onChangeText={setConfirma}
        placeholder="Confirmar senha"
        placeholderTextColor={colors.textMuted}
      />
      <Pressable style={styles.botao} onPress={salvar} disabled={salvando}>
        {salvando ? <ActivityIndicator color={colors.white} /> : <Text style={styles.botaoTexto}>Salvar senha</Text>}
      </Pressable>
    </View>
  );
}

function criarEstilos(colors: Paleta) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    conteudo: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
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
    linkSeguranca: { paddingVertical: 8 },
    linkSegurancaTexto: { fontFamily: fonts.medium, fontSize: 13, color: colors.textSecondary },
    seguranca: { width: '100%', maxWidth: 452, marginTop: 4 },
    cartao: {
      marginHorizontal: 16,
      marginTop: 12,
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cartaoTitulo: { fontFamily: fonts.bold, fontSize: 14, color: colors.textPrimary, marginBottom: 6 },
    cartaoTexto: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.textSecondary, marginBottom: 8 },
    input: {
      fontFamily: fonts.regular,
      fontSize: 15,
      backgroundColor: colors.background,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: colors.border,
      color: colors.textPrimary,
      marginTop: 8,
      width: '100%',
    },
  });
}
