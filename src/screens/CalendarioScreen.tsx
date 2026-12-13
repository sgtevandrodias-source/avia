import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  subMonths,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ItemCard } from '../components/ItemCard';
import { useListaParaSelecao } from '../utils/useListaParaSelecao';
import { useItems } from '../context/ItemsContext';
import { useCompartilhamentos } from '../context/CompartilhamentosContext';
import { itemDeCompartilhamento } from '../utils/compartilhamentos';
import { useTheme } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
import { fonts } from '../theme/typography';
import { hojeISO, ordenarPorHorario } from '../utils/periodos';
import type { Item } from '../types/item';

const LETRAS_DIA_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

// Arrastar o dedo na horizontal sobre o calendário troca de mês (pra
// esquerda = próximo, pra direita = anterior). Só "pega" o gesto quando ele é
// claramente horizontal, pra não atrapalhar o toque nos dias nem a rolagem.
// Usa o react-native-gesture-handler (o mesmo sistema de gestos do menu
// lateral) em vez do PanResponder do React Native: o PanResponder não
// recebia o arrasto dentro do Drawer.
const DISTANCIA_MINIMA_PRA_TROCAR = 60;
const DURACAO_TROCA_MS = 160;

interface Celula {
  data: Date;
  chave: string; // yyyy-MM-dd
  noMesAtual: boolean;
}

