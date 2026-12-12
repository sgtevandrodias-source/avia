import React, { useMemo, useState } from 'react';
import { Image, KeyboardAvoidingView, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { createDrawerNavigator, DrawerContentScrollView } from '@react-navigation/drawer';
import type { DrawerContentComponentProps } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CapturaRapida } from '../components/CapturaRapida';
import { BarraSelecao } from '../components/BarraSelecao';
import { useTransferencias } from '../context/TransferenciasContext';
import { TopBar } from '../components/TopBar';
import { HojeScreen } from '../screens/HojeScreen';
import { AmanhaScreen } from '../screens/AmanhaScreen';
import { AtrasadosScreen } from '../screens/AtrasadosScreen';
import { CalendarioScreen } from '../screens/CalendarioScreen';
import { HistoricoScreen } from '../screens/HistoricoScreen';
import { CategoriasScreen } from '../screens/CategoriasScreen';
import { ItensDaCategoriaScreen } from '../screens/ItensDaCategoriaScreen';
import { CompartilhadosScreen } from '../screens/CompartilhadosScreen';
import { AliviaScreen } from '../screens/AliviaScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ItemDetailScreen } from '../screens/ItemDetailScreen';
import { ConfigurarCriptografiaScreen } from '../screens/ConfigurarCriptografiaScreen';
import { DesbloquearCriptografiaScreen } from '../screens/DesbloquearCriptografiaScreen';
import { ContasScreen } from '../screens/ContasScreen';
import { AdicionarContaScreen } from '../screens/AdicionarContaScreen';
import { ExcluirContaScreen } from '../screens/ExcluirContaScreen';
import { AssinaturaScreen } from '../screens/AssinaturaScreen';
import { ContaScreen } from '../screens/config/ContaScreen';
import { PreferenciasScreen } from '../screens/config/PreferenciasScreen';
import { SegurancaScreen } from '../screens/config/SegurancaScreen';
import { AgendaScreen } from '../screens/config/AgendaScreen';
import { SobreScreen } from '../screens/config/SobreScreen';
import { usePremium } from '../premium/PremiumContext';
import { CriptografiaAvisos } from '../components/CriptografiaAvisos';
import { Avatar } from '../components/Avatar';
import { useAuth } from '../auth/AuthContext';
import { useItems } from '../context/ItemsContext';
import { useCompartilhamentos } from '../context/CompartilhamentosContext';
import { useAlivia } from '../context/AliviaContext';
import { useTheme } from '../theme/ThemeContext';
import type { Paleta, PeriodoKey } from '../theme/paletas';
import { fonts } from '../theme/typography';
import { itensAtrasados } from '../utils/periodos';
import { useTecladoAberto } from '../utils/useTecladoAberto';

// Configuração do TopBar por rota do Drawer — usada pra renderizar UM único
// TopBar compartilhado (ver DrawerNavigator abaixo), já que ele agora
// precisa ficar ACIMA da CapturaRapida em toda tela (melhoria de UI pedida),
// e não mais dentro de cada tela individualmente. As cores de "hoje"/"amanhã"
// dependem do tema ativo — por isso essa config vira uma função chamada
// dentro do componente (useTheme() só pode ser lido lá), não mais um objeto
// fixo no escopo do módulo.
function configTopBar(
  corPorPeriodo: Record<PeriodoKey, string>,
): Record<string, { titulo: string; saudacao?: boolean; cor?: string; destaque?: boolean; semBusca?: boolean }> {
  return {
    Hoje: { titulo: 'Hoje', saudacao: true, cor: corPorPeriodo.hoje },
    Alivia: { titulo: 'Avia que alivia!', cor: corPorPeriodo.hoje, destaque: true, semBusca: true },
    Amanha: { titulo: 'Amanhã', cor: corPorPeriodo.amanha },
    Calendario: { titulo: 'Calendário' },
    Atrasados: { titulo: 'Atrasados' },
    Historico: { titulo: 'Feitos' },
    Categorias: { titulo: 'Categorias' },
    Compartilhados: { titulo: 'Compartilhados' },
    Config: { titulo: 'Configurações' },
  };
}

