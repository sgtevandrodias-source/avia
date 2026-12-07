import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
import { fonts } from '../theme/typography';
import { avisar, confirmar } from '../utils/confirm';

/**
 * "Perdeu o celular?": desconecta todos os outros aparelhos e o site. Cada um
 * deles apaga a cópia local desta conta na próxima vez que falar com o
 * servidor (ver apagarContaDesconectadaRemotamente no AuthContext). Usado em
 * Configurações e na tela de bloqueio da versão web.
 */
export function SairDosOutrosAparelhos() {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const { encerrarOutrasSessoes } = useAuth();
  const [ocupado, setOcupado] = useState(false);

  const sair = () =>
    confirmar(
      'Sair de todos os outros aparelhos',
      'Todos os outros celulares e o site vão ser desconectados desta conta e vão apagar as tarefas guardadas neles. Neste aparelho nada muda. Continuar?',
      async () => {
        setOcupado(true);
        try {
          await encerrarOutrasSessoes();
          avisar(
            'Pronto',
            'Os outros aparelhos foram desconectados. Assim que um deles se conectar à internet, apaga os dados desta conta.',
          );
        } catch (e) {
          avisar('Não deu certo', e instanceof Error ? e.message : 'Tente de novo em alguns instantes.');
        } finally {
          setOcupado(false);
        }
      },
    );

  return (
    <View style={styles.cartao}>
      <Text style={styles.titulo}>Perdeu o celular?</Text>
      <Text style={styles.texto}>
        Desconecte a sua conta de todos os outros aparelhos e do site. Eles apagam as tarefas guardadas assim que se
        conectarem à internet. Para proteger o celular inteiro, use também o &quot;Encontre meu dispositivo&quot; do
        Google.
      </Text>
      <Pressable style={styles.botao} onPress={sair} disabled={ocupado} accessibilityRole="button">
        {ocupado ? (
          <ActivityIndicator color={colors.danger} />
        ) : (
          <Text style={styles.botaoTexto}>Sair de todos os outros aparelhos</Text>
        )}
      </Pressable>
    </View>
  );
}

function criarEstilos(colors: Paleta) {
  return StyleSheet.create({
    cartao: {
      marginHorizontal: 16,
      marginTop: 12,
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    titulo: { fontFamily: fonts.bold, fontSize: 14, color: colors.textPrimary },
    texto: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.textSecondary, marginTop: 6 },
    botao: {
      marginTop: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.danger,
      paddingVertical: 11,
      alignItems: 'center',
    },
    botaoTexto: { fontFamily: fonts.bold, fontSize: 14, color: colors.danger },
  });
}
