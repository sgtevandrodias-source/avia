import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../auth/AuthContext';
import { CampoSenha } from '../../components/CampoSenha';
import { SairDosOutrosAparelhos } from '../../components/SairDosOutrosAparelhos';
import { useTheme } from '../../theme/ThemeContext';
import { avisar } from '../../utils/confirm';
import { criarEstilosConfig } from './estilos';

/** Configurações → Senhas e segurança: senha, criptografia e "sair de todos os outros aparelhos". */
export function SegurancaScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilosConfig(colors), [colors]);
  const navigation = useNavigation<any>();
  const { definirSenha, criptografiaConfigurada, criptografiaBloqueada } = useAuth();
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmaSenha, setConfirmaSenha] = useState('');
  const [salvandoSenha, setSalvandoSenha] = useState(false);

  const salvarSenha = async () => {
    if (novaSenha.length < 6) {
      avisar('Senha curta', 'A senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (novaSenha !== confirmaSenha) {
      avisar('Senhas diferentes', 'As duas senhas digitadas não são iguais.');
      return;
    }
    setSalvandoSenha(true);
    try {
      const trocando = senhaAtual.length > 0;
      await definirSenha(novaSenha, trocando ? senhaAtual : undefined);
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmaSenha('');
      if (trocando) {
        avisar('Senha trocada', 'Pronto! Os outros aparelhos e o site vão pedir para você entrar de novo com a senha nova.');
      } else {
        avisar('Senha definida', 'Agora você já pode entrar com seu e-mail e essa senha em outros aparelhos, como no site.');
      }
    } catch (e) {
      avisar('Não foi possível salvar', e instanceof Error ? e.message : 'Tente de novo em alguns instantes.');
    } finally {
      setSalvandoSenha(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.secao}>Senha</Text>
        <View style={styles.cartao}>
          <Text style={styles.textoAjuda}>
            Quem entra com Google só consegue usar o app no celular. Defina uma senha aqui pra também poder entrar com
            seu e-mail em outros lugares, como no site. Para trocar uma senha que você já tem, digite também a senha
            atual — os outros aparelhos serão desconectados.
          </Text>
          <CampoSenha
            style={styles.input}
            value={senhaAtual}
            onChangeText={setSenhaAtual}
            placeholder="Senha atual (vazio se ainda não tem)"
            placeholderTextColor={colors.textMuted}
          />
          <CampoSenha
            style={[styles.input, styles.inputComEspaco]}
            value={novaSenha}
            onChangeText={setNovaSenha}
            placeholder="Nova senha"
            placeholderTextColor={colors.textMuted}
          />
          <CampoSenha
            style={[styles.input, styles.inputComEspaco]}
            value={confirmaSenha}
            onChangeText={setConfirmaSenha}
            placeholder="Confirmar senha"
            placeholderTextColor={colors.textMuted}
          />
          <Pressable style={styles.botao} onPress={salvarSenha} disabled={salvandoSenha}>
            {salvandoSenha ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.botaoTexto}>Salvar senha</Text>
            )}
          </Pressable>
        </View>

        <Text style={styles.secao}>Criptografia</Text>
        <View style={styles.cartao}>
          {criptografiaBloqueada ? (
            <>
              <Text style={styles.textoAjuda}>
                Este aparelho ainda não tem a chave dessa conta. Título, descrição e notas ficam ocultos até você
                desbloquear.
              </Text>
              <Pressable style={styles.botao} onPress={() => navigation.navigate('DesbloquearCriptografia')}>
                <Text style={styles.botaoTexto}>Desbloquear</Text>
              </Pressable>
            </>
          ) : criptografiaConfigurada ? (
            <>
              <Text style={styles.textoAjuda}>
                ✓ Ativada — título, descrição e notas são cifrados antes de sair do aparelho. Ninguém além de você
                consegue ler esse conteúdo, nem eu, que desenvolvo o Avia (exceto o que você escolher compartilhar).
              </Text>
              <Pressable
                style={styles.botao}
                onPress={() => navigation.navigate('ConfigurarCriptografia', { modo: 'trocar' })}
              >
                <Text style={styles.botaoTexto}>Trocar frase secreta</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.textoAjuda}>
                Eu, que desenvolvo o Avia, não leio o que você escreve aqui. Pra ter a garantia de que ninguém
                consegue ler — nem eu —, ative a criptografia: título, descrição e notas passam a ser cifrados com uma
                frase secreta só sua antes de sair do aparelho.
              </Text>
              <Pressable style={styles.botao} onPress={() => navigation.navigate('ConfigurarCriptografia')}>
                <Text style={styles.botaoTexto}>Configurar criptografia</Text>
              </Pressable>
            </>
          )}
        </View>

        <Text style={styles.secao}>Outros aparelhos</Text>
        <SairDosOutrosAparelhos />
      </ScrollView>
    </SafeAreaView>
  );
}
