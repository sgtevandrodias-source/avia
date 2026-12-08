/**
 * Tela "Avia Premium": planos, assinar, restaurar e gerenciar a assinatura.
 * Abre pelo menu (depois da virada) e sempre que a pessoa toca num recurso
 * Premium sem ser Premium (ver exigirPremium em src/premium/PremiumContext).
 */
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
import { fonts } from '../theme/typography';
import { usePremium } from '../premium/PremiumContext';
import { abrirGerenciarAssinatura, buscarPlanos, compraDisponivel, type OfertaPlano, type Plano } from '../premium/compras';

const BENEFICIOS: { icone: string; texto: string }[] = [
  { icone: '🎙️', texto: 'Lembretes por voz à vontade (no Grátis, 3 por dia)' },
  { icone: '👋', texto: 'Escolher como o app te chama' },
  { icone: '🔗', texto: 'Compartilhar compromissos' },
  { icone: '📥', texto: 'Receber lembretes de outras pessoas' },
  { icone: '➡️', texto: 'Mover tarefas para outra conta' },
  { icone: '🌿', texto: 'O "Avia que alivia!"' },
  { icone: '📅', texto: 'Enviar para a Google Agenda' },
  { icone: '💻', texto: 'Usar no computador (app.edsavia.com.br)' },
];

