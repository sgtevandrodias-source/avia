import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

/**
 * Campo de senha com o "olhinho" que mostra/esconde o que foi digitado.
 * Aceita as mesmas props de um TextInput (o secureTextEntry é controlado
 * aqui). As margens do `style` vão pro contêiner, pra o ícone ficar sempre
 * centralizado na altura do campo.
 */
export function CampoSenha({ style, ...props }: Omit<TextInputProps, 'secureTextEntry'>) {
  const { colors } = useTheme();
  const [visivel, setVisivel] = useState(false);

  const plano = StyleSheet.flatten(style) ?? {};
  // A largura (ex.: width: '100%') também vai pro contêiner: se ficasse só
  // no campo, o contêiner encolhia e, numa tela centralizada (login na web),
  // o campo de senha ficava estreito e fora do alinhamento dos outros.
  const {
    margin,
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
    marginVertical,
    marginHorizontal,
    width,
    minWidth,
    maxWidth,
    alignSelf,
    flex,
    ...estiloCampo
  } = plano as any;
  const margens: ViewStyle = {
    margin,
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
    marginVertical,
    marginHorizontal,
    width,
    minWidth,
    maxWidth,
    alignSelf,
    flex,
  };

  return (
    <View style={[margens, estilos.contenedor]}>
      <TextInput
        {...props}
        style={[estiloCampo, estilos.campo]}
        secureTextEntry={!visivel}
        autoCapitalize={props.autoCapitalize ?? 'none'}
        autoCorrect={false}
      />
      <Pressable
        onPress={() => setVisivel((v) => !v)}
        hitSlop={10}
        style={estilos.olho}
        accessibilityRole="button"
        accessibilityLabel={visivel ? 'Esconder senha' : 'Mostrar senha'}
      >
        <Ionicons name={visivel ? 'eye-off-outline' : 'eye-outline'} size={22} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    justifyContent: 'center',
  },
  campo: {
    paddingRight: 46,
  },
  olho: {
    position: 'absolute',
    right: 12,
    padding: 2,
  },
});
