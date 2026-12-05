import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { fonts } from '../theme/typography';

/**
 * Barra de progresso "em andamento" (vai e volta) com um texto explicando a
 * etapa. Usada enquanto a frase secreta é conferida: esse cálculo (PBKDF2)
 * ocupa o JavaScript por alguns segundos, então a animação roda no motor
 * nativo (useNativeDriver) — assim ela continua se mexendo mesmo com o JS
 * ocupado e a pessoa vê que o app não travou.
 */
export function BarraProgresso({ texto }: { texto?: string }) {
  const { colors } = useTheme();
  const [largura, setLargura] = useState(0);
  const posicao = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!largura) return;
    posicao.setValue(0);
    const loop = Animated.loop(
      Animated.timing(posicao, {
        toValue: 1,
        duration: 1100,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [largura, posicao]);

  const larguraPedaco = largura * 0.35;
  const translateX = posicao.interpolate({ inputRange: [0, 1], outputRange: [-larguraPedaco, largura] });

  return (
    <View style={estilos.contenedor} accessibilityRole="progressbar" accessibilityLabel={texto ?? 'Carregando'}>
      <View
        style={[estilos.trilho, { backgroundColor: colors.border }]}
        onLayout={(e) => setLargura(e.nativeEvent.layout.width)}
      >
        {largura > 0 && (
          <Animated.View
            style={[
              estilos.pedaco,
              { width: larguraPedaco, backgroundColor: colors.urgentHoje, transform: [{ translateX }] },
            ]}
          />
        )}
      </View>
      {texto ? <Text style={[estilos.texto, { color: colors.textSecondary }]}>{texto}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { marginTop: 16 },
  trilho: { height: 6, borderRadius: 3, overflow: 'hidden' },
  pedaco: { height: 6, borderRadius: 3 },
  texto: { fontFamily: fonts.medium, fontSize: 13, marginTop: 8, textAlign: 'center' },
});
