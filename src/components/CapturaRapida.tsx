import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { parseItem, type ResultadoParse } from '../parser/parseItem';
import * as db from '../db/database';
import { useItems } from '../context/ItemsContext';
import { useCategorias } from '../context/CategoriasContext';
import { useTheme } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
import { fonts } from '../theme/typography';
import { categoriaInfo } from '../types/item';
import { avisar } from '../utils/confirm';
import { useAuth } from '../auth/AuthContext';
import { usePremium } from '../premium/PremiumContext';
import { LIMITE_VOZ_GRATIS, registrarUsoDeVoz, usosDeVozHoje } from '../premium/limiteVoz';

const CHAVE_DICA_CAPTURA = 'dicaCapturaVista';

export function CapturaRapida() {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const [texto, setTexto] = useState('');
  const [resultado, setResultado] = useState<ResultadoParse | null>(null);
  const [ouvindo, setOuvindo] = useState(false);
  const [dicaVisivel, setDicaVisivel] = useState(false);
  const { categorias } = useCategorias();
  const transcricaoRef = useRef('');
  const escalaPulso = useRef(new Animated.Value(1)).current;
  const { adicionarItem } = useItems();
  const navigation = useNavigation<any>();

  // Plano Grátis: 3 lembretes por voz por dia (ver premium/limiteVoz.ts).
  const { usuario } = useAuth();
  const { status, exigirPremium } = usePremium();
  const vozLimitada = status.freemiumAtivo && !status.premium;
  // Guarda também o dia: se o app ficar aberto de um dia para o outro, a
  // contagem velha deixa de valer sozinha.
  const [usosVoz, setUsosVoz] = useState({ dia: '', usos: 0 });
  const veioDaVozRef = useRef(false);
  const diaDeHoje = format(new Date(), 'yyyy-MM-dd');
  const usosHoje = usosVoz.dia === diaDeHoje ? usosVoz.usos : 0;
  const vozEsgotada = vozLimitada && usosHoje >= LIMITE_VOZ_GRATIS;

  useEffect(() => {
    if (!usuario?.id || !vozLimitada) return;
    usosDeVozHoje(usuario.id).then((usos) => setUsosVoz({ dia: format(new Date(), 'yyyy-MM-dd'), usos }));
  }, [usuario?.id, vozLimitada]);

  const contarUsoDeVoz = async () => {
    if (!veioDaVozRef.current) return;
    veioDaVozRef.current = false;
    if (!vozLimitada || !usuario?.id) return;
    const usos = await registrarUsoDeVoz(usuario.id);
    setUsosVoz({ dia: format(new Date(), 'yyyy-MM-dd'), usos });
  };

  // Dica de primeiro uso: só aparece se ninguém nunca interagiu com a
  // captura rápida antes nesse aparelho — some sozinha assim que o usuário
  // digitar/ditar algo, ou se ele fechar manualmente, e nunca mais volta
  // (flag persistida em sync_meta).
  useEffect(() => {
    db.getMeta(CHAVE_DICA_CAPTURA).then((valor) => {
      if (!valor) setDicaVisivel(true);
    });
  }, []);

  const dispensarDica = () => {
    setDicaVisivel(false);
    db.setMeta(CHAVE_DICA_CAPTURA, '1').catch(() => {});
  };

  useEffect(() => {
    if (!ouvindo) {
      escalaPulso.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(escalaPulso, { toValue: 1.3, duration: 450, useNativeDriver: true }),
        Animated.timing(escalaPulso, { toValue: 1, duration: 450, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [ouvindo]);

  useSpeechRecognitionEvent('start', () => setOuvindo(true));

  useSpeechRecognitionEvent('end', () => {
    setOuvindo(false);
    const transcricaoFinal = transcricaoRef.current.trim();
    if (transcricaoFinal) {
      veioDaVozRef.current = true;
      setResultado(parseItem(transcricaoFinal, categorias));
    }
  });

  useSpeechRecognitionEvent('result', (evento) => {
    const transcricao = evento.results[0]?.transcript ?? '';
    transcricaoRef.current = transcricao;
    setTexto(transcricao);
    if (dicaVisivel && transcricao.trim()) dispensarDica();
  });

  useSpeechRecognitionEvent('error', (evento) => {
    setOuvindo(false);
    if (evento.error !== 'no-speech' && evento.error !== 'aborted') {
      avisar('Não entendi', 'Não conseguimos reconhecer sua fala. Tente de novo ou digite.');
    }
  });

  const lidarComSubmit = () => {
    const textoLimpo = texto.trim();
    if (!textoLimpo) return;
    veioDaVozRef.current = false; // digitado: não conta no limite de voz
    setResultado(parseItem(textoLimpo, categorias));
  };

  // Microfone com dois jeitos de usar:
  // - TOQUE rápido: liga o ditado e ele fica ouvindo até a pessoa parar de
  //   falar ou tocar de novo (como sempre foi);
  // - SEGURAR (estilo WhatsApp): ouve enquanto o dedo está no botão e para
  //   ao soltar.
  // A diferença é o tempo entre encostar e soltar o dedo (TEMPO_SEGURAR_MS).
  const TEMPO_SEGURAR_MS = 400;
  const inicioToqueRef = useRef(0);
  const ligouNesteToqueRef = useRef(false);

  const aoEncostarNoMic = () => {
    inicioToqueRef.current = Date.now();
    if (vozEsgotada && !ouvindo) {
      ligouNesteToqueRef.current = false;
      exigirPremium(
        `Você já criou ${LIMITE_VOZ_GRATIS} lembretes por voz hoje, o limite do plano Grátis. Amanhã tem mais, ou assine o Avia Premium para usar a voz à vontade. Digitar continua liberado.`,
      );
      return;
    }
    if (ouvindo) {
      // Já estava ouvindo (modo toque): este toque serve pra parar, ao soltar.
      ligouNesteToqueRef.current = false;
      return;
    }
    ligouNesteToqueRef.current = true;
    iniciarDitado();
  };

  const aoSoltarMic = () => {
    if (!ligouNesteToqueRef.current) {
      if (!ouvindo) return;
      ExpoSpeechRecognitionModule.stop();
      return;
    }
    const segurou = Date.now() - inicioToqueRef.current >= TEMPO_SEGURAR_MS;
    if (segurou) ExpoSpeechRecognitionModule.stop();
    // Toque rápido: continua ouvindo, como antes.
  };

  const iniciarDitado = async () => {
    try {
      const permissao = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permissao.granted) {
        avisar('Permissão necessária', 'Ative a permissão de microfone pra usar o ditado por voz.');
        return;
      }
      transcricaoRef.current = '';
      setTexto('');
      ExpoSpeechRecognitionModule.start({ lang: 'pt-BR', interimResults: true });
    } catch {
      // Cobre tanto falha ao iniciar quanto navegador sem suporte a ditado
      // (ex.: requestPermissionsAsync pode nem existir/funcionar em alguns
      // navegadores no PC) — sem isso, o clique no mic falhava em silêncio.
      avisar('Ditado indisponível', 'Seu navegador não tem suporte a ditado por voz. Digite normalmente.');
    }
  };

  const confirmar = async () => {
    if (!resultado) return;
    await adicionarItem(resultado.item);
    contarUsoDeVoz();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTexto('');
    setResultado(null);
  };

  const editarManualmente = () => {
    if (!resultado) return;
    contarUsoDeVoz();
    setTexto('');
    setResultado(null);
    navigation.navigate('DetalheItem', { rascunho: resultado.item });
  };

  const cancelar = () => {
    veioDaVozRef.current = false;
    setResultado(null);
  };

  if (resultado) {
    const categoria = categoriaInfo(categorias, resultado.item.categoria);
    const dataFormatada = format(parseISO(resultado.item.data), "dd/MM/yyyy");
    const horario =
      resultado.item.tipoHorario === 'compromisso'
        ? `às ${resultado.item.horaCompromisso}`
        : resultado.item.tipoHorario === 'prazo'
          ? `até ${resultado.item.horaLimite}`
          : resultado.item.tipoHorario === 'dia_todo'
            ? 'dia todo'
            : null;

    return (
      <View style={styles.previewCard}>
        <Text style={styles.previewTitulo}>{resultado.item.titulo}</Text>
        <View style={styles.chips}>
          <View style={styles.chip}>
            <Text style={styles.chipTexto}>📅 {dataFormatada}</Text>
          </View>
          {horario && (
            <View style={styles.chip}>
              <Text style={styles.chipTexto}>🕒 {horario}</Text>
            </View>
          )}
          <View style={[styles.chip, { backgroundColor: categoria.cor + '22' }]}>
            <Text style={styles.chipTexto}>
              {categoria.icone} {categoria.nome}
            </Text>
          </View>
        </View>
        <View style={styles.acoes}>
          <Pressable style={styles.botaoSecundario} onPress={cancelar}>
            <Text style={styles.botaoSecundarioTexto}>Cancelar</Text>
          </Pressable>
          <Pressable style={styles.botaoSecundario} onPress={editarManualmente}>
            <Text style={styles.botaoSecundarioTexto}>Corrigir</Text>
          </Pressable>
          <Pressable style={styles.botaoPrimario} onPress={confirmar}>
            <Text style={styles.botaoPrimarioTexto}>Confirmar</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View>
      {dicaVisivel && (
        <View style={styles.dica}>
          <Text style={styles.dicaTexto}>
            💡 Toque ou segure o microfone, ou digite: &quot;reunião amanhã às 15h&quot;
          </Text>
          <Pressable onPress={dispensarDica} hitSlop={8} accessibilityRole="button" accessibilityLabel="Fechar dica">
            <Ionicons name="close" size={16} color={colors.textMuted} />
          </Pressable>
        </View>
      )}
      {vozLimitada && !ouvindo && (
        <Pressable
          style={styles.limiteVoz}
          onPress={() => exigirPremium('Com o Avia Premium, você cria lembretes por voz à vontade.')}
          accessibilityRole="button"
        >
          <Text style={styles.limiteVozTexto}>
            {vozEsgotada
              ? `🔒 Voz: os ${LIMITE_VOZ_GRATIS} de hoje já foram usados · Premium libera à vontade`
              : `🎙️ Voz grátis hoje: ${LIMITE_VOZ_GRATIS - usosHoje} de ${LIMITE_VOZ_GRATIS} restantes`}
          </Text>
        </Pressable>
      )}
      <View style={[styles.wrapper, vozLimitada && !ouvindo && styles.wrapperSemBorda]}>
        <TextInput
          style={styles.input}
          placeholder={
            ouvindo ? 'Ouvindo...' : 'Crie um lembrete, digitando ou falando. Ex: Reunião amanhã, às 15 horas.'
          }
          placeholderTextColor={colors.textMuted}
          value={texto}
          onChangeText={(novoTexto) => {
            setTexto(novoTexto);
            if (dicaVisivel && novoTexto.trim()) dispensarDica();
          }}
          onSubmitEditing={lidarComSubmit}
          onKeyPress={(e: any) => {
            // Campo multiline: por padrão o Enter só quebra linha (não dispara
            // onSubmitEditing). Shift+Enter continua inserindo quebra de linha
            // de propósito; Enter sozinho confirma, igual antes de virar multiline.
            if (e.nativeEvent?.key === 'Enter' && !e.nativeEvent?.shiftKey) {
              e.preventDefault?.();
              e.nativeEvent?.preventDefault?.();
              lidarComSubmit();
            }
          }}
          returnKeyType="done"
          editable={!ouvindo}
          multiline
          textAlignVertical="top"
        />
        {texto.trim().length === 0 ? (
          // Campo vazio: só o microfone, pra não poluir a barra com um botão
          // "+" que ainda não tem o que adicionar.
          <Pressable
            onPressIn={aoEncostarNoMic}
            onPressOut={aoSoltarMic}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={
              ouvindo ? 'Parar ditado' : vozEsgotada ? 'Voz: limite de hoje usado' : 'Ditar por voz: toque ou segure'
            }
          >
            <Animated.View
              style={[
                styles.botaoMic,
                ouvindo && styles.botaoMicAtivo,
                vozEsgotada && styles.botaoMicBloqueado,
                { transform: [{ scale: escalaPulso }] },
              ]}
            >
              <Ionicons name={vozEsgotada ? 'lock-closed' : 'mic'} size={vozEsgotada ? 20 : 22} color={colors.white} />
            </Animated.View>
          </Pressable>
        ) : (
          // Assim que a pessoa digita algo, o mic dá lugar ao "+" — não faz
          // sentido ditar por cima de um texto que já está sendo escrito.
          <Pressable style={styles.botaoAdicionar} onPress={lidarComSubmit}>
            <Text style={styles.botaoAdicionarTexto}>+</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

function criarEstilos(colors: Paleta) {
  return StyleSheet.create({
  dica: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.background,
  },
  dicaTexto: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textSecondary,
  },
  wrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    // Fica no rodapé da tela (ver DrawerNavigator) — a linha divisória é a
    // de cima, separando o campo do conteúdo da tela.
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  input: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 15,
    backgroundColor: colors.background,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 48,
    maxHeight: 100,
    color: colors.textPrimary,
  },
  botaoMic: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.urgentHoje,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wrapperSemBorda: {
    borderTopWidth: 0,
  },
  botaoMicBloqueado: {
    backgroundColor: colors.textMuted,
  },
  limiteVoz: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 2,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  limiteVozTexto: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textSecondary,
  },
  botaoMicAtivo: {
    shadowColor: colors.urgentHoje,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 10,
    elevation: 8,
  },
  botaoAdicionar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.urgentHoje,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoAdicionarTexto: {
    color: colors.white,
    fontSize: 22,
    fontFamily: fonts.bold,
    lineHeight: 24,
  },
  previewCard: {
    margin: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.urgentHoje,
  },
  previewTitulo: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    backgroundColor: colors.background,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chipTexto: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.textPrimary,
  },
  acoes: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  botaoSecundario: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: colors.background,
  },
  botaoSecundarioTexto: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  botaoPrimario: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: colors.done,
    alignItems: 'center',
  },
  botaoPrimarioTexto: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.white,
  },
  });
}
