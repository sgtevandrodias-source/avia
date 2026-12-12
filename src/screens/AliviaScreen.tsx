import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  SectionList,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useRoute } from '@react-navigation/native';
import { format, isToday, isYesterday, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useAuth } from '../auth/AuthContext';
import { CampoPensamento } from '../components/CampoPensamento';
import { useAlivia } from '../context/AliviaContext';
import type { Pensamento, PensamentoEnviado, PensamentoRecebido } from '../alivia/tipos';
import { useTheme } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
import { fonts } from '../theme/typography';
import { avisar, confirmar } from '../utils/confirm';
import { useTecladoAberto } from '../utils/useTecladoAberto';
import { SugestoesEmail } from '../components/SugestoesEmail';
import { usePremium } from '../premium/PremiumContext';

// Abertura do "Avia que alivia!" (12/12/2026, pedido do Evandro): um bloco de
// notas que convida a escrever, com "Minhas notas" e "Compartilhadas" (por mim
// e comigo).
type Aba = 'meus' | 'compartilhadas';
type AbaCompartilhadas = 'porMim' | 'comigo';

/** Nota sem título ganha "Sem título – 12/12/2026" (data do dia em que foi escrita). */
function tituloPadrao(iso?: string): string {
  return `Sem título – ${format(iso ? parseISO(iso) : new Date(), 'dd/MM/yyyy')}`;
}

const LABEL_STATUS: Record<PensamentoEnviado['status'], string> = {
  pendente: 'aguardando',
  aceito: 'aceito',
  recusado: 'recusado',
};

// Sem acento e sem caixa, pra "ansiedade" achar "Ansiedade" (mesmo critério da busca de tarefas).
function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