// Site de apresentação (pasta site/, projeto Pages "avia-site").
const URL_SITE_APRESENTACAO = 'https://edsavia.com.br';

const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

// Ordem exata pedida pro menu (item 4 do round de UI/UX). "15 dias" e "Mês"
// ficam sem entrada aqui — as telas continuam no código, só perderam o
// atalho direto de navegação.
const ITENS_MENU: { rota: string; label: string; icone: string }[] = [
  { rota: 'Hoje', label: 'Hoje', icone: '🔥' },
  { rota: 'Calendario', label: 'Calendário', icone: '📅' },
  { rota: 'Alivia', label: 'Avia que alivia!', icone: '🌿' },
  { rota: 'Amanha', label: 'Amanhã', icone: '➡️' },
  { rota: 'Atrasados', label: 'Atrasados', icone: '⏰' },
  { rota: 'Historico', label: 'Feitos', icone: '✅' },
  { rota: 'Categorias', label: 'Categorias', icone: '🏷️' },
  { rota: 'Compartilhados', label: 'Compartilhados', icone: '👥' },
  { rota: 'Config', label: 'Configurações', icone: '⚙️' },
];

function ConteudoDrawer(props: DrawerContentComponentProps) {
  const { colors, corPorPeriodo, corPorPeriodoSoft } = useTheme();
  const styles = useMemo(
    () => criarEstilos(colors, corPorPeriodo, corPorPeriodoSoft),
    [colors, corPorPeriodo, corPorPeriodoSoft],
  );
  const { usuario } = useAuth();
  const { itens } = useItems();
  const { recebidos } = useCompartilhamentos();
  const { quantidadeConvitesPendentes: convitesAlivia } = useAlivia();
  const { recebidas: transferenciasRecebidas } = useTransferencias();
  const { status: statusPremium } = usePremium();
  const quantidadeAtrasados = useMemo(() => itensAtrasados(itens).length, [itens]);
  const quantidadeConvitesPendentes = useMemo(
    () => recebidos.filter((c) => c.status === 'pendente').length,
    [recebidos],
  );
  const rotaAtiva = props.state.routeNames[props.state.index];
  const insets = useSafeAreaInsets();
  // Todo toque no menu fecha o menu: também ao tocar na tela em que já se está
  // e ao abrir uma tela por cima (Contas, Avia Premium), para ele não estar
  // aberto na volta.
  const irPara = (rota: string) => {
    props.navigation.closeDrawer();
    props.navigation.navigate(rota);
  };

  return (
    <View style={styles.drawerRaiz}>
    <DrawerContentScrollView {...props} style={styles.drawer} contentContainerStyle={styles.drawerConteudo}>
      {usuario && (
        // Ponto mais visível/frequente pra saber com que e-mail está logado
        // (o Drawer é aberto o tempo todo) — tocar abre a tela de contas,
        // ponto de entrada natural pra trocar ou adicionar outra conta.
        <Pressable style={styles.contaAtiva} onPress={() => irPara('Contas')}>
          <Avatar nome={usuario.nome} email={usuario.email} fotoUrl={usuario.fotoUrl} tamanho={40} />
          <View style={styles.contaAtivaInfo}>
            <Text style={styles.contaAtivaNome} numberOfLines={1}>
              {usuario.nome}
            </Text>
            <Text style={styles.contaAtivaEmail} numberOfLines={1}>
              {usuario.email}
            </Text>
            {/* Selo do Freemium: só depois da virada (antes, todo mundo é Premium e nada muda). */}
            {statusPremium.freemiumAtivo && (
              <Pressable
                style={[styles.seloPremium, !statusPremium.premium && styles.seloGratis]}
                onPress={() => irPara('Premium')}
                accessibilityRole="button"
              >
                <Text style={[styles.seloPremiumTexto, !statusPremium.premium && styles.seloGratisTexto]}>
                  {statusPremium.premium
                    ? statusPremium.motivo === 'vitalicio'
                      ? '⭐ Premium vitalício'
                      : '⭐ Premium'
                    : 'Grátis · Conheça o Premium'}
                </Text>
              </Pressable>
            )}
          </View>
        </Pressable>
      )}
      {ITENS_MENU.map((item) => {
        const ativo = item.rota === rotaAtiva;
        const quantidadeBadge =
          item.rota === 'Atrasados'
            ? quantidadeAtrasados
            : item.rota === 'Compartilhados'
              ? quantidadeConvitesPendentes
              : item.rota === 'Alivia'
                ? convitesAlivia
                : item.rota === 'Hoje'
                  ? transferenciasRecebidas.length
                  : 0;
        return (
          <Pressable
            key={item.rota}
            style={[styles.itemMenu, ativo && styles.itemMenuAtivo]}
            onPress={() => irPara(item.rota)}
          >
            <Text style={styles.itemIcone}>{item.icone}</Text>
            <Text style={[styles.itemLabel, ativo && styles.itemLabelAtivo]}>{item.label}</Text>
            {quantidadeBadge > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeTexto}>{quantidadeBadge}</Text>
              </View>
            )}
          </Pressable>
        );
      })}
      {statusPremium.freemiumAtivo && (
        <Pressable style={styles.itemMenu} onPress={() => irPara('Premium')}>
          <Text style={styles.itemIcone}>⭐</Text>
          <Text style={styles.itemLabel}>Avia Premium</Text>
        </Pressable>
      )}
    </DrawerContentScrollView>
    {Platform.OS === 'web' && (
      // Só na versão web (app.edsavia.com.br): faixa fixa no pé do menu, fora
      // da parte que rola, que volta para o site de apresentação em
      // edsavia.com.br. No app Android não aparece.
      <Pressable
        style={[styles.rodapeMenu, { paddingBottom: 14 + insets.bottom }]}
        onPress={() => Linking.openURL(URL_SITE_APRESENTACAO)}
        accessibilityRole="link"
        accessibilityLabel="Conheça o Avia: abre o site de apresentação"
      >
        <Image source={require('../../assets/icon.png')} style={styles.rodapeLogo} />
        <Text style={styles.rodapeTexto}>Conheça o Avia</Text>
      </Pressable>
    )}
    </View>
  );
}

