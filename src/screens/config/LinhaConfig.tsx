import React, { useMemo } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { criarEstilosConfig } from './estilos';

interface Props {
  icone: keyof typeof Ionicons.glyphMap;
  titulo: string;
  subtitulo?: string;
  onPress: () => void;
  /** Ação que não dá para desfazer (sair, excluir): texto e ícone em vermelho. */
  perigo?: boolean;
  /** Abre um site ou o e-mail, em vez de outra tela. */
  externo?: boolean;
  /** Linha de cima já tem borda: desenha o divisor entre as duas. */
  divisor?: boolean;
  ocupado?: boolean;
}

/** Uma opção da lista de Configurações: ícone, nome, explicação curta e seta. */
export function LinhaConfig({ icone, titulo, subtitulo, onPress, perigo, externo, divisor, ocupado }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilosConfig(colors), [colors]);
  const cor = perigo ? colors.danger : colors.urgentHoje;
  return (
    <Pressable
      onPress={onPress}
      disabled={ocupado}
      style={({ pressed }) => [styles.linha, divisor && styles.linhaDivisor, pressed && styles.linhaPressionada]}
      accessibilityRole={externo ? 'link' : 'button'}
      accessibilityLabel={subtitulo ? `${titulo}. ${subtitulo}` : titulo}
    >
      <View style={styles.linhaIcone}>
        <Ionicons name={icone} size={20} color={cor} />
      </View>
      <View style={styles.linhaTextos}>
        <Text style={[styles.linhaTitulo, perigo && styles.linhaTituloPerigo]}>{titulo}</Text>
        {!!subtitulo && <Text style={styles.linhaSubtitulo}>{subtitulo}</Text>}
      </View>
      {ocupado ? (
        <ActivityIndicator color={cor} />
      ) : (
        !perigo && <Ionicons name={externo ? 'open-outline' : 'chevron-forward'} size={18} color={colors.textMuted} />
      )}
    </Pressable>
  );
}