export function CalendarioScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const { itens, alternarStatus } = useItems();
  const { recebidos } = useCompartilhamentos();
  const navigation = useNavigation<any>();
  const [mesAtual, setMesAtual] = useState(() => startOfMonth(new Date()));
  const [diaSelecionado, setDiaSelecionado] = useState(hojeISO());
  // Botão ⇕ entre o calendário e a lista: esconde a grade dos dias para
  // sobrar mais espaço para as tarefas, e mostra de novo.
  const [calendarioRecolhido, setCalendarioRecolhido] = useState(false);
  const { width: larguraTela } = useWindowDimensions();
  const deslocamento = useRef(new Animated.Value(0)).current;

  // Sair do Calendário pra outra tela do menu e voltar deve abrir no mês
  // de HOJE, não no último mês consultado (as telas do Drawer ficam
  // montadas, então o estado persistia). Reseta ao SAIR pra outra rota do
  // menu — e não ao abrir o detalhe de um item (modal por cima): aí, ao
  // fechar, a pessoa continua no mês que estava olhando.
  useEffect(
    () =>
      navigation.addListener('blur', () => {
        const estado = navigation.getState();
        const rotaAtual = estado?.routes?.[estado.index]?.name;
        if (rotaAtual !== 'Calendario') {
          setMesAtual(startOfMonth(new Date()));
          setDiaSelecionado(hojeISO());
        }
      }),
    [navigation],
  );

  const trocarMes = useCallback(
    (direcao: 1 | -1) => {
      // Sai deslizando pro lado do gesto, troca o mês e entra pelo outro lado.
      Animated.timing(deslocamento, {
        toValue: -direcao * larguraTela,
        duration: DURACAO_TROCA_MS,
        useNativeDriver: true,
      }).start(() => {
        setMesAtual((atual) => addMonths(atual, direcao));
        deslocamento.setValue(direcao * larguraTela);
        Animated.timing(deslocamento, { toValue: 0, duration: DURACAO_TROCA_MS, useNativeDriver: true }).start();
      });
    },
    [deslocamento, larguraTela],
  );

  const gestoMes = useMemo(
    () =>
      Gesture.Pan()
        // Callbacks comuns de JS (mexem em estado do React), não worklets.
        .runOnJS(true)
        .activeOffsetX([-15, 15])
        .failOffsetY([-12, 12])
        .onUpdate((e) => deslocamento.setValue(e.translationX))
        .onEnd((e) => {
          if (e.translationX <= -DISTANCIA_MINIMA_PRA_TROCAR) trocarMes(1);
          else if (e.translationX >= DISTANCIA_MINIMA_PRA_TROCAR) trocarMes(-1);
          else Animated.spring(deslocamento, { toValue: 0, useNativeDriver: true }).start();
        }),
    [deslocamento, trocarMes],
  );

  // Itens compartilhados com a gente e já aceitos entram no calendário junto
  // com os próprios (somenteLeitura: true, ver utils/compartilhamentos.ts).
  const todosOsItens = useMemo(() => {
    const aceitos = recebidos.filter((c) => c.status === 'aceito').map(itemDeCompartilhamento);
    return [...itens, ...aceitos];
  }, [itens, recebidos]);

  const itensPorDia = useMemo(() => {
    const mapa = new Map<string, Item[]>();
    for (const item of todosOsItens) {
      const lista = mapa.get(item.data) ?? [];
      lista.push(item);
      mapa.set(item.data, lista);
    }
    return mapa;
  }, [todosOsItens]);

  const celulas = useMemo<Celula[]>(() => {
    const inicioMes = startOfMonth(mesAtual);
    const fimMes = endOfMonth(mesAtual);
    const diasDoMes = eachDayOfInterval({ start: inicioMes, end: fimMes });

    const offsetInicio = getDay(inicioMes); // 0 = domingo
    const diasAntes: Celula[] = [];
    for (let i = offsetInicio; i > 0; i--) {
      const data = new Date(inicioMes);
      data.setDate(data.getDate() - i);
      diasAntes.push({ data, chave: format(data, 'yyyy-MM-dd'), noMesAtual: false });
    }

    const diasMes: Celula[] = diasDoMes.map((data) => ({
      data,
      chave: format(data, 'yyyy-MM-dd'),
      noMesAtual: true,
    }));

    const totalAteAqui = diasAntes.length + diasMes.length;
    const restante = (7 - (totalAteAqui % 7)) % 7;
    const diasDepois: Celula[] = [];
    for (let i = 1; i <= restante; i++) {
      const data = new Date(fimMes);
      data.setDate(data.getDate() + i);
      diasDepois.push({ data, chave: format(data, 'yyyy-MM-dd'), noMesAtual: false });
    }

    return [...diasAntes, ...diasMes, ...diasDepois];
  }, [mesAtual]);

  const itensDoDia = useMemo(
    () => ordenarPorHorario(itensPorDia.get(diaSelecionado) ?? []),
    [itensPorDia, diaSelecionado],
  );
  useListaParaSelecao(itensDoDia);
  const dataSelecionadaObj = parseISO(diaSelecionado);

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      {!calendarioRecolhido && (
      <GestureDetector gesture={gestoMes}>
      <View>
        <View style={styles.navMes}>
          <Pressable onPress={() => setMesAtual((atual) => subMonths(atual, 1))} style={styles.botaoNavMes}>
            <Text style={styles.setaNavMes}>‹</Text>
          </Pressable>
          <Text style={styles.tituloMes}>{format(mesAtual, 'MMMM yyyy', { locale: ptBR })}</Text>
          <Pressable onPress={() => setMesAtual((atual) => addMonths(atual, 1))} style={styles.botaoNavMes}>
            <Text style={styles.setaNavMes}>›</Text>
          </Pressable>
        </View>

        <View style={styles.linhaSemana}>
          {LETRAS_DIA_SEMANA.map((letra, indice) => (
            <Text key={indice} style={styles.letraDiaSemana}>
              {letra}
            </Text>
          ))}
        </View>

        <Animated.View style={[styles.grade, { transform: [{ translateX: deslocamento }] }]}>
          {celulas.map((celula) => {
            const itensDaCelula = itensPorDia.get(celula.chave) ?? [];
            const temPendente = itensDaCelula.some((i) => i.status === 'pendente');
            const temItem = itensDaCelula.length > 0;
            const selecionado = celula.chave === diaSelecionado;
            return (
              <Pressable
                key={celula.chave}
                style={styles.celula}
                onPress={() => setDiaSelecionado(celula.chave)}
              >
                <View
                  style={[
                    styles.circuloDia,
                    selecionado && styles.circuloDiaSelecionado,
                    !selecionado && isToday(celula.data) && styles.circuloDiaHoje,
                  ]}
                >
                  <Text
                    style={[
                      styles.textoDia,
                      !celula.noMesAtual && styles.textoDiaFora,
                      selecionado && styles.textoDiaSelecionado,
                    ]}
                  >
                    {celula.data.getDate()}
                  </Text>
                </View>
                {temItem && (
                  <View
                    style={[styles.pontoEvento, { backgroundColor: temPendente ? colors.urgentHoje : colors.done }]}
                  />
                )}
              </Pressable>
            );
          })}
        </Animated.View>
      </View>
      </GestureDetector>
      )}

      <View style={styles.linhaSubtitulo}>
        <Text style={styles.subtituloLista}>
          {isSameDay(dataSelecionadaObj, new Date())
            ? 'Hoje'
            : format(dataSelecionadaObj, "EEEE, d 'de' MMMM", { locale: ptBR })}
        </Text>
        <Pressable
          onPress={() => setCalendarioRecolhido((atual) => !atual)}
          style={styles.botaoRecolher}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={calendarioRecolhido ? 'Mostrar o calendário' : 'Recolher o calendário'}
        >
          <Ionicons
            name={calendarioRecolhido ? 'chevron-expand' : 'chevron-collapse'}
            size={18}
            color={colors.urgentHoje}
          />
          <Text style={styles.botaoRecolherTexto}>{calendarioRecolhido ? 'Mostrar calendário' : 'Recolher'}</Text>
        </Pressable>
      </View>

      <FlatList
        data={itensDoDia}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.lista}
        renderItem={({ item }) => (
          <ItemCard
            item={item}
            corPendente={colors.urgentHoje}
            onToggle={() => alternarStatus(item.id)}
            onPress={() =>
              item.somenteLeitura
                ? navigation.navigate('DetalheItem', { itemCompartilhado: item })
                : navigation.navigate('DetalheItem', { itemId: item.id })
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.vazio}>
            <Text style={styles.vazioTexto}>Nada marcado pra esse dia.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function criarEstilos(colors: Paleta) {
  return StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  headerTitulo: { fontFamily: fonts.extraBold, fontSize: 24, color: colors.textPrimary },
  navMes: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
  },
  botaoNavMes: { padding: 8 },
  setaNavMes: { fontSize: 22, fontFamily: fonts.bold, color: colors.urgentHoje },
  tituloMes: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.textPrimary,
    textTransform: 'capitalize',
  },
  linhaSemana: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 4,
  },
  letraDiaSemana: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.textMuted,
  },
  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 10,
    marginTop: 4,
  },
  celula: {
    width: '14.2857%',
    alignItems: 'center',
    paddingVertical: 4,
  },
  circuloDia: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circuloDiaSelecionado: { backgroundColor: colors.urgentHoje },
  circuloDiaHoje: { borderWidth: 1.5, borderColor: colors.urgentHoje },
  textoDia: { fontFamily: fonts.medium, fontSize: 14, color: colors.textPrimary },
  textoDiaFora: { color: colors.textMuted },
  textoDiaSelecionado: { color: colors.white, fontFamily: fonts.bold },
  pontoEvento: { width: 5, height: 5, borderRadius: 2.5, marginTop: 2 },
  linhaSubtitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 6,
  },
  subtituloLista: {
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  botaoRecolher: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.urgentHoje,
    marginLeft: 8,
  },
  botaoRecolherTexto: { fontFamily: fonts.bold, fontSize: 12, color: colors.urgentHoje },
  lista: { paddingHorizontal: 16, paddingBottom: 24 },
  vazio: { paddingTop: 20, alignItems: 'center' },
  vazioTexto: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
  });
}
