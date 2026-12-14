/**
 * Aviso de versão nova do Avia na Play Store (atualização dentro do app,
 * fluxo flexível do Google Play). Pedido do Evandro, versão 1.9.0.
 *
 * - "Versão nova do Avia": Atualizar / Agora não. "Agora não" não volta a
 *   perguntar no mesmo dia.
 * - Atualizar: o Google mostra a janela dele e baixa em segundo plano,
 *   enquanto a pessoa usa o app.
 * - Quando termina de baixar: "Atualização pronta. Reiniciar o Avia?".
 *   Só reinicia se a pessoa tocar em "Reiniciar".
 *
 * Só no Android. No app web e no iPhone este componente não faz nada.
 * Qualquer falha (sem internet, app que não veio da loja) = nenhum aviso.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { format } from 'date-fns';
import { useTheme } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
import { fonts } from '../theme/typography';
import { lerValor, salvarValor } from '../premium/armazenamento';
import {
  concluirAtualizacao,
  iniciarAtualizacao,
  ouvirAtualizacao,
  verificarAtualizacao,
} from './atualizacaoNativa';

// Dia (data do celular) em que a pessoa disse "Agora não" / "Depois".
const CHAVE_NOVA = 'avia_atualizacao_agora_nao';
const CHAVE_PRONTA = 'avia_atualizacao_reiniciar_depois';
// Espera o splash animado da abertura sumir antes de perguntar.
const ESPERA_INICIAL_MS = 4000;

const hoje = () => format(new Date(), 'yyyy-MM-dd');

async function dispensadoHoje(chave: string): Promise<boolean> {
  return (await lerValor(chave)) === hoje();
}

type Aviso = 'nenhum' | 'nova' | 'pronta';

export function AvisoAtualizacao() {
  if (Platform.OS !== 'android') return null;
  return <AvisoAtualizacaoAndroid />;
}

function AvisoAtualizacaoAndroid() {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const [aviso, setAviso] = useState<Aviso>('nenhum');
  // Enquanto baixa (ou com um aviso na tela), não pergunta de novo.
  const ocupado = useRef(false);

  const conferir = useCallback(async () => {
    if (ocupado.current) return;
    const situacao = await verificarAtualizacao();
    if (ocupado.current) return;
    if (situacao.baixada) {
      if (!(await dispensadoHoje(CHAVE_PRONTA))) {
        ocupado.current = true;
        setAviso('pronta');
      }
      return;
    }
    if (situacao.disponivel && !(await dispensadoHoje(CHAVE_NOVA))) {
      ocupado.current = true;
      setAviso('nova');
    }
  }, []);

  // Confere ao abrir o app e toda vez que ele volta para a frente.
  useEffect(() => {
    const temporizador = setTimeout(() => {
      conferir().catch(() => {});
    }, ESPERA_INICIAL_MS);
    const assinatura = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') conferir().catch(() => {});
    });
    return () => {
      clearTimeout(temporizador);
      assinatura.remove();
    };
  }, [conferir]);

  // Andamento do download, avisado pelo Google.
  useEffect(() => {
    return ouvirAtualizacao((e) => {
      if (e.estado === 'baixada') {
        ocupado.current = true;
        setAviso('pronta');
      } else if (e.estado === 'recusada') {
        // Cancelou na janela do Google: vale como "Agora não".
        salvarValor(CHAVE_NOVA, hoje());
        ocupado.current = false;
      } else if (e.estado === 'falhou' || e.estado === 'instalada') {
        ocupado.current = false;
      }
    });
  }, []);

  const atualizar = async () => {
    setAviso('nenhum');
    // Continua "ocupado" enquanto baixa; libera se nem começou.
    const comecou = await iniciarAtualizacao();
    if (!comecou) ocupado.current = false;
  };

  const agoraNao = () => {
    setAviso('nenhum');
    salvarValor(CHAVE_NOVA, hoje());
    ocupado.current = false;
  };

  const reiniciar = async () => {
    setAviso('nenhum');
    const ok = await concluirAtualizacao();
    if (!ok) ocupado.current = false;
  };

  const depois = () => {
    setAviso('nenhum');
    salvarValor(CHAVE_PRONTA, hoje());
    ocupado.current = false;
  };

  if (aviso === 'nenhum') return null;

  const pronta = aviso === 'pronta';
  return (
    <Modal transparent animationType="fade" visible onRequestClose={pronta ? depois : agoraNao}>
      <View style={styles.fundo}>
        <View style={styles.caixa}>
          <Text style={styles.emoji}>{pronta ? '✅' : '🚀'}</Text>
          <Text style={styles.titulo}>
            {pronta ? 'Atualização pronta. Reiniciar o Avia?' : 'Versão nova do Avia'}
          </Text>
          <Text style={styles.texto}>
            {pronta
              ? 'O Avia fecha e abre de novo em alguns segundos, já na versão nova. Suas tarefas continuam todas aqui.'
              : 'Tem uma versão nova do Avia na Play Store. Ela baixa enquanto você continua usando o app.'}
          </Text>
          <Pressable style={styles.botao} onPress={pronta ? reiniciar : atualizar}>
            <Text style={styles.botaoTexto}>{pronta ? 'Reiniciar' : 'Atualizar'}</Text>
          </Pressable>
          <Pressable style={styles.botaoSecundario} onPress={pronta ? depois : agoraNao}>
            <Text style={styles.botaoSecundarioTexto}>{pronta ? 'Depois' : 'Agora não'}</Text>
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
    botaoSecundario: { marginTop: 8, paddingVertical: 11, alignSelf: 'stretch', alignItems: 'center' },
    botaoSecundarioTexto: { fontFamily: fonts.bold, fontSize: 15, color: colors.textSecondary },
  });
}