function tituloDoDia(iso: string): string {
  const data = parseISO(iso);
  if (isToday(data)) return 'Hoje';
  if (isYesterday(data)) return 'Ontem';
  const texto = format(data, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function dataHora(iso: string): string {
  return format(parseISO(iso), "dd/MM/yyyy 'às' HH:mm");
}

/**
 * Texto pro menu de compartilhar do celular (WhatsApp, e-mail...), do mais
 * antigo pro mais recente, no formato de citação pedido:
 *
 *   *Título: A vingança*
 *   17/10/2026 às 19:08
 *   > "A vingança nunca é plena, mata a alma e envenena"
 *
 *   _Feito no Avia, por Fulano._
 *
 * No WhatsApp, *...* vira negrito, _..._ itálico e "> " no começo da linha
 * vira o bloco de citação; em outros apps (e-mail) aparece como texto comum,
 * ainda legível. Sem o emoji de calendário: em alguns Android ele aparece
 * como uma folhinha com outra data ("FEB 24"), o que confundia.
 */
function textoParaCompartilhar(pensamentos: Pensamento[], autor: string): string {
  const ordenados = [...pensamentos].sort((a, b) => a.registradoEm.localeCompare(b.registradoEm));
  const blocos = ordenados.map((p) => {
    const linhas: string[] = [];
    if (p.titulo.trim()) linhas.push(`*Título: ${p.titulo.trim()}*`);
    linhas.push(dataHora(p.registradoEm));
    // Cada linha do texto precisa do "> " pra citação não se partir no meio.
    const citacao = `"${p.texto.trim()}"`
      .split('\n')
      .map((linha) => `> ${linha}`)
      .join('\n');
    linhas.push(citacao);
    return linhas.join('\n');
  });
  const assinatura = autor ? `_Feito no Avia, por ${autor}._` : '_Feito no Avia._';
  return `${blocos.join('\n\n')}\n\n${assinatura}`;
}

/** Confirmação com o texto do botão sob medida (o confirmar() padrão usa "Confirmar" em vermelho). */
function confirmarAcao(titulo: string, mensagem: string, rotuloBotao: string, aoConfirmar: () => void): void {
  if (Platform.OS === 'web') {
    confirmar(titulo, mensagem, aoConfirmar);
    return;
  }
  Alert.alert(titulo, mensagem, [
    { text: 'Cancelar', style: 'cancel' },
    { text: rotuloBotao, onPress: aoConfirmar },
  ]);
}

export function AliviaScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const insets = useSafeAreaInsets();
  const tecladoAberto = useTecladoAberto();
  const route = useRoute<any>();
  const { usuario } = useAuth();
  const {
    pensamentos,
    enviados,
    recebidos,
    carregando,
    quantidadeConvitesPendentes,
    escritaBloqueada,
    recarregar,
    criar,
    editar,
    apagar,
    compartilharComUsuario,
    removerCompartilhamento,
  } = useAlivia();

  const [aba, setAba] = useState<Aba>('meus');
  const [abaCompartilhadas, setAbaCompartilhadas] = useState<AbaCompartilhadas>('porMim');
  const [pedidoDeFoco, setPedidoDeFoco] = useState(0);
  const [busca, setBusca] = useState('');
  const [titulo, setTitulo] = useState('');
  const [texto, setTexto] = useState('');
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [expandidoId, setExpandidoId] = useState<string | null>(null);
  const [selecionados, setSelecionados] = useState<Set<string> | null>(null);
  const [modalEmailAberto, setModalEmailAberto] = useState(false);
  const [atualizando, setAtualizando] = useState(false);
  const { exigirPremium } = usePremium();

  // Notificação de nota compartilhada abre direto em "Compartilhadas → Comigo".
  useEffect(() => {
    if (route.params?.aba === 'recebidos') {
      setAba('compartilhadas');
      setAbaCompartilhadas('comigo');
    }
  }, [route.params]);

  const enviadosPorPensamento = useMemo(() => {
    const mapa = new Map<string, PensamentoEnviado[]>();
    for (const e of enviados) {
      mapa.set(e.pensamentoId, [...(mapa.get(e.pensamentoId) ?? []), e]);
    }
    return mapa;
  }, [enviados]);

  const secoes = useMemo(() => {
    const termo = normalizar(busca.trim());
    const filtrados = termo
      ? pensamentos.filter(
          (p) => !p.bloqueado && (normalizar(p.titulo).includes(termo) || normalizar(p.texto).includes(termo)),
        )
      : pensamentos;
    const grupos = new Map<string, Pensamento[]>();
    for (const p of filtrados) {
      const dia = format(parseISO(p.registradoEm), 'yyyy-MM-dd');
      grupos.set(dia, [...(grupos.get(dia) ?? []), p]);
    }
    return [...grupos.values()].map((lista) => ({ title: tituloDoDia(lista[0].registradoEm), data: lista }));
  }, [pensamentos, busca]);

  // "Compartilhadas por mim": as minhas notas que alguém recebeu (ou ainda vai aceitar).
  const secoesPorMim = useMemo(() => {
    const grupos = new Map<string, Pensamento[]>();
    for (const p of pensamentos) {
      if (!enviadosPorPensamento.has(p.id)) continue;
      const dia = format(parseISO(p.registradoEm), 'yyyy-MM-dd');
      grupos.set(dia, [...(grupos.get(dia) ?? []), p]);
    }
    return [...grupos.values()].map((lista) => ({ title: tituloDoDia(lista[0].registradoEm), data: lista }));
  }, [pensamentos, enviadosPorPensamento]);

  const enviar = async () => {
    if (!exigirPremium('O "Avia que alivia!" é do Avia Premium. Suas notas continuam guardadas.')) return;
    const limpo = texto.trim();
    if (!limpo) return;
    const editado = editandoId ? pensamentos.find((p) => p.id === editandoId) : undefined;
    const tituloLimpo = titulo.trim() || tituloPadrao(editado?.registradoEm);
    setSalvando(true);
    try {
      if (editandoId) {
        await editar(editandoId, tituloLimpo, limpo);
        setEditandoId(null);
      } else {
        await criar(tituloLimpo, limpo);
      }
      setTitulo('');
      setTexto('');
    } catch (erro) {
      avisar('Não foi possível salvar', erro instanceof Error ? erro.message : 'Tente de novo.');
    } finally {
      setSalvando(false);
    }
  };

  const comecarEdicao = (p: Pensamento) => {
    setEditandoId(p.id);
    setTitulo(p.titulo);
    setTexto(p.texto);
    setExpandidoId(null);
  };

  const cancelarEdicao = () => {
    setEditandoId(null);
    setTitulo('');
    setTexto('');
  };

  const pedirApagar = (p: Pensamento) => {
    const compartilhado = (enviadosPorPensamento.get(p.id)?.length ?? 0) > 0;
    confirmar(
      'Apagar nota?',
      compartilhado
        ? 'Ele também deixa de aparecer para quem você compartilhou. Não dá pra desfazer.'
        : 'Não dá pra desfazer.',
      async () => {
        try {
          await apagar(p.id);
          if (editandoId === p.id) cancelarEdicao();
        } catch {
          avisar('Não foi possível apagar', 'Verifique sua conexão e tente de novo.');
        }
      },
    );
  };

  const alternarSelecao = (id: string) => {
    setSelecionados((atual) => {
      const novo = new Set(atual ?? []);
      if (novo.has(id)) novo.delete(id);
      else novo.add(id);
      return novo;
    });
  };

  const iniciarSelecao = (id: string) => {
    if (!exigirPremium('O "Avia que alivia!" é do Avia Premium. Suas notas continuam guardadas.')) return;
    setExpandidoId(null);
    setSelecionados(new Set([id]));
  };

  const pensamentosSelecionados = useMemo(
    () => pensamentos.filter((p) => selecionados?.has(p.id)),
    [pensamentos, selecionados],
  );

  const compartilharPeloCelular = async () => {
    const mensagem = textoParaCompartilhar(pensamentosSelecionados, usuario?.nome?.trim() ?? '');
    try {
      if (Platform.OS === 'web') {
        const nav = globalThis.navigator as Navigator | undefined;
        if (nav?.share) {
          await nav.share({ text: mensagem });
        } else {
          await Clipboard.setStringAsync(mensagem);
          avisar('Texto copiado', 'Cole onde quiser enviar (WhatsApp, e-mail...).');
        }
      } else {
        await Share.share({ message: mensagem });
      }
      setSelecionados(null);
    } catch {
      // Pessoa fechou o menu de compartilhar sem escolher nada — nada a fazer.
    }
  };

  const compartilharComEmail = (email: string) => {
    const quantidade = pensamentosSelecionados.length;
    const oQue = quantidade === 1 ? 'Esta nota será visível' : `Estas ${quantidade} notas serão visíveis`;
    confirmarAcao(
      'Compartilhar?',
      `${oQue} para ${email}.\n\n` +
        'A pessoa precisa aceitar e só pode ler — não pode editar. Você pode desfazer quando quiser.\n\n' +
        'A cópia compartilhada fica guardada no servidor do Avia sem a criptografia ponta a ponta, ' +
        'como já acontece com os compromissos compartilhados.',
      'Compartilhar',
      async () => {
        try {
          await compartilharComUsuario(email, pensamentosSelecionados);
          setModalEmailAberto(false);
          setSelecionados(null);
          avisar('Pronto!', `Enviado para ${email}. A nota aparece pra pessoa assim que ela aceitar.`);
        } catch (erro) {
          avisar('Não foi possível compartilhar', erro instanceof Error ? erro.message : 'Tente de novo.');
        }
      },
    );
  };

  const desfazerCompartilhamento = (e: PensamentoEnviado) => {
    confirmarAcao(
      'Desfazer compartilhamento?',
      `${e.destinatarioNome} deixa de ver esta nota.`,
      'Desfazer',
      async () => {
        try {
          await removerCompartilhamento(e.id);
        } catch {
          avisar('Não foi possível desfazer', 'Verifique sua conexão e tente de novo.');
        }
      },
    );
  };

  const atualizar = async () => {
    setAtualizando(true);
    await recarregar();
    setAtualizando(false);
  };

  const emSelecao = selecionados != null;
  const paddingRodape = tecladoAberto ? 0 : insets.bottom;

  // Em "Compartilhadas por mim" o cartão só mostra com quem foi compartilhado
  // (e deixa desfazer); editar, apagar e compartilhar ficam em "Minhas notas".
  const renderPensamento = ({ item }: { item: Pensamento }, somenteCompartilhamentos = false) => {
    const compartilhamentos = enviadosPorPensamento.get(item.id) ?? [];
    const selecionado = selecionados?.has(item.id) ?? false;
    const expandido = expandidoId === item.id && !emSelecao && !somenteCompartilhamentos;
    return (
      <Pressable
        style={[styles.card, selecionado && styles.cardSelecionado]}
        onPress={() => {
          if (item.bloqueado || somenteCompartilhamentos) return;
          if (emSelecao) alternarSelecao(item.id);
          else setExpandidoId(expandido ? null : item.id);
        }}
        onLongPress={() => !item.bloqueado && !emSelecao && !somenteCompartilhamentos && iniciarSelecao(item.id)}
      >
        <View style={styles.cardTopo}>
          {emSelecao && (
            <Ionicons
              name={selecionado ? 'checkbox' : 'square-outline'}
              size={20}
              color={selecionado ? colors.marca : colors.textMuted}
            />
          )}
          <Text style={styles.cardHora}>{format(parseISO(item.registradoEm), 'HH:mm')}</Text>
          {item.atualizadoEm !== item.registradoEm && <Text style={styles.cardEditado}>· editado</Text>}
        </View>
        {!item.bloqueado && (
          <Text style={[styles.cardTitulo, !item.titulo && styles.cardSemTitulo]}>{item.titulo || 'Sem título'}</Text>
        )}
        <Text style={[styles.cardTexto, item.bloqueado && styles.cardTextoBloqueado]}>
          {item.bloqueado ? '🔒 Nota protegida — desbloqueie a criptografia em Configurações para ler.' : item.texto}
        </Text>
        {compartilhamentos.map((e) => (
          <View key={e.id} style={styles.chipCompartilhado}>
            <Text style={styles.chipCompartilhadoTexto} numberOfLines={1}>
              👤 {e.destinatarioNome} · {LABEL_STATUS[e.status]}
            </Text>
            <Pressable
              onPress={() => desfazerCompartilhamento(e)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`Desfazer compartilhamento com ${e.destinatarioNome}`}
            >
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          </View>
        ))}
        {expandido && (
          <View style={styles.cardAcoes}>
            <Pressable style={styles.acao} onPress={() => comecarEdicao(item)}>
              <Ionicons name="create-outline" size={16} color={colors.textPrimary} />
              <Text style={styles.acaoTexto}>Editar</Text>
            </Pressable>
            <Pressable style={styles.acao} onPress={() => iniciarSelecao(item.id)}>
              <Ionicons name="share-social-outline" size={16} color={colors.textPrimary} />
              <Text style={styles.acaoTexto}>Compartilhar</Text>
            </Pressable>
            <Pressable style={styles.acao} onPress={() => pedirApagar(item)}>
              <Ionicons name="trash-outline" size={16} color={colors.danger} />
              <Text style={[styles.acaoTexto, { color: colors.danger }]}>Apagar</Text>
            </Pressable>
          </View>
        )}
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <View style={styles.abas}>
        <Pressable style={[styles.aba, aba === 'meus' && styles.abaAtiva]} onPress={() => setAba('meus')}>
          <Text style={[styles.abaTexto, aba === 'meus' && styles.abaTextoAtivo]}>📝 Minhas notas</Text>
        </Pressable>
        <Pressable
          style={[styles.aba, aba === 'compartilhadas' && styles.abaAtiva]}
          onPress={() => {
            setSelecionados(null);
            setAba('compartilhadas');
          }}
        >
          <Text style={[styles.abaTexto, aba === 'compartilhadas' && styles.abaTextoAtivo]} numberOfLines={1}>
            👥 Compartilhadas
          </Text>
          {quantidadeConvitesPendentes > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeTexto}>{quantidadeConvitesPendentes}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {aba === 'meus' ? (
        <>
          <View style={styles.buscaLinha}>
            <Ionicons name="search" size={16} color={colors.textMuted} />
            <TextInput
              style={styles.buscaInput}
              placeholder="Buscar nas minhas notas..."
              placeholderTextColor={colors.textMuted}
              value={busca}
              onChangeText={setBusca}
            />
            {busca.length > 0 && (
              <Pressable onPress={() => setBusca('')} hitSlop={8} accessibilityLabel="Limpar busca">
                <Ionicons name="close" size={16} color={colors.textMuted} />
              </Pressable>
            )}
          </View>
          <SectionList
            sections={secoes}
            keyExtractor={(p) => p.id}
            contentContainerStyle={styles.lista}
            keyboardShouldPersistTaps="handled"
            stickySectionHeadersEnabled={false}
            onRefresh={atualizar}
            refreshing={atualizando}
            renderSectionHeader={({ section }) => <Text style={styles.secaoTitulo}>{section.title}</Text>}
            renderItem={(info) => renderPensamento(info)}
            ListHeaderComponent={
              // Convite para escrever: sempre no alto de "Minhas notas" (fora da busca).
              !busca && !emSelecao && !escritaBloqueada && pensamentos.length > 0 ? (
                <Pressable
                  style={styles.convite}
                  onPress={() => setPedidoDeFoco((n) => n + 1)}
                  accessibilityRole="button"
                  accessibilityLabel="Escrever uma nova nota"
                >
                  <Ionicons name="create-outline" size={18} color={colors.marca} />
                  <Text style={styles.conviteTexto}>Escrever uma nova nota...</Text>
                </Pressable>
              ) : null
            }
            ListEmptyComponent={
              carregando ? (
                <ActivityIndicator style={{ marginTop: 40 }} color={colors.marca} />
              ) : busca ? (
                <View style={styles.vazio}>
                  <Text style={styles.vazioTitulo}>Nada encontrado.</Text>
                </View>
              ) : (
                <View style={styles.bloco}>
                  <Text style={styles.blocoIcone}>📓</Text>
                  <Text style={styles.vazioTitulo}>Seu bloco de notas 🌿</Text>
                  <Text style={styles.vazioTexto}>
                    Um espaço só seu para escrever o que está sentindo ou pensando. Escreva ou fale, com ou sem
                    título. Suas notas são privadas — só você vê, a não ser que decida compartilhar.
                  </Text>
                  {!escritaBloqueada && (
                    <Pressable
                      style={styles.blocoBotao}
                      onPress={() => setPedidoDeFoco((n) => n + 1)}
                      accessibilityRole="button"
                    >
                      <Ionicons name="create-outline" size={18} color={colors.white} />
                      <Text style={styles.blocoBotaoTexto}>Escrever minha primeira nota</Text>
                    </Pressable>
                  )}
                </View>
              )
            }
          />
          <View style={{ backgroundColor: colors.surface, paddingBottom: paddingRodape }}>
            {emSelecao ? (
              <View style={styles.barraSelecao}>
                <Text style={styles.barraSelecaoTexto}>
                  {pensamentosSelecionados.length} selecionada{pensamentosSelecionados.length === 1 ? '' : 's'}
                </Text>
                <View style={styles.barraSelecaoBotoes}>
                  <Pressable style={styles.botaoSecundario} onPress={() => setSelecionados(null)}>
                    <Text style={styles.botaoSecundarioTexto}>Cancelar</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.botaoPrimario, pensamentosSelecionados.length === 0 && styles.botaoDesabilitado]}
                    disabled={pensamentosSelecionados.length === 0}
                    onPress={compartilharPeloCelular}
                  >
                    <Ionicons name="phone-portrait-outline" size={15} color={colors.white} />
                    <Text style={styles.botaoPrimarioTexto}>Pelo celular</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.botaoPrimario, pensamentosSelecionados.length === 0 && styles.botaoDesabilitado]}
                    disabled={pensamentosSelecionados.length === 0}
                    onPress={() => setModalEmailAberto(true)}
                  >
                    <Ionicons name="person-outline" size={15} color={colors.white} />
                    <Text style={styles.botaoPrimarioTexto}>Usuário Avia</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <CampoPensamento
                titulo={titulo}
                onChangeTitulo={setTitulo}
                texto={texto}
                onChangeTexto={setTexto}
                onEnviar={enviar}
                editando={editandoId != null}
                onCancelarEdicao={cancelarEdicao}
                desabilitado={escritaBloqueada}
                salvando={salvando}
                pedidoDeFoco={pedidoDeFoco}
              />
            )}
          </View>
        </>
      ) : (
        <>
          <View style={styles.subAbas}>
            <Pressable
              style={[styles.subAba, abaCompartilhadas === 'porMim' && styles.subAbaAtiva]}
              onPress={() => setAbaCompartilhadas('porMim')}
            >
              <Text style={[styles.subAbaTexto, abaCompartilhadas === 'porMim' && styles.subAbaTextoAtivo]}>
                Por mim
              </Text>
            </Pressable>
            <Pressable
              style={[styles.subAba, abaCompartilhadas === 'comigo' && styles.subAbaAtiva]}
              onPress={() => setAbaCompartilhadas('comigo')}
            >
              <Text style={[styles.subAbaTexto, abaCompartilhadas === 'comigo' && styles.subAbaTextoAtivo]}>
                Comigo{quantidadeConvitesPendentes > 0 ? ` (${quantidadeConvitesPendentes})` : ''}
              </Text>
            </Pressable>
          </View>
          {abaCompartilhadas === 'porMim' ? (
            <SectionList
              sections={secoesPorMim}
              keyExtractor={(p) => p.id}
              contentContainerStyle={[styles.lista, { paddingBottom: 24 + paddingRodape }]}
              stickySectionHeadersEnabled={false}
              onRefresh={atualizar}
              refreshing={atualizando}
              renderSectionHeader={({ section }) => <Text style={styles.secaoTitulo}>{section.title}</Text>}
              renderItem={(info) => renderPensamento(info, true)}
              ListEmptyComponent={
                carregando ? (
                  <ActivityIndicator style={{ marginTop: 40 }} color={colors.marca} />
                ) : (
                  <View style={styles.vazio}>
                    <Text style={styles.vazioTexto}>
                      Você ainda não compartilhou nenhuma nota. Em &quot;Minhas notas&quot;, toque numa nota e escolha
                      &quot;Compartilhar&quot;.
                    </Text>
                  </View>
                )
              }
            />
          ) : (
            <ListaRecebidos
              recebidos={recebidos}
              carregando={carregando}
              paddingRodape={paddingRodape}
              onAtualizar={atualizar}
              atualizando={atualizando}
            />
          )}
        </>
      )}

      <ModalEmail
        visivel={modalEmailAberto}
        quantidade={pensamentosSelecionados.length}
        onFechar={() => setModalEmailAberto(false)}
        onContinuar={compartilharComEmail}
      />
    </SafeAreaView>
  );
}

