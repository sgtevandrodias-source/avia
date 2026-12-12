import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useItems } from '../../context/ItemsContext';
import { limparCacheLocalERessincronizar, obterStatusSincronizacao, type StatusSincronizacao } from '../../sync/sync';
import { useTheme, type PreferenciaTema } from '../../theme/ThemeContext';
import { avisar, confirmar } from '../../utils/confirm';
import { criarEstilosConfig } from './estilos';
import { LinhaConfig } from './LinhaConfig';

const OPCOES_TEMA: { valor: PreferenciaTema; label: string }[] = [
  { valor: 'claro', label: 'Claro' },
  { valor: 'escuro', label: 'Escuro' },
  { valor: 'sistema', label: 'Automático' },
];

/**
 * Configurações → Preferências: aparência e dados deste aparelho. O botão
 * "Sincronizar agora" saiu (12/12/2026): o app sincroniza sozinho. Fica só o
 * aviso de quando foi a última vez e a correção de "itens fantasma".
 */
export function PreferenciasScreen() {
  const { colors, preferencia, definirPreferencia } = useTheme();
  const styles = useMemo(() => criarEstilosConfig(colors), [colors]);
  const { sincronizando, sincronizarAgora } = useItems();
  const [statusSync, setStatusSync] = useState<StatusSincronizacao | null>(null);
  const [forcandoResync, setForcandoResync] = useState(false);

  const atualizarStatusSync = useCallback(() => {
    obterStatusSincronizacao().then(setStatusSync);
  }, []);

  // Lê o status ao abrir a tela e de novo a cada sincronização automática que termina.
  useEffect(() => {
    atualizarStatusSync();
  }, [atualizarStatusSync, sincronizando]);

  // Apaga TODO o cache local desta conta neste aparelho e busca tudo de novo:
  // o único jeito de corrigir "itens fantasma" (algo que o servidor já não
  // considera ativo, mas que nenhuma sincronização avisa o aparelho para tirar).
  const forcarAtualizacaoCompleta = () => {
    confirmar(
      'Forçar atualização completa',
      'Isso vai apagar o cache local desta conta neste aparelho e baixar tudo de novo do servidor. Pode levar alguns segundos. Continuar?',
      async () => {
        setForcandoResync(true);
        try {
          await limparCacheLocalERessincronizar();
          await sincronizarAgora();
          avisar('Pronto', 'Atualização completa concluída.');
        } finally {
          setForcandoResync(false);
        }
      },
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.secao}>Aparência</Text>
        <View style={styles.linhaTema}>
          {OPCOES_TEMA.map((opcao) => {
            const ativo = preferencia === opcao.valor;
            return (
              <Pressable
                key={opcao.valor}
                style={[styles.botaoTema, ativo && styles.botaoTemaAtivo]}
                onPress={() => definirPreferencia(opcao.valor)}
                accessibilityRole="button"
                accessibilityState={{ selected: ativo }}
              >
                <Text style={[styles.botaoTemaTexto, ativo && styles.botaoTemaTextoAtivo]}>{opcao.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.secao}>Dados deste aparelho</Text>
        <View style={styles.cartao}>
          <Text style={styles.textoAjuda}>
            O Avia sincroniza sozinho com o servidor, sempre que há internet. Você não precisa fazer nada.
          </Text>
          {statusSync && (
            <Text style={[styles.textoStatusSync, !statusSync.ok && styles.textoStatusSyncErro]}>
              {sincronizando
                ? 'Sincronizando...'
                : statusSync.ok
                  ? `✓ Sincronizado há ${formatDistanceToNow(new Date(statusSync.quando), { locale: ptBR })}`
                  : 'Não foi possível sincronizar agora. O app tenta de novo sozinho em breve.'}
            </Text>
          )}
        </View>
        <View style={[styles.grupo, { marginTop: 12 }]}>
          <LinhaConfig
            icone="refresh-outline"
            titulo="Forçar atualização completa"
            subtitulo="Categorias ou tarefas desatualizadas? Baixa tudo de novo do servidor"
            onPress={forcarAtualizacaoCompleta}
            ocupado={forcandoResync}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
