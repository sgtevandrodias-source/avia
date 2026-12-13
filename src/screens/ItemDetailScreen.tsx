import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format, parse } from 'date-fns';
import { useNavigation, useRoute } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuth } from '../auth/AuthContext';
import { useItems } from '../context/ItemsContext';
import { useCategorias } from '../context/CategoriasContext';
import { useCompartilhamentos } from '../context/CompartilhamentosContext';
import { itemDeCompartilhamento } from '../utils/compartilhamentos';
import { campoOuBloqueado, tituloOuNotasBloqueados } from '../crypto/itemCriptografia';
import { SeletorHora } from '../components/SeletorHora';
import { useTheme } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
import { fonts } from '../theme/typography';
import {
  NOTAS_TAMANHO_MAXIMO,
  PRESETS_LEMBRETE,
  type Categoria,
  type CategoriaItem,
  type Item,
  type NovoItem,
  type Recorrencia,
  type TipoHorario,
} from '../types/item';
import { avisar, confirmar } from '../utils/confirm';
import { SugestoesEmail } from '../components/SugestoesEmail';
import { usePremium } from '../premium/PremiumContext';

const TIPOS_HORARIO: { valor: TipoHorario; label: string }[] = [
  { valor: 'nenhum', label: 'Sem horário' },
  { valor: 'compromisso', label: 'Compromisso' },
  { valor: 'prazo', label: 'Prazo' },
  { valor: 'dia_todo', label: 'O dia todo' },
];

const RECORRENCIAS: { valor: Recorrencia; label: string }[] = [
  { valor: 'nenhuma', label: 'Não repete' },
  { valor: 'diaria', label: 'Diária' },
  { valor: 'semanal', label: 'Semanal' },
  { valor: 'mensal', label: 'Mensal' },
  { valor: 'anual', label: 'Anual' },
];

// Aviso de "compartilhar tira o item da criptografia ponta-a-ponta" — uma
// vez só por sessão do app (não precisa persistir em disco, ver Fase 9.1).
let avisoCriptografiaCompartilhamentoMostrado = false;