function ModalEmail({
  visivel,
  quantidade,
  onFechar,
  onContinuar,
}: {
  visivel: boolean;
  quantidade: number;
  onFechar: () => void;
  onContinuar: (email: string) => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const [email, setEmail] = useState('');
  const valido = /^\S+@\S+\.\S+$/.test(email.trim());

  useEffect(() => {
    if (visivel) setEmail('');
  }, [visivel]);

  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={onFechar}>
      <View style={styles.modalFundo}>
        <View style={styles.modalCaixa}>
          <Text style={styles.modalTitulo}>Compartilhar com usuário do Avia</Text>
          <Text style={styles.modalTexto}>
            {quantidade === 1 ? '1 nota selecionada.' : `${quantidade} notas selecionadas.`} Digite o e-mail da
            conta Avia da pessoa (ex.: sua psicóloga).
          </Text>
          <TextInput
            style={styles.modalInput}
            placeholder="email@exemplo.com"
            placeholderTextColor={colors.textMuted}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus
          />
          <SugestoesEmail valor={email} aoEscolher={setEmail} />
          <View style={styles.modalBotoes}>
            <Pressable style={styles.botaoSecundario} onPress={onFechar}>
              <Text style={styles.botaoSecundarioTexto}>Cancelar</Text>
            </Pressable>
            <Pressable
              style={[styles.botaoPrimario, !valido && styles.botaoDesabilitado]}
              disabled={!valido}
              onPress={() => onContinuar(email.trim())}
            >
              <Text style={styles.botaoPrimarioTexto}>Continuar</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function ListaRecebidos({
  recebidos,
  carregando,
  paddingRodape,
  onAtualizar,
  atualizando,
}: {
  recebidos: PensamentoRecebido[];
  carregando: boolean;
  paddingRodape: number;
  onAtualizar: () => void;
  atualizando: boolean;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const { responder, removerCompartilhamento } = useAlivia();
  const { exigirPremium } = usePremium();
  const [respondendoId, setRespondendoId] = useState<string | null>(null);

  const pendentes = recebidos.filter((r) => r.status === 'pendente');
  const aceitos = recebidos.filter((r) => r.status === 'aceito');
  const secoes = [
    ...(pendentes.length ? [{ title: 'Aguardando sua resposta', data: pendentes }] : []),
    ...(aceitos.length ? [{ title: 'Notas compartilhadas com você', data: aceitos }] : []),
  ];

  const tratarResposta = async (id: string, aceitar: boolean) => {
    setRespondendoId(id);
    try {
      await responder(id, aceitar);
    } catch {
      avisar('Não foi possível responder', 'Verifique sua conexão e tente de novo.');
    } finally {
      setRespondendoId(null);
    }
  };

  const pedirRemover = (r: PensamentoRecebido) => {
    confirmar('Remover da sua lista?', `Você deixa de ver esta nota de ${r.criadorNome}.`, async () => {
      try {
        await removerCompartilhamento(r.id);
      } catch {
        avisar('Não foi possível remover', 'Verifique sua conexão e tente de novo.');
      }
    });
  };

  return (
    <SectionList
      sections={secoes}
      keyExtractor={(r) => r.id}
      contentContainerStyle={[styles.lista, { paddingBottom: 24 + paddingRodape }]}
      stickySectionHeadersEnabled={false}
      onRefresh={onAtualizar}
      refreshing={atualizando}
      renderSectionHeader={({ section }) => <Text style={styles.secaoTitulo}>{section.title}</Text>}
      renderItem={({ item }) =>
        item.status === 'pendente' ? (
          <View style={styles.card}>
            <Text style={styles.cardTexto}>
              <Text style={styles.negrito}>{item.criadorNome}</Text> quer compartilhar com você uma nota de{' '}
              {dataHora(item.registradoEm)}.
            </Text>
            <Text style={styles.cardDica}>Você só poderá ler. O texto aparece depois que você aceitar.</Text>
            {respondendoId === item.id ? (
              <ActivityIndicator style={{ marginTop: 10 }} color={colors.marca} />
            ) : (
              <View style={styles.cardAcoes}>
                <Pressable style={styles.botaoSecundario} onPress={() => tratarResposta(item.id, false)}>
                  <Text style={styles.botaoSecundarioTexto}>Recusar</Text>
                </Pressable>
                <Pressable style={[styles.botaoPrimario, { backgroundColor: colors.done }]} onPress={() => exigirPremium('Assine o Premium para receber.') && tratarResposta(item.id, true)}>
                  <Text style={styles.botaoPrimarioTexto}>Aceitar</Text>
                </Pressable>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.card}>
            <View style={styles.cardTopo}>
              <Text style={styles.cardDe}>De {item.criadorNome}</Text>
              <Text style={styles.cardHora}>· {dataHora(item.registradoEm)}</Text>
              <View style={{ flex: 1 }} />
              <Pressable onPress={() => pedirRemover(item)} hitSlop={8} accessibilityLabel="Remover da minha lista">
                <Ionicons name="close" size={16} color={colors.textMuted} />
              </Pressable>
            </View>
            {!!item.titulo && <Text style={styles.cardTitulo}>{item.titulo}</Text>}
            <Text style={styles.cardTexto}>{item.texto}</Text>
          </View>
        )
      }
      ListEmptyComponent={
        carregando ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={colors.marca} />
        ) : (
          <View style={styles.vazio}>
            <Text style={styles.vazioTexto}>Ninguém compartilhou notas com você ainda.</Text>
          </View>
        )
      }
    />
  );
}

function criarEstilos(colors: Paleta) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    abas: {
      flexDirection: 'row',
      gap: 8,
      paddingHorizontal: 16,
      paddingTop: 12,
    },
    aba: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 9,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    abaAtiva: { borderColor: colors.marca, backgroundColor: colors.marca },
    subAbas: {
      flexDirection: 'row',
      alignSelf: 'center',
      marginTop: 12,
      padding: 3,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    subAba: { paddingHorizontal: 18, paddingVertical: 6, borderRadius: 999 },
    subAbaAtiva: { backgroundColor: colors.background },
    subAbaTexto: { fontFamily: fonts.medium, fontSize: 13, color: colors.textSecondary },
    subAbaTextoAtivo: { fontFamily: fonts.bold, color: colors.marca },
    convite: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 12,
      paddingHorizontal: 14,
      paddingVertical: 14,
      borderRadius: 14,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: colors.marca,
      backgroundColor: colors.surface,
    },
    conviteTexto: { fontFamily: fonts.medium, fontSize: 15, color: colors.textMuted },
    bloco: {
      marginTop: 24,
      paddingVertical: 28,
      paddingHorizontal: 20,
      alignItems: 'center',
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    blocoIcone: { fontSize: 44, marginBottom: 8 },
    blocoBotao: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 18,
      paddingHorizontal: 18,
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: colors.marca,
    },
    blocoBotaoTexto: { fontFamily: fonts.bold, fontSize: 14, color: colors.white },
    abaTexto: { fontFamily: fonts.medium, fontSize: 13, color: colors.textSecondary },
    abaTextoAtivo: { fontFamily: fonts.bold, color: colors.white },
    // No canto da aba (fora do fluxo do texto) — senão "Compartilhados
    // comigo" quebrava em duas linhas em telas estreitas.
    badge: {
      position: 'absolute',
      top: -6,
      right: -4,
      backgroundColor: colors.danger,
      borderRadius: 9,
      minWidth: 18,
      height: 18,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    badgeTexto: { fontFamily: fonts.bold, fontSize: 10, color: colors.white },
    buscaLinha: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginHorizontal: 16,
      marginTop: 12,
      paddingHorizontal: 12,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    buscaInput: {
      flex: 1,
      fontFamily: fonts.regular,
      fontSize: 14,
      paddingVertical: 9,
      color: colors.textPrimary,
    },
    lista: { paddingHorizontal: 16, paddingBottom: 24 },
    secaoTitulo: {
      fontFamily: fonts.bold,
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 16,
      marginBottom: 8,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 14,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.border,
      // Margem colorida à esquerda, como a de um caderno.
      borderLeftWidth: 4,
      borderLeftColor: colors.marca,
    },
    cardSelecionado: { borderColor: colors.marca, borderWidth: 2 },
    cardTopo: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
    cardHora: { fontFamily: fonts.medium, fontSize: 12, color: colors.textMuted },
    cardEditado: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted },
    cardDe: { fontFamily: fonts.bold, fontSize: 12, color: colors.marca },
    cardTitulo: { fontFamily: fonts.bold, fontSize: 16, color: colors.textPrimary, marginBottom: 4 },
    cardSemTitulo: { fontFamily: fonts.medium, fontStyle: 'italic', color: colors.textMuted, fontSize: 14 },
    cardTexto: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21, color: colors.textPrimary },
    cardTextoBloqueado: { color: colors.textMuted, fontSize: 13 },
    cardDica: { fontFamily: fonts.regular, fontSize: 12, color: colors.textSecondary, marginTop: 6 },
    negrito: { fontFamily: fonts.bold },
    chipCompartilhado: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      alignSelf: 'flex-start',
      marginTop: 8,
      paddingLeft: 10,
      paddingRight: 6,
      paddingVertical: 4,
      borderRadius: 10,
      backgroundColor: colors.background,
    },
    chipCompartilhadoTexto: { fontFamily: fonts.medium, fontSize: 12, color: colors.textSecondary, flexShrink: 1 },
    cardAcoes: { flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' },
    acao: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
      backgroundColor: colors.background,
    },
    acaoTexto: { fontFamily: fonts.medium, fontSize: 13, color: colors.textPrimary },
    vazio: { paddingTop: 48, paddingHorizontal: 24, alignItems: 'center' },
    vazioTitulo: { fontFamily: fonts.bold, fontSize: 16, color: colors.textPrimary, marginBottom: 6 },
    vazioTexto: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
    barraSelecao: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderTopWidth: 1,
      borderColor: colors.border,
      gap: 8,
    },
    barraSelecaoTexto: { fontFamily: fonts.medium, fontSize: 13, color: colors.textSecondary },
    barraSelecaoBotoes: { flexDirection: 'row', gap: 8 },
    botaoSecundario: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    botaoSecundarioTexto: { fontFamily: fonts.medium, fontSize: 13, color: colors.textSecondary },
    botaoPrimario: {
      flex: 1,
      flexDirection: 'row',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: colors.marca,
      alignItems: 'center',
      justifyContent: 'center',
    },
    botaoPrimarioTexto: { fontFamily: fonts.bold, fontSize: 13, color: colors.white },
    botaoDesabilitado: { opacity: 0.4 },
    modalFundo: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.45)',
      justifyContent: 'center',
      padding: 24,
    },
    modalCaixa: { backgroundColor: colors.surface, borderRadius: 16, padding: 18, gap: 12 },
    modalTitulo: { fontFamily: fonts.bold, fontSize: 17, color: colors.textPrimary },
    modalTexto: { fontFamily: fonts.regular, fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
    modalInput: {
      fontFamily: fonts.regular,
      fontSize: 15,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      color: colors.textPrimary,
      backgroundColor: colors.background,
    },
    modalBotoes: { flexDirection: 'row', gap: 8 },
  });
}
