-- Freemium, etapa 2 (06/12/2026). Só ACRESCENTA: nenhuma linha existente é
-- alterada. Quem é Premium é calculado no servidor (ver src/premium.ts):
--   * antes da virada (segredo/variável FREEMIUM_DESDE vazio ou no futuro): todo mundo;
--   * vitalício: conta criada antes da virada, app instalado antes da virada
--     (data informada pelo app 1.5.0+) ou concessão manual (premium_vitalicio = 1);
--   * assinatura ativa, conferida com a API do Google Play.

-- Data em que o app foi instalado no aparelho (informada pelo app, uma vez só).
ALTER TABLE usuarios ADD COLUMN app_instalado_em TEXT;

-- Concessão manual de Premium vitalício (0 = não, 1 = sim). Padrão 0.
ALTER TABLE usuarios ADD COLUMN premium_vitalicio INTEGER NOT NULL DEFAULT 0;

-- Uma linha por compra de assinatura no Google Play. O purchase_token é a
-- chave: uma mesma compra só vale para UMA conta.
CREATE TABLE IF NOT EXISTS assinaturas (
  purchase_token TEXT PRIMARY KEY NOT NULL,
  usuario_id TEXT NOT NULL,
  produto_id TEXT,
  plano_base TEXT,
  estado TEXT NOT NULL,            -- subscriptionState do Google (ex.: SUBSCRIPTION_STATE_ACTIVE)
  expira_em TEXT,                  -- ISO, fim do período pago
  ativa INTEGER NOT NULL DEFAULT 0,
  reconhecida INTEGER NOT NULL DEFAULT 0, -- 1 = confirmada (acknowledge) no Google
  teste INTEGER NOT NULL DEFAULT 0,       -- 1 = compra de teste (conta de teste de licença)
  substituida_por TEXT,            -- token novo, quando a pessoa troca de plano ou assina de novo
  criado_em TEXT NOT NULL,
  conferida_em TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_assinaturas_usuario ON assinaturas(usuario_id);
