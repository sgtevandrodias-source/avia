import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { API_URL } from '../sync/config';
import { obterTokenAtual } from '../auth/sessionToken';
import { useTheme } from '../theme/ThemeContext';
import type { Paleta } from '../theme/paletas';
import { fonts } from '../theme/typography';

// Última lista buscada, guardada em memória: na próxima vez que um campo de
// e-mail abrir, as sugestões aparecem na hora (e são atualizadas em seguida).
let cache: { token: string | null; emails: string[] } = { token: null, emails: [] };

async function buscarContatos(): Promise<string[]> {
  const token = obterTokenAtual();
  const resposta = await fetch(`${API_URL}/usuario/contatos`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!resposta.ok) throw new Error('falhou');
  const dados = await resposta.json();
  const emails = Array.isArray(dados?.emails) ? (dados.emails as unknown[]).filter((e): e is string => typeof e === 'string') : [];
  cache = { token, emails };
  return emails;
}

/**
 * Sugere os e-mails com quem esta conta já compartilhou ou para quem já
 * transferiu tarefas. Fica embaixo de um campo de e-mail; tocar numa
 * sugestão preenche o campo. Sem internet ou sem histórico, não aparece nada.
 */
export function SugestoesEmail({ valor, aoEscolher }: { valor: string; aoEscolher: (email: string) => void }) {
  const { colors } = useTheme();
  const styles = useMemo(() => criarEstilos(colors), [colors]);
  const [emails, setEmails] = useState<string[]>(() =>
    cache.token === obterTokenAtual() ? cache.emails : [],
  );

  useEffect(() => {
    let ativo = true;
    buscarContatos()
      .then((lista) => {
        if (ativo) setEmails(lista);
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, []);

  const termo = valor.trim().toLowerCase();
  const filtrados = emails.filter((e) => e.toLowerCase() !== termo && (!termo || e.toLowerCase().includes(termo)));
  if (filtrados.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.lista}
      style={styles.rolagem}
    >
      {filtrados.map((email) => (
        <Pressable
          key={email}
          style={styles.chip}
          onPress={() => aoEscolher(email)}
          accessibilityRole="button"
          accessibilityLabel={`Usar o e-mail ${email}`}
        >
          <Text style={styles.chipTexto}>🕘 {email}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

function criarEstilos(colors: Paleta) {
  return StyleSheet.create({
    rolagem: { marginTop: 8, flexGrow: 0 },
    lista: { gap: 8, paddingRight: 8 },
    chip: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      paddingHorizontal: 12,
      paddingVertical: 7,
    },
    chipTexto: { fontFamily: fonts.medium, fontSize: 13, color: colors.textPrimary },
  });
}
