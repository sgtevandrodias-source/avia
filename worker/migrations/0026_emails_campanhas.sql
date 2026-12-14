-- E-mails de engajamento (14/12/2026). Só ACRESCENTA: nenhuma linha existente
-- é alterada. Ver src/campanhas.ts.

-- 1 = a pessoa pediu para não receber mais os e-mails de novidades (link
-- "sair da lista" ou o botão de descadastro do Gmail). Não afeta o e-mail de
-- boas-vindas, que só sai uma vez, ao criar a conta.
ALTER TABLE usuarios ADD COLUMN emails_avisos_off INTEGER NOT NULL DEFAULT 0;

-- Uma linha por e-mail de campanha enviado: garante que ninguém recebe a
-- mesma campanha duas vezes.
CREATE TABLE IF NOT EXISTS emails_campanhas (
  usuario_id TEXT NOT NULL,
  campanha TEXT NOT NULL,
  plano TEXT,                -- vitalicio, premium ou gratis, no momento do envio
  enviado_em TEXT NOT NULL,
  resend_id TEXT,            -- id devolvido pelo Resend (para conferir entregas)
  PRIMARY KEY (usuario_id, campanha)
);