function ChipCategoria({
  cat,
  selecionada,
  onPress,
}: {
  cat: CategoriaItem;
  selecionada: boolean;
  onPress: (id: string) => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  return (
    <Pressable
      style={[styles.chip, selecionada && { backgroundColor: cat.cor }]}
      onPress={() => onPress(cat.id)}
    >
      <Text style={[styles.chipTexto, selecionada && styles.chipTextoAtivo]}>
        {cat.icone} {cat.nome}
      </Text>
    </Pressable>
  );
}

/**
 * Item vindo de um compartilhamento aceito (ver utils/compartilhamentos.ts)
 * não vem de useItems() — a tela de origem (ItemCard/PeriodoScreen/
 * CalendarioScreen) manda o Item inteiro via route.params porque não tem
 * como essa tela buscar por id. Só quem criou o item de verdade edita; aqui
 * só dá pra ver os campos e remover da própria agenda.
 */
function ItemCompartilhadoDetalhe({ item: itemAoAbrir }: { item: Item }) {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const navigation = useNavigation<any>();
  const { removerCompartilhamento, recebidos } = useCompartilhamentos();
  // Mostra sempre a versão mais nova: se quem compartilhou editar ou marcar
  // como feito com esta tela aberta, ela se atualiza sozinha.
  const vivo = recebidos.find((c) => c.id === itemAoAbrir.compartilhamentoId);
  const item = vivo ? itemDeCompartilhamento(vivo) : itemAoAbrir;

  const dataFormatada = format(parse(item.data, 'yyyy-MM-dd', new Date()), 'dd/MM/yyyy');
  const horario =
    item.tipoHorario === 'compromisso'
      ? item.horaCompromisso
      : item.tipoHorario === 'prazo'
        ? item.horaLimite
        : item.tipoHorario === 'dia_todo'
          ? 'Dia todo'
          : null;

  const remover = () => {
    confirmar(
      'Remover da minha agenda',
      `Isso não afeta o compromisso de ${item.compartilhadoPorNome}. Remover mesmo assim?`,
      async () => {
        await removerCompartilhamento(item.compartilhamentoId!);
        navigation.goBack();
      },
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.avisoCompartilhado}>
          👥 Compartilhado por {item.compartilhadoPorNome} — só quem criou pode editar.
        </Text>

        <Text style={styles.label}>Título</Text>
        <Text style={styles.textoSomenteLeitura}>{item.titulo}</Text>

        <Text style={styles.label}>Data</Text>
        <Text style={styles.textoSomenteLeitura}>{dataFormatada}</Text>

        {horario && (
          <>
            <Text style={styles.label}>Horário</Text>
            <Text style={styles.textoSomenteLeitura}>{horario}</Text>
          </>
        )}

        <Text style={styles.label}>Categoria</Text>
        <Text style={styles.textoSomenteLeitura}>
          {item.categoriaIconeCompartilhado} {item.categoriaNomeCompartilhado}
        </Text>

        {item.status === 'feito' && (
          <>
            <Text style={styles.label}>Situação</Text>
            <Text style={styles.textoSomenteLeitura}>✅ Feito</Text>
          </>
        )}

        {item.notas && (
          <>
            <Text style={styles.label}>Notas de {item.compartilhadoPorNome}</Text>
            <Text style={styles.textoSomenteLeitura}>{item.notas}</Text>
          </>
        )}

        <Pressable style={styles.botaoExcluir} onPress={remover}>
          <Text style={styles.botaoExcluirTexto}>Remover da minha agenda</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

// Despachante puro (sem hooks próprios) — decide qual variante renderizar
// sem violar a regra dos hooks: um item compartilhado e um item normal são
// componentes DIFERENTES, cada um com seus próprios hooks, então trocar de
// um pro outro é só um mount/unmount comum do React, nunca uma chamada de
// hook pulada dentro do mesmo componente.
export function ItemDetailScreen() {
  const route = useRoute<any>();
  const itemCompartilhado: Item | undefined = route.params?.itemCompartilhado;
  if (itemCompartilhado) {
    return <ItemCompartilhadoDetalhe item={itemCompartilhado} />;
  }
  return <ItemFormularioDetalhe />;
}

function ItemFormularioDetalhe() {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { itens, adicionarItem, editarItem, removerItem } = useItems();
  const { categorias } = useCategorias();
  const { enviados, compartilharItem } = useCompartilhamentos();
  const { criptografiaConfigurada } = useAuth();

  const itemExistente: Item | undefined = route.params?.itemId
    ? itens.find((i) => i.id === route.params.itemId)
    : undefined;
  const rascunho: NovoItem | undefined = route.params?.rascunho;
  const ehNovo = !itemExistente;

  const compartilhamentoDoItem = itemExistente
    ? enviados.find((c) => c.itemId === itemExistente.id)
    : undefined;
  const [modalCompartilharVisivel, setModalCompartilharVisivel] = useState(false);
  const [emailCompartilhar, setEmailCompartilhar] = useState('');
  const [compartilhando, setCompartilhando] = useState(false);

  const base = itemExistente ?? {
    ...rascunho,
    id: '',
    status: 'pendente' as const,
    criadoEm: '',
    concluidoEm: null,
  };

  const bloqueado = !ehNovo && tituloOuNotasBloqueados(itemExistente as Item);
  const [titulo, setTitulo] = useState(campoOuBloqueado(base.titulo ?? '') ?? '');
  const [dataTexto, setDataTexto] = useState(
    base.data ? format(parse(base.data, 'yyyy-MM-dd', new Date()), 'dd/MM/yyyy') : '',
  );
  const [tipoHorario, setTipoHorario] = useState<TipoHorario>(base.tipoHorario ?? 'nenhum');
  const [horaCompromisso, setHoraCompromisso] = useState(base.horaCompromisso ?? '');
  const [horaLimite, setHoraLimite] = useState(base.horaLimite ?? '');
  const [categoria, setCategoria] = useState<Categoria>(base.categoria ?? 'outro');
  const [recorrencia, setRecorrencia] = useState<Recorrencia>(base.recorrencia ?? 'nenhuma');
  const [lembreteOffsetMinutos, setLembreteOffsetMinutos] = useState(base.lembreteOffsetMinutos ?? 0);
  const [notas, setNotas] = useState(campoOuBloqueado(base.notas ?? '') ?? '');
  const [status, setStatus] = useState(base.status ?? 'pendente');
  const [prioridade, setPrioridade] = useState(base.prioridade ?? false);
  const [mostrarCalendario, setMostrarCalendario] = useState(false);
  const [seletorHoraAberto, setSeletorHoraAberto] = useState<'compromisso' | 'prazo' | null>(null);

  const salvar = async () => {
    // Aparelho bloqueado (sem a DEK): titulo/notas exibidos são só o
    // placeholder "🔒 Conteúdo bloqueado", não o texto de verdade — salvar o
    // que está na tela sobrescreveria o item cifrado com esse placeholder
    // (ou, pior, com texto novo em texto puro, já que sem DEK não tem como
    // cifrar). Por isso os dois campos ficam intocados nesse caso; só os
    // campos estruturados abaixo (data, categoria, status, etc.) são salvos.
    if (!bloqueado && !titulo.trim()) {
      avisar('Título vazio', 'Escreva um título antes de salvar.');
      return;
    }
    const dataParseada = parse(dataTexto, 'dd/MM/yyyy', new Date());
    if (isNaN(dataParseada.getTime())) {
      avisar('Data inválida', 'Use o formato dd/MM/yyyy.');
      return;
    }

    const dadosComuns = {
      titulo: bloqueado ? (itemExistente as Item).titulo : titulo.trim(),
      data: format(dataParseada, 'yyyy-MM-dd'),
      tipoHorario,
      horaCompromisso: tipoHorario === 'compromisso' ? horaCompromisso || null : null,
      horaLimite: tipoHorario === 'prazo' ? horaLimite || null : null,
      categoria,
      recorrencia,
      lembreteOffsetMinutos,
      notas: bloqueado ? (itemExistente as Item).notas : notas.trim() ? notas.trim() : null,
      prioridade,
    };

    if (ehNovo) {
      await adicionarItem({
        textoOriginal: rascunho?.textoOriginal ?? titulo.trim(),
        ...dadosComuns,
      });
    } else {
      await editarItem({
        ...(itemExistente as Item),
        ...dadosComuns,
        status,
        concluidoEm: status === 'feito' ? (itemExistente!.concluidoEm ?? new Date().toISOString()) : null,
      });
    }
    navigation.goBack();
  };

  const excluir = () => {
    if (!itemExistente) return;
    confirmar('Excluir item', 'Tem certeza que deseja excluir este item?', async () => {
      await removerItem(itemExistente.id);
      navigation.goBack();
    });
  };

  const { exigirPremium } = usePremium();
  const abrirModalCompartilhar = () => {
    if (!exigirPremium('Compartilhar compromissos é do Avia Premium.')) return;
    if (criptografiaConfigurada && !avisoCriptografiaCompartilhamentoMostrado) {
      confirmar(
        'Compartilhar item protegido',
        'Este item está protegido por criptografia. Ao compartilhar, o título e as notas deixam de ser ponta-a-ponta: tanto a pessoa quanto o servidor do Avia poderão lê-los. Continuar?',
        () => {
          avisoCriptografiaCompartilhamentoMostrado = true;
          setEmailCompartilhar('');
          setModalCompartilharVisivel(true);
        },
      );
      return;
    }
    setEmailCompartilhar('');
    setModalCompartilharVisivel(true);
  };

  const enviarCompartilhamento = async () => {
    if (!itemExistente || !emailCompartilhar.trim()) return;
    setCompartilhando(true);
    try {
      await compartilharItem(itemExistente, emailCompartilhar.trim());
      setModalCompartilharVisivel(false);
      avisar('Convite enviado', `A pessoa vai ver o convite assim que aceitar.`);
    } catch (e) {
      avisar('Não foi possível compartilhar', e instanceof Error ? e.message : 'Tente de novo em alguns instantes.');
    } finally {
      setCompartilhando(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.label}>Título</Text>
          <TextInput
            style={styles.input}
            value={titulo}
            onChangeText={setTitulo}
            placeholder="Título"
            editable={!bloqueado}
          />
          {bloqueado && (
            <Text style={styles.avisoBloqueado}>
              Desbloqueie a criptografia em Configurações pra ver e editar o título e as notas deste item.
            </Text>
          )}

          <Text style={styles.label}>Data</Text>
          {Platform.OS === 'web' ? (
            <TextInput
              style={styles.input}
              value={dataTexto}
              onChangeText={setDataTexto}
              placeholder="dd/MM/yyyy"
              keyboardType="numbers-and-punctuation"
            />
          ) : (
            <Pressable style={styles.input} onPress={() => setMostrarCalendario(true)}>
              <Text style={styles.inputTexto}>{dataTexto || 'Selecionar data'}</Text>
            </Pressable>
          )}
          {mostrarCalendario && (
            <DateTimePicker
              value={
                dataTexto && !isNaN(parse(dataTexto, 'dd/MM/yyyy', new Date()).getTime())
                  ? parse(dataTexto, 'dd/MM/yyyy', new Date())
                  : new Date()
              }
              mode="date"
              display="calendar"
              onChange={(_evento, dataSelecionada) => {
                setMostrarCalendario(false);
                if (dataSelecionada) setDataTexto(format(dataSelecionada, 'dd/MM/yyyy'));
              }}
            />
          )}

          <Text style={styles.label}>Horário</Text>
          <View style={styles.linhaChips}>
            {TIPOS_HORARIO.map((tipo) => (
              <Pressable
                key={tipo.valor}
                style={[styles.chip, tipoHorario === tipo.valor && styles.chipAtivo]}
                onPress={() => {
                  setTipoHorario(tipo.valor);
                  // Item novo com horário específico: sugere 30 min de lembrete,
                  // mas só se o usuário ainda não tiver ajustado esse valor na mão.
                  if (ehNovo && lembreteOffsetMinutos === 0 && (tipo.valor === 'compromisso' || tipo.valor === 'prazo')) {
                    setLembreteOffsetMinutos(30);
                  }
                }}
              >
                <Text style={[styles.chipTexto, tipoHorario === tipo.valor && styles.chipTextoAtivo]}>
                  {tipo.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {tipoHorario === 'compromisso' && (
            <>
              <Text style={styles.label}>Hora do compromisso</Text>
              <Pressable style={styles.input} onPress={() => setSeletorHoraAberto('compromisso')}>
                <Text style={styles.inputTexto}>{horaCompromisso || 'Selecionar horário'}</Text>
              </Pressable>
            </>
          )}
          {tipoHorario === 'prazo' && (
            <>
              <Text style={styles.label}>Hora limite</Text>
              <Pressable style={styles.input} onPress={() => setSeletorHoraAberto('prazo')}>
                <Text style={styles.inputTexto}>{horaLimite || 'Selecionar horário'}</Text>
              </Pressable>
            </>
          )}
          <SeletorHora
            visivel={seletorHoraAberto === 'compromisso'}
            valorAtual={horaCompromisso}
            onSelecionar={setHoraCompromisso}
            onFechar={() => setSeletorHoraAberto(null)}
          />
          <SeletorHora
            visivel={seletorHoraAberto === 'prazo'}
            valorAtual={horaLimite}
            onSelecionar={setHoraLimite}
            onFechar={() => setSeletorHoraAberto(null)}
          />

          <Text style={styles.label}>Categoria</Text>
          {categorias.length > 6 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.linhaChipsRolavel}>
              {categorias.map((cat) => (
                <ChipCategoria key={cat.id} cat={cat} selecionada={categoria === cat.id} onPress={setCategoria} />
              ))}
            </ScrollView>
          ) : (
            <View style={styles.linhaChips}>
              {categorias.map((cat) => (
                <ChipCategoria key={cat.id} cat={cat} selecionada={categoria === cat.id} onPress={setCategoria} />
              ))}
            </View>
          )}

          <Text style={styles.label}>Recorrência</Text>
          <View style={styles.linhaChips}>
            {RECORRENCIAS.map((rec) => (
              <Pressable
                key={rec.valor}
                style={[styles.chip, recorrencia === rec.valor && styles.chipAtivo]}
                onPress={() => setRecorrencia(rec.valor)}
              >
                <Text style={[styles.chipTexto, recorrencia === rec.valor && styles.chipTextoAtivo]}>
                  {rec.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Lembrar</Text>
          <View style={styles.linhaChips}>
            {PRESETS_LEMBRETE.map((preset) => (
              <Pressable
                key={preset.minutos}
                style={[styles.chip, lembreteOffsetMinutos === preset.minutos && styles.chipAtivo]}
                onPress={() => setLembreteOffsetMinutos(preset.minutos)}
              >
                <Text
                  style={[styles.chipTexto, lembreteOffsetMinutos === preset.minutos && styles.chipTextoAtivo]}
                >
                  {preset.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.linhaLabelComContador}>
            <Text style={styles.labelSemMargem}>Notas</Text>
            <Text style={styles.contador}>
              {notas.length}/{NOTAS_TAMANHO_MAXIMO}
            </Text>
          </View>
          <TextInput
            style={[styles.input, styles.inputNotas]}
            value={notas}
            onChangeText={setNotas}
            placeholder="Alguma anotação sobre esse item..."
            placeholderTextColor={colors.textMuted}
            maxLength={NOTAS_TAMANHO_MAXIMO}
            multiline
            textAlignVertical="top"
            editable={!bloqueado}
          />

          <View style={styles.linhaChips}>
            {/* Tarefa feita não mostra prioridade (ver ItemCard). O valor fica
                guardado e volta se a tarefa for desmarcada. */}
            {status !== 'feito' && (
              <Pressable
                style={[styles.chip, styles.chipStatus, prioridade && styles.chipPrioridade]}
                onPress={() => setPrioridade((atual) => !atual)}
              >
                <Text style={styles.chipTexto}>⭐ Prioridade</Text>
              </Pressable>
            )}

            {!ehNovo && (
              <Pressable
                style={[styles.chip, status === 'feito' && styles.chipConcluido, styles.chipStatus]}
                onPress={() => setStatus(status === 'feito' ? 'pendente' : 'feito')}
              >
                <Text style={[styles.chipTexto, status === 'feito' && styles.chipTextoAtivo]}>
                  {status === 'feito' ? '✓ Concluído' : 'Marcar como feito'}
                </Text>
              </Pressable>
            )}
          </View>

          <Pressable style={styles.botaoSalvar} onPress={salvar}>
            <Text style={styles.botaoSalvarTexto}>Salvar</Text>
          </Pressable>

          {!ehNovo && (
            <Pressable style={styles.botaoCompartilhar} onPress={abrirModalCompartilhar}>
              <Text style={styles.botaoCompartilharTexto}>
                {compartilhamentoDoItem ? 'Atualizar compartilhamento' : '🔗 Compartilhar'}
              </Text>
            </Pressable>
          )}

          {!ehNovo && (
            <Pressable style={styles.botaoExcluir} onPress={excluir}>
              <Text style={styles.botaoExcluirTexto}>Excluir item</Text>
            </Pressable>
          )}
        </ScrollView>
      </SafeAreaView>

      <Modal
        visible={modalCompartilharVisivel}
        transparent
        animationType="fade"
        onRequestClose={() => setModalCompartilharVisivel(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitulo}>
              {compartilhamentoDoItem ? 'Atualizar compartilhamento' : 'Compartilhar item'}
            </Text>
            {compartilhamentoDoItem && (
              <Text style={styles.modalTexto}>
                Já compartilhado com {compartilhamentoDoItem.destinatarioNome} ({compartilhamentoDoItem.status}) —
                digite o e-mail de novo pra atualizar com os dados atuais.
              </Text>
            )}
            <TextInput
              style={styles.input}
              value={emailCompartilhar}
              onChangeText={setEmailCompartilhar}
              placeholder="E-mail da pessoa"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <SugestoesEmail valor={emailCompartilhar} aoEscolher={setEmailCompartilhar} />
            <Pressable
              style={styles.botaoSalvar}
              onPress={enviarCompartilhamento}
              disabled={compartilhando || !emailCompartilhar.trim()}
            >
              {compartilhando ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.botaoSalvarTexto}>Enviar convite</Text>
              )}
            </Pressable>
            <Pressable
              style={styles.botaoCancelarModal}
              onPress={() => setModalCompartilharVisivel(false)}
              disabled={compartilhando}
            >
              <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function criarEstilos(colors: Paleta) {
  return StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 16, paddingBottom: 40 },
  label: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 16,
    marginBottom: 6,
  },
  input: {
    fontFamily: fonts.regular,
    fontSize: 15,
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textPrimary,
  },
  inputTexto: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.textPrimary,
  },
  inputNotas: {
    minHeight: 90,
    maxHeight: 160,
  },
  linhaLabelComContador: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 16,
    marginBottom: 6,
  },
  labelSemMargem: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  contador: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  avisoBloqueado: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 6,
  },
  avisoCompartilhado: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textSecondary,
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textoSomenteLeitura: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  linhaChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  linhaChipsRolavel: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipAtivo: { backgroundColor: colors.urgentHoje, borderColor: colors.urgentHoje },
  chipConcluido: { backgroundColor: colors.done, borderColor: colors.done },
  chipPrioridade: { backgroundColor: colors.prioritySoft, borderColor: colors.priority },
  chipStatus: { marginTop: 20, alignSelf: 'flex-start' },
  chipTexto: { fontFamily: fonts.medium, fontSize: 13, color: colors.textPrimary },
  chipTextoAtivo: { color: colors.white },
  botaoSalvar: {
    marginTop: 28,
    backgroundColor: colors.urgentHoje,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  botaoSalvarTexto: { fontFamily: fonts.bold, fontSize: 15, color: colors.white },
  botaoExcluir: { marginTop: 14, alignItems: 'center', paddingVertical: 10 },
  botaoExcluirTexto: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
  botaoCompartilhar: {
    marginTop: 14,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  botaoCompartilharTexto: { fontFamily: fonts.bold, fontSize: 14, color: colors.textPrimary },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 24,
  },
  modal: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
  },
  modalTitulo: {
    fontFamily: fonts.extraBold,
    fontSize: 17,
    color: colors.textPrimary,
    marginBottom: 10,
  },
  modalTexto: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
    marginBottom: 12,
  },
  botaoCancelarModal: { marginTop: 10, alignItems: 'center', paddingVertical: 8 },
  botaoCancelarModalTexto: { fontFamily: fonts.medium, fontSize: 13, color: colors.textSecondary },
  });
}