function formatarData(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export function AssinaturaScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const mensagem: string | undefined = route.params?.mensagem;
  const { status, assinar, restaurar, situacaoCompra, erroCompra } = usePremium();
  const [planos, setPlanos] = useState<OfertaPlano[] | null>(compraDisponivel ? null : []);
  const [escolhido, setEscolhido] = useState<Plano>('anual');
  const [restaurando, setRestaurando] = useState(false);

  const ehVitalicio = status.premium && status.motivo === 'vitalicio';
  const temAssinatura = status.premium && status.motivo === 'assinatura';
  const mostrarPlanos = !status.premium;

  useEffect(() => {
    if (!compraDisponivel || !mostrarPlanos) return;
    let ativo = true;
    buscarPlanos()
      .then((lista) => ativo && setPlanos(lista))
      .catch(() => ativo && setPlanos([]));
    return () => {
      ativo = false;
    };
  }, [mostrarPlanos]);

  const mensal = planos?.find((p) => p.plano === 'mensal');
  const anual = planos?.find((p) => p.plano === 'anual');
  const economia =
    mensal?.precoMicros && anual?.precoMicros
      ? Math.round((1 - anual.precoMicros / (mensal.precoMicros * 12)) * 100)
      : null;
  const ofertaEscolhida = planos?.find((p) => p.plano === escolhido) ?? planos?.[0];
  const ocupado = situacaoCompra === 'comprando' || situacaoCompra === 'conferindo';

  const aoRestaurar = async () => {
    setRestaurando(true);
    const resultado = await restaurar();
    setRestaurando(false);
    if (resultado === 'restaurada') Alert.alert('Pronto!', 'Sua assinatura foi restaurada. 💙');
    else if (resultado === 'nada')
      Alert.alert('Nenhuma assinatura encontrada', 'Esta conta do Google Play não tem uma assinatura do Avia Premium ativa.');
    else Alert.alert('Não deu certo', 'Não foi possível restaurar agora. Tente de novo daqui a pouco.');
  };

  const expira = formatarData(status.assinatura?.expiraEm);
  const cancelada = status.assinatura?.estado === 'SUBSCRIPTION_STATE_CANCELED';

  return (
    <ScrollView
      style={styles.container}
      // Espaço da barra de navegação do Android, para o botão Assinar ficar todo visível.
      contentContainerStyle={[styles.conteudo, { paddingBottom: 48 + insets.bottom }]}
    >
      <Text style={styles.estrela}>⭐</Text>
      <Text style={styles.titulo}>Avia Premium</Text>

      {mensagem && !status.premium && (
        <View style={styles.aviso}>
          <Text style={styles.avisoTexto}>{mensagem}</Text>
        </View>
      )}

      {ehVitalicio && (
        <View style={styles.cartaoStatus}>
          <Text style={styles.statusTitulo}>Premium vitalício 💙</Text>
          <Text style={styles.statusTexto}>
            Obrigado por estar com o Avia desde o começo! Você tem todos os recursos do Premium, para sempre, sem pagar nada a mais.
          </Text>
        </View>
      )}

      {temAssinatura && (
        <View style={styles.cartaoStatus}>
          <Text style={styles.statusTitulo}>Você é Avia Premium 💙</Text>
          <Text style={styles.statusTexto}>
            Plano {status.assinatura?.plano === 'anual' ? 'anual' : 'mensal'}
            {expira ? (cancelada ? `. Termina em ${expira}.` : `. Renova em ${expira}.`) : '.'}
          </Text>
          {Platform.OS === 'android' && (
            <Pressable style={styles.botaoSecundario} onPress={() => abrirGerenciarAssinatura()}>
              <Text style={styles.botaoSecundarioTexto}>Gerenciar assinatura</Text>
            </Pressable>
          )}
        </View>
      )}

      <Text style={styles.subtitulo}>{status.premium ? 'Tudo isto está liberado para você:' : 'Com o Premium você pode:'}</Text>
      <View style={styles.lista}>
        {BENEFICIOS.map((b) => (
          <View key={b.texto} style={styles.beneficio}>
            <Text style={styles.beneficioIcone}>{b.icone}</Text>
            <Text style={styles.beneficioTexto}>{b.texto}</Text>
          </View>
        ))}
      </View>
      {!status.premium && (
        <Text style={styles.nota}>Tarefas, lembretes, repetição, categorias e calendário continuam grátis, e a voz tem 3 lembretes por dia.</Text>
      )}

      {mostrarPlanos && !compraDisponivel && (
        <View style={styles.cartaoStatus}>
          <Text style={styles.statusTexto}>
            A assinatura é feita pelo app Android do Avia, no Google Play. Depois de assinar, é só entrar aqui com a mesma conta.
          </Text>
        </View>
      )}

      {mostrarPlanos && compraDisponivel && (
        <>
          {planos === null && <ActivityIndicator color={colors.marca} style={{ marginVertical: 24 }} />}
          {planos !== null && planos.length === 0 && (
            <Text style={styles.erro}>Não foi possível carregar os planos agora. Confira a internet e abra esta tela de novo.</Text>
          )}
          {planos !== null && planos.length > 0 && (
            <View style={styles.planos}>
              {[anual, mensal].filter(Boolean).map((p) => {
                const oferta = p as OfertaPlano;
                const ativo = oferta.plano === (ofertaEscolhida?.plano ?? escolhido);
                return (
                  <Pressable
                    key={oferta.plano}
                    style={[styles.plano, ativo && styles.planoAtivo]}
                    onPress={() => setEscolhido(oferta.plano)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: ativo }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.planoNome}>{oferta.plano === 'anual' ? 'Anual' : 'Mensal'}</Text>
                      <Text style={styles.planoPreco}>
                        {oferta.preco}
                        {oferta.plano === 'anual' ? ' por ano' : ' por mês'}
                      </Text>
                    </View>
                    {oferta.plano === 'anual' && economia !== null && economia > 0 && (
                      <View style={styles.selo}>
                        <Text style={styles.seloTexto}>Economize {economia}%</Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          )}

          {erroCompra && <Text style={styles.erro}>{erroCompra}</Text>}
          {situacaoCompra === 'pendente' && (
            <Text style={styles.nota}>Pagamento em processamento no Google Play. O Premium libera assim que for aprovado.</Text>
          )}

          <Pressable
            style={[styles.botaoPrimario, (ocupado || !ofertaEscolhida) && { opacity: 0.6 }]}
            disabled={ocupado || !ofertaEscolhida}
            onPress={() => ofertaEscolhida && assinar(ofertaEscolhida)}
          >
            {ocupado ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.botaoPrimarioTexto}>Assinar</Text>
            )}
          </Pressable>

          <Pressable style={styles.linkBotao} onPress={aoRestaurar} disabled={restaurando}>
            <Text style={styles.linkTexto}>{restaurando ? 'Procurando…' : 'Restaurar compra'}</Text>
          </Pressable>

          <Text style={styles.letraMiuda}>
            A assinatura renova sozinha até você cancelar. Cancele quando quiser no Google Play (Pagamentos e assinaturas). Ao
            cancelar, o Premium continua até o fim do período já pago, e nada do que você guardou é apagado.
          </Text>
          <Pressable onPress={() => Linking.openURL('https://edsavia.com.br/termos')}>
            <Text style={styles.linkTexto}>Termos de uso</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

function criarEstilos(colors: Paleta) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    conteudo: { padding: 24, paddingBottom: 48, alignItems: 'stretch', width: '100%', maxWidth: 520, alignSelf: 'center' },
    estrela: { fontSize: 44, textAlign: 'center' },
    titulo: { fontFamily: fonts.extraBold, fontSize: 28, color: colors.marca, textAlign: 'center', marginBottom: 16 },
    aviso: {
      backgroundColor: colors.prioritySoft,
      borderRadius: 12,
      padding: 14,
      marginBottom: 16,
    },
    avisoTexto: { fontFamily: fonts.bold, fontSize: 15, color: colors.textPrimary, textAlign: 'center' },
    cartaoStatus: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
      marginBottom: 20,
    },
    statusTitulo: { fontFamily: fonts.bold, fontSize: 17, color: colors.marca, marginBottom: 6 },
    statusTexto: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colors.textPrimary },
    subtitulo: { fontFamily: fonts.bold, fontSize: 15, color: colors.textPrimary, marginBottom: 10 },
    lista: { gap: 10, marginBottom: 12 },
    beneficio: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    beneficioIcone: { fontSize: 20, width: 28, textAlign: 'center' },
    beneficioTexto: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.textPrimary },
    nota: { fontFamily: fonts.regular, fontSize: 13, color: colors.textSecondary, marginBottom: 20, textAlign: 'center' },
    planos: { gap: 10, marginBottom: 16 },
    plano: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: 14,
      borderWidth: 2,
      borderColor: colors.border,
      padding: 16,
    },
    planoAtivo: { borderColor: colors.marca },
    planoNome: { fontFamily: fonts.bold, fontSize: 16, color: colors.textPrimary },
    planoPreco: { fontFamily: fonts.regular, fontSize: 14, color: colors.textSecondary, marginTop: 2 },
    selo: { backgroundColor: colors.done, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
    seloTexto: { fontFamily: fonts.bold, fontSize: 12, color: colors.white },
    erro: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger, textAlign: 'center', marginBottom: 12 },
    botaoPrimario: {
      backgroundColor: colors.marca,
      borderRadius: 12,
      paddingVertical: 15,
      alignItems: 'center',
    },
    botaoPrimarioTexto: { fontFamily: fonts.bold, fontSize: 16, color: colors.white },
    botaoSecundario: {
      marginTop: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.marca,
      paddingVertical: 10,
      alignItems: 'center',
    },
    botaoSecundarioTexto: { fontFamily: fonts.bold, fontSize: 14, color: colors.marca },
    linkBotao: { alignItems: 'center', paddingVertical: 14 },
    linkTexto: { fontFamily: fonts.medium, fontSize: 14, color: colors.marca, textAlign: 'center' },
    letraMiuda: {
      fontFamily: fonts.regular,
      fontSize: 12,
      lineHeight: 17,
      color: colors.textMuted,
      textAlign: 'center',
      marginBottom: 8,
    },
  });
}
