import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ItemCard } from '../components/ItemCard';
import { ProgressoDoDia } from '../components/ProgressoDoDia';
import { Comemoracao } from '../components/Comemoracao';
import { CartoesTransferencia } from '../components/CartoesTransferencia';
import { useListaParaSelecao } from '../utils/useListaParaSelecao';
import { useItems } from '../context/ItemsContext';
import { useCompartilhamentos } from '../context/CompartilhamentosContext';
import { itemDeCompartilhamento } from '../utils/compartilhamentos';
import { useTheme } from '../theme/ThemeContext';
import type { Paleta, PeriodoKey } from '../theme/paletas';
import { fonts } from '../theme/typography';
import {
  itensConcluidosDoPeriodo,
  itensDoPeriodo,
  itensFeitosHoje,
  itensPendentesHoje,
  ordenarPorUrgencia,
} from '../utils/periodos';
import type { Item } from '../types/item';

interface Props {
  periodo: PeriodoKey;
  titulo: string;
}

export function PeriodoScreen({ periodo }: Props) {
  const { colors, corPorPeriodo } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const { itens, alternarStatus } = useItems();
  const { recebidos } = useCompartilhamentos();
  const navigation = useNavigation<any>();
  const corPendente = corPorPeriodo[periodo];

  // Itens compartilhados com a gente e já aceitos entram nas mesmas listas
  // de período, lado a lado com os próprios — convertidos pra forma de Item
  // (somenteLeitura: true, ver utils/compartilhamentos.ts).
  const todosOsItens = useMemo(() => {
    const aceitos = recebidos.filter((c) => c.status === 'aceito').map(itemDeCompartilhamento);
    return [...itens, ...aceitos];
  }, [itens, recebidos]);

  // Pendentes (ordenados por prioridade + urgência) seguidos dos concluídos
  // daquele período — concluídos não somem da lista principal, só ficam por
  // último (o ItemCard já aplica o risco no título).
  const itensPeriodo = useMemo(() => {
    const pendentes = ordenarPorUrgencia(itensDoPeriodo(todosOsItens, periodo));
    const concluidos = ordenarPorUrgencia(itensConcluidosDoPeriodo(todosOsItens, periodo));
    return [...pendentes, ...concluidos];
  }, [todosOsItens, periodo]);

  useListaParaSelecao(itensPeriodo);

  const totalHoje = itensPendentesHoje(todosOsItens).length + itensFeitosHoje(todosOsItens).length;
  const feitosHoje = itensFeitosHoje(todosOsItens).length;

  // Comemoração: só no MOMENTO em que a última tarefa do dia é concluída
  // (antes faltava alguma, agora todas feitas e o número de feitas subiu).
  // Abrir o app com tudo já feito, carregar a lista ou apagar a última
  // pendente não dispara.
  const [comemorando, setComemorando] = useState(false);
  const anteriorRef = useRef<{ feitos: number; total: number } | null>(null);
  useEffect(() => {
    if (periodo !== 'hoje') return;
    const anterior = anteriorRef.current;
    anteriorRef.current = { feitos: feitosHoje, total: totalHoje };
    if (!anterior) return;
    const faltavaAlgo = anterior.total > 0 && anterior.feitos < anterior.total;
    const concluiuAgora = feitosHoje > anterior.feitos && totalHoje > 0 && feitosHoje === totalHoje;
    if (faltavaAlgo && concluiuAgora) setComemorando(true);
  }, [periodo, feitosHoje, totalHoje]);

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      {periodo === 'hoje' && <ProgressoDoDia feitos={feitosHoje} total={totalHoje} />}
      {periodo === 'hoje' && <Comemoracao visivel={comemorando} aoFechar={() => setComemorando(false)} />}
      <FlatList
        data={itensPeriodo}
        keyExtractor={(item: Item) => item.id}
        contentContainerStyle={styles.lista}
        ListHeaderComponent={periodo === 'hoje' ? <CartoesTransferencia /> : null}
        renderItem={({ item }) => (
          <ItemCard
            item={item}
            corPendente={corPendente}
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
            <Text style={styles.vazioTexto}>Nada por aqui. Aproveite ✌️</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function criarEstilos(colors: Paleta) {
  return StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  lista: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
  },
  vazio: {
    paddingTop: 60,
    alignItems: 'center',
  },
  vazioTexto: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textMuted,
  },
  });
}
