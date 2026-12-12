import React, { useMemo } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SecaoAgenda } from '../../components/SecaoAgenda';
import { useTheme } from '../../theme/ThemeContext';
import { criarEstilosConfig } from './estilos';

/** Configurações → Agenda Google (a mesma seção que ficava na tela única de Configurações). */
export function AgendaScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilosConfig(colors), [colors]);
  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <SecaoAgenda />
      </ScrollView>
    </SafeAreaView>
  );
}
