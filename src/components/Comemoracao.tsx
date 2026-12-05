import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
import { fonts } from '../theme/typography';

// Mensagens e sugestões ficam aqui dentro do app (funcionam sem internet e
// nada sai do aparelho). Uma de cada é sorteada a cada comemoração.
const MENSAGENS = [
  'Você fez tudo o que planejou para hoje. Isso é para poucos!',
  'Missão cumprida! Cada tarefa concluída é um passo a mais.',
  'Que dia produtivo! Você merece um descanso.',
  'Tudo feito! Sua organização está fazendo a diferença.',
  'Parabéns! Você cuidou de tudo o que importava hoje.',
  'Lista zerada! Que sensação boa, né?',
  'Você mostrou hoje do que é capaz. Continue assim!',
  'Dever cumprido! Agora o resto do dia é seu.',
];

const SUGESTOES_DIA = [
  'Que tal uma caminhada ao ar livre?',
  'Ligue para alguém de quem você gosta.',
  'Tome um café com calma, sem pressa.',
  'Leia algumas páginas de um bom livro.',
  'Coloque sua música favorita para tocar.',
  'Faça um alongamento de 5 minutos.',
  'Prepare algo gostoso para comer.',
  'Tire um tempinho só para você.',
];

const SUGESTOES_NOITE = [
  'Assista a um filme ou episódio que você gosta.',
  'Desligue as telas um pouco mais cedo hoje.',
  'Que tal um banho demorado e relaxante?',
  'Leia algumas páginas antes de dormir.',
  'Converse com quem está perto de você.',
  'Durma cedo: amanhã tem mais conquistas.',
  'Escreva como foi o seu dia no "Avia que alivia!".',
  'Prepare um chá e descanse: você merece.',
];

const CORES_CONFETE = ['#1877F2', '#F5A524', '#17C964', '#F31260', '#06B7DB', '#FF7A45', '#9353D3'];
const QUANTIDADE_CONFETES = 36;

function sortear<T>(lista: T[]): T {
  return lista[Math.floor(Math.random() * lista.length)];
}

/** Um pedacinho de confete caindo do topo da tela (animação no motor nativo). */
function Confete({ larguraTela, alturaTela }: { larguraTela: number; alturaTela: number }) {
  const queda = useRef(new Animated.Value(0)).current;
  const config = useMemo(
    () => ({
      x: Math.random() * larguraTela,
      deriva: (Math.random() - 0.5) * 120,
      atraso: Math.random() * 600,
      duracao: 2200 + Math.random() * 1400,
      cor: sortear(CORES_CONFETE),
      largura: 7 + Math.random() * 6,
      altura: 10 + Math.random() * 8,
      voltas: (Math.random() > 0.5 ? 1 : -1) * (2 + Math.random() * 3),
    }),
    [larguraTela],
  );

  useEffect(() => {
    const animacao = Animated.timing(queda, {
      toValue: 1,
      duration: config.duracao,
      delay: config.atraso,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    });
    animacao.start();
    return () => animacao.stop();
  }, [queda, config]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: -30,
        left: config.x,
        width: config.largura,
        height: config.altura,
        borderRadius: 2,
        backgroundColor: config.cor,
        opacity: queda.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] }),
        transform: [
          { translateY: queda.interpolate({ inputRange: [0, 1], outputRange: [0, alturaTela + 60] }) },
          { translateX: queda.interpolate({ inputRange: [0, 1], outputRange: [0, config.deriva] }) },
          {
            rotate: queda.interpolate({
              inputRange: [0, 1],
              outputRange: ['0deg', `${config.voltas * 360}deg`],
            }),
          },
        ],
      }}
    />
  );
}

/**
 * Comemoração quando a pessoa conclui a ÚLTIMA tarefa do dia: cartão em
 * destaque com mensagem de incentivo, sugestão pra aproveitar o dia e
 * confetes. Quem decide QUANDO mostrar é a tela Hoje (PeriodoScreen).
 */
export function Comemoracao({ visivel, aoFechar }: { visivel: boolean; aoFechar: () => void }) {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const { width, height } = useWindowDimensions();
  const entrada = useRef(new Animated.Value(0)).current;

  // Sorteia de novo a cada vez que abre.
  const conteudo = useMemo(() => {
    const hora = new Date().getHours();
    const noite = hora >= 19 || hora < 5;
    return { mensagem: sortear(MENSAGENS), sugestao: sortear(noite ? SUGESTOES_NOITE : SUGESTOES_DIA) };
  }, [visivel]);

  useEffect(() => {
    if (!visivel) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    entrada.setValue(0);
    Animated.spring(entrada, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }).start();
  }, [visivel, entrada]);

  if (!visivel) return null;

  return (
    <Modal transparent animationType="fade" visible onRequestClose={aoFechar} statusBarTranslucent>
      <View style={styles.fundo}>
        {Array.from({ length: QUANTIDADE_CONFETES }, (_, i) => (
          <Confete key={i} larguraTela={width} alturaTela={height} />
        ))}
        <Animated.View
          style={[
            styles.cartao,
            {
              opacity: entrada,
              transform: [{ scale: entrada.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
            },
          ]}
        >
          <Text style={styles.emoji}>🎉</Text>
          <Text style={styles.titulo}>Dia concluído!</Text>
          <Text style={styles.mensagem}>{conteudo.mensagem}</Text>
          <View style={styles.caixaSugestao}>
            <Text style={styles.sugestaoRotulo}>Sugestão para aproveitar o dia</Text>
            <Text style={styles.sugestao}>{conteudo.sugestao}</Text>
          </View>
          <Pressable style={styles.botao} onPress={aoFechar} accessibilityRole="button">
            <Text style={styles.botaoTexto}>Valeu! 💪</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

function criarEstilos(colors: Paleta) {
  return StyleSheet.create({
    fundo: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.55)',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    cartao: {
      width: '100%',
      maxWidth: 380,
      backgroundColor: colors.surface,
      borderRadius: 24,
      paddingHorizontal: 24,
      paddingTop: 28,
      paddingBottom: 22,
      alignItems: 'center',
      borderWidth: 3,
      borderColor: colors.done,
      elevation: 12,
      shadowColor: '#000',
      shadowOpacity: 0.3,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 6 },
    },
    emoji: { fontSize: 64, marginBottom: 6 },
    titulo: { fontFamily: fonts.extraBold, fontSize: 26, color: colors.done, marginBottom: 10, textAlign: 'center' },
    mensagem: {
      fontFamily: fonts.medium,
      fontSize: 16,
      lineHeight: 23,
      color: colors.textPrimary,
      textAlign: 'center',
    },
    caixaSugestao: {
      marginTop: 18,
      width: '100%',
      backgroundColor: colors.background,
      borderRadius: 14,
      padding: 14,
      alignItems: 'center',
    },
    sugestaoRotulo: { fontFamily: fonts.bold, fontSize: 12, color: colors.textSecondary, marginBottom: 4 },
    sugestao: { fontFamily: fonts.medium, fontSize: 15, color: colors.textPrimary, textAlign: 'center' },
    botao: {
      marginTop: 20,
      backgroundColor: colors.done,
      borderRadius: 14,
      paddingVertical: 13,
      paddingHorizontal: 36,
    },
    botaoTexto: { fontFamily: fonts.bold, fontSize: 16, color: colors.white },
  });
}
