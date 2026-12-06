/**
 * Aviso de "Premium vitalício", mostrado UMA vez por conta, na primeira vez
 * que o app abre depois da virada (decisão do Evandro: quem comprou o app ou
 * foi testador precisa SABER que é Premium).
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
import { fonts } from '../theme/typography';
import { lerValor, salvarValor } from './armazenamento';
import { usePremium } from './PremiumContext';

const chaveAviso = (id: string) => `avia_vitalicio_avisado_${id}`;

export function AvisoVitalicio() {
  const { usuario } = useAuth();
  const { status, carregado } = usePremium();
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const [visivel, setVisivel] = useState(false);

  const deveAvisar = carregado && status.freemiumAtivo && status.vitalicio && !!usuario;

  useEffect(() => {
    if (!deveAvisar || !usuario) return;
    let ativo = true;
    lerValor(chaveAviso(usuario.id)).then((ja) => {
      if (ativo && !ja) setVisivel(true);
    });
    return () => {
      ativo = false;
    };
  }, [deveAvisar, usuario]);

  const fechar = () => {
    setVisivel(false);
    if (usuario) salvarValor(chaveAviso(usuario.id), '1');
  };

  if (!visivel) return null;
  return (
    <Modal transparent animationType="fade" visible onRequestClose={fechar}>
      <View style={styles.fundo}>
        <View style={styles.caixa}>
          <Text style={styles.emoji}>💙</Text>
          <Text style={styles.titulo}>Você é Avia Premium para sempre!</Text>
          <Text style={styles.texto}>
            Obrigado por estar com o Avia desde o começo! Você ganhou o Avia Premium para sempre, sem pagar nada a mais.
          </Text>
          <Text style={styles.texto}>O selo ⭐ Premium vitalício fica no menu, junto do seu nome.</Text>
          <Pressable style={styles.botao} onPress={fechar}>
            <Text style={styles.botaoTexto}>Que bom!</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function criarEstilos(colors: Paleta) {
  return StyleSheet.create({
    fundo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: 24 },
    caixa: {
      width: '100%',
      maxWidth: 380,
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 24,
      alignItems: 'center',
    },
    emoji: { fontSize: 44, marginBottom: 8 },
    titulo: { fontFamily: fonts.extraBold, fontSize: 20, color: colors.marca, textAlign: 'center', marginBottom: 12 },
    texto: {
      fontFamily: fonts.regular,
      fontSize: 15,
      lineHeight: 21,
      color: colors.textPrimary,
      textAlign: 'center',
      marginBottom: 10,
    },
    botao: {
      marginTop: 8,
      backgroundColor: colors.marca,
      borderRadius: 12,
      paddingVertical: 13,
      paddingHorizontal: 32,
      alignSelf: 'stretch',
      alignItems: 'center',
    },
    botaoTexto: { fontFamily: fonts.bold, fontSize: 16, color: colors.white },
  });
}