function DrawerNavigator() {
  const { colors, corPorPeriodo } = useTheme();
  const insets = useSafeAreaInsets();
  const tecladoAberto = useTecladoAberto();
  // Rota ativa do Drawer, pra saber qual título/saudação o TopBar
  // compartilhado abaixo deve mostrar — ver screenListeners no
  // Drawer.Navigator. Começa em "Hoje" (rota inicial do drawer).
  const [rotaAtiva, setRotaAtiva] = useState('Hoje');
  const configuracoesTopBar = useMemo(() => configTopBar(corPorPeriodo), [corPorPeriodo]);
  const configTopo = configuracoesTopBar[rotaAtiva] ?? configuracoesTopBar.Hoje;
  const { modoSelecao } = useTransferencias();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* TopBar (☰ + título/saudação + busca) no topo e CapturaRapida fixa
          no rodapé (estilo campo de mensagem), uma única instância pra cada,
          compartilhada por toda tela do Drawer — nunca dentro de uma tela
          individual (antes cada aba de período montava a própria
          CapturaRapida, cada uma reagindo à mesma transcrição de voz/texto
          de forma independente e criando o mesmo item várias vezes). Como o
          TopBar está fora da árvore do Drawer, o botão de menu não usa
          useNavigation().openDrawer() (não teria acesso ao navegador do
          Drawer) — usa alternarDrawer(), que alcança o Drawer de fora via o ref
          do NavigationContainer (ver navigationRef.ts). */}
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.surface }}>
        <TopBar
          titulo={configTopo.titulo}
          saudacao={configTopo.saudacao}
          cor={configTopo.cor}
          destaque={configTopo.destaque}
          semBusca={configTopo.semBusca}
        />
        <CriptografiaAvisos />
      </SafeAreaView>
      {/* "padding" nos DOIS sistemas. No Android, o app roda de ponta a
          ponta (edge-to-edge, obrigatório nesta versão do Expo) e a janela
          NÃO encolhe quando o teclado abre — com behavior undefined (a
          recomendação genérica do Expo) o campo do rodapé ficava escondido
          atrás do teclado, confirmado num aparelho real. O "padding" mede
          quanto o teclado está realmente cobrindo este bloco, então num
          aparelho que ainda encolha a janela ele não empurra duas vezes.
          Como o campo do rodapé (CapturaRapida, ou o campo do "Avia que
          alivia!") é o último filho desse bloco em coluna, ele sobe junto
          com o teclado, e as telas (flex: 1) terminam sempre ACIMA dele —
          nenhuma lista fica escondida atrás do campo. Por isso as telas do
          Drawer não reservam mais a área segura de baixo (edges={[]}); quem
          reserva é o rodapé. */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <View style={{ flex: 1 }}>
          <Drawer.Navigator
            drawerContent={(props) => <ConteudoDrawer {...props} />}
            screenListeners={{
              state: (e: any) => {
                const state = e.data.state;
                const rota = state?.routes?.[state.index]?.name;
                if (rota) setRotaAtiva(rota);
              },
            }}
            screenOptions={{
              headerShown: false,
              drawerType: 'front',
              overlayColor: 'rgba(0,0,0,0.4)',
              swipeEnabled: true,
            }}
          >
            <Drawer.Screen name="Hoje" component={HojeScreen} />
            <Drawer.Screen name="Alivia" component={AliviaScreen} />
            <Drawer.Screen name="Amanha" component={AmanhaScreen} />
            <Drawer.Screen name="Calendario" component={CalendarioScreen} />
            <Drawer.Screen name="Atrasados" component={AtrasadosScreen} />
            <Drawer.Screen name="Historico" component={HistoricoScreen} />
            <Drawer.Screen name="Categorias" component={CategoriasScreen} />
            <Drawer.Screen name="Compartilhados" component={CompartilhadosScreen} />
            <Drawer.Screen name="Config" component={SettingsScreen} />
          </Drawer.Navigator>
        </View>
        {/* No "Avia que alivia!" o campo de TAREFAS some (a tela tem o próprio
            campo de registro no rodapé, ver AliviaScreen) — evita criar uma
            tarefa por engano quando a intenção era registrar um pensamento. */}
        {/* No modo de seleção (mover tarefas para outra conta), a barra de
            seleção ocupa o lugar do campo de nova tarefa. */}
        {modoSelecao ? (
          <View style={{ backgroundColor: colors.surface, paddingBottom: tecladoAberto ? 0 : insets.bottom }}>
            <BarraSelecao />
          </View>
        ) : (
          rotaAtiva !== 'Alivia' && (
            <View style={{ backgroundColor: colors.surface, paddingBottom: tecladoAberto ? 0 : insets.bottom }}>
              <CapturaRapida />
            </View>
          )
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

export function RootNavigator() {
  const { colors } = useTheme();
  return (
    <Stack.Navigator>
      <Stack.Screen name="Tabs" component={DrawerNavigator} options={{ headerShown: false }} />
      <Stack.Screen
        name="DetalheItem"
        component={ItemDetailScreen}
        options={{
          title: 'Detalhe',
          presentation: 'modal',
          headerStyle: { backgroundColor: colors.surface },
          headerTitleStyle: { fontFamily: fonts.bold },
        }}
      />
      <Stack.Screen
        name="ConfigurarCriptografia"
        component={ConfigurarCriptografiaScreen}
        options={{
          title: 'Criptografia',
          presentation: 'modal',
          headerStyle: { backgroundColor: colors.surface },
          headerTitleStyle: { fontFamily: fonts.bold },
        }}
      />
      <Stack.Screen
        name="DesbloquearCriptografia"
        component={DesbloquearCriptografiaScreen}
        options={{
          title: 'Desbloquear',
          presentation: 'modal',
          headerStyle: { backgroundColor: colors.surface },
          headerTitleStyle: { fontFamily: fonts.bold },
        }}
      />
      <Stack.Screen
        name="Contas"
        component={ContasScreen}
        options={{
          title: 'Contas',
          presentation: 'modal',
          headerStyle: { backgroundColor: colors.surface },
          headerTitleStyle: { fontFamily: fonts.bold },
        }}
      />
      <Stack.Screen
        name="AdicionarConta"
        component={AdicionarContaScreen}
        options={{
          title: 'Adicionar conta',
          presentation: 'modal',
          headerStyle: { backgroundColor: colors.surface },
          headerTitleStyle: { fontFamily: fonts.bold },
        }}
      />
      <Stack.Screen
        name="ExcluirConta"
        component={ExcluirContaScreen}
        options={{
          title: 'Excluir conta',
          presentation: 'modal',
          headerStyle: { backgroundColor: colors.surface },
          headerTitleStyle: { fontFamily: fonts.bold },
        }}
      />
      <Stack.Screen
        name="Premium"
        component={AssinaturaScreen}
        options={{
          title: 'Avia Premium',
          presentation: 'modal',
          headerStyle: { backgroundColor: colors.surface },
          headerTitleStyle: { fontFamily: fonts.bold },
        }}
      />
      {/* Subtelas de Configurações (12/12/2026): abrem por cima, com a seta de voltar. */}
      {(
        [
          ['ConfigConta', ContaScreen, 'Conta'],
          ['ConfigPreferencias', PreferenciasScreen, 'Preferências'],
          ['ConfigSeguranca', SegurancaScreen, 'Senhas e segurança'],
          ['ConfigAgenda', AgendaScreen, 'Agenda Google'],
          ['ConfigSobre', SobreScreen, 'Sobre'],
        ] as const
      ).map(([nome, componente, titulo]) => (
        <Stack.Screen
          key={nome}
          name={nome}
          component={componente}
          options={{
            title: titulo,
            headerStyle: { backgroundColor: colors.surface },
            headerTitleStyle: { fontFamily: fonts.bold },
            headerTintColor: colors.textPrimary,
          }}
        />
      ))}
      <Stack.Screen
        name="ItensDaCategoria"
        component={ItensDaCategoriaScreen}
        options={({ route }: any) => ({
          title: route.params?.categoriaNome ?? 'Categoria',
          headerStyle: { backgroundColor: colors.surface },
          headerTitleStyle: { fontFamily: fonts.bold },
        })}
      />
    </Stack.Navigator>
  );
}

function criarEstilos(
  colors: Paleta,
  corPorPeriodo: Record<PeriodoKey, string>,
  corPorPeriodoSoft: Record<PeriodoKey, string>,
) {
  return StyleSheet.create({
  drawerRaiz: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  drawer: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  rodapeMenu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 14,
    paddingHorizontal: 24,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  rodapeLogo: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  rodapeTexto: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.textPrimary,
  },
  drawerConteudo: {
    paddingTop: 24,
    paddingHorizontal: 12,
  },
  contaAtiva: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingBottom: 18,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  contaAtivaInfo: { flex: 1 },
  contaAtivaNome: { fontFamily: fonts.bold, fontSize: 15, color: colors.textPrimary },
  contaAtivaEmail: { fontFamily: fonts.regular, fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  seloPremium: {
    alignSelf: 'flex-start',
    marginTop: 6,
    backgroundColor: colors.marca,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  seloPremiumTexto: { fontFamily: fonts.bold, fontSize: 12, color: colors.white },
  seloGratis: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.marca },
  seloGratisTexto: { color: colors.marca },
  itemMenu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  itemMenuAtivo: {
    backgroundColor: corPorPeriodoSoft.hoje,
  },
  itemIcone: {
    fontSize: 20,
  },
  itemLabel: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.textPrimary,
  },
  itemLabelAtivo: {
    fontFamily: fonts.bold,
    color: corPorPeriodo.hoje,
  },
  badge: {
    backgroundColor: colors.danger,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  badgeTexto: {
    fontFamily: fonts.bold,
    fontSize: 11,
    color: colors.white,
  },
  });
}
