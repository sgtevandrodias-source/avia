-- Correção da sincronização (05/12/2026) — ver src/sincronizacao.ts.
--
-- `sincronizado_em` = quando o SERVIDOR gravou a linha pela última vez. É
-- preenchido sozinho pelos gatilhos abaixo em qualquer INSERT/UPDATE (de
-- qualquer rota, inclusive da recorrência e da transferência). A busca
-- incremental (?since=) passa a usar esta coluna em vez de `atualizado_em`
-- (que vem do relógio do aparelho).
--
-- O preenchimento inicial com "agora" faz cada aparelho receber tudo de novo
-- UMA vez — isso conserta sozinho as diferenças que já existem entre
-- aparelhos. É seguro: o app só aplica o que for mais novo que a versão dele.
--
-- Só acrescenta colunas, índices e gatilhos; não altera nenhum dado do
-- usuário. Aplicar com `npx wrangler d1 migrations apply avia-db --remote`
-- ANTES de publicar o Worker.

ALTER TABLE items ADD COLUMN sincronizado_em TEXT;
ALTER TABLE categorias ADD COLUMN sincronizado_em TEXT;
ALTER TABLE pensamentos ADD COLUMN sincronizado_em TEXT;

UPDATE items SET sincronizado_em = strftime('%Y-%m-%dT%H:%M:%fZ', 'now');
UPDATE categorias SET sincronizado_em = strftime('%Y-%m-%dT%H:%M:%fZ', 'now');
UPDATE pensamentos SET sincronizado_em = strftime('%Y-%m-%dT%H:%M:%fZ', 'now');

CREATE INDEX IF NOT EXISTS idx_items_usuario_sincronizado ON items(usuario_id, sincronizado_em);
CREATE INDEX IF NOT EXISTS idx_categorias_usuario_sincronizado ON categorias(usuario_id, sincronizado_em);
CREATE INDEX IF NOT EXISTS idx_pensamentos_usuario_sincronizado ON pensamentos(usuario_id, sincronizado_em);

CREATE TRIGGER IF NOT EXISTS trg_items_sinc_ins AFTER INSERT ON items
BEGIN
  UPDATE items SET sincronizado_em = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE rowid = NEW.rowid;
END;
CREATE TRIGGER IF NOT EXISTS trg_items_sinc_upd AFTER UPDATE ON items
WHEN NEW.sincronizado_em IS OLD.sincronizado_em
BEGIN
  UPDATE items SET sincronizado_em = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE rowid = NEW.rowid;
END;

CREATE TRIGGER IF NOT EXISTS trg_categorias_sinc_ins AFTER INSERT ON categorias
BEGIN
  UPDATE categorias SET sincronizado_em = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE rowid = NEW.rowid;
END;
CREATE TRIGGER IF NOT EXISTS trg_categorias_sinc_upd AFTER UPDATE ON categorias
WHEN NEW.sincronizado_em IS OLD.sincronizado_em
BEGIN
  UPDATE categorias SET sincronizado_em = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE rowid = NEW.rowid;
END;

CREATE TRIGGER IF NOT EXISTS trg_pensamentos_sinc_ins AFTER INSERT ON pensamentos
BEGIN
  UPDATE pensamentos SET sincronizado_em = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE rowid = NEW.rowid;
END;
CREATE TRIGGER IF NOT EXISTS trg_pensamentos_sinc_upd AFTER UPDATE ON pensamentos
WHEN NEW.sincronizado_em IS OLD.sincronizado_em
BEGIN
  UPDATE pensamentos SET sincronizado_em = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE rowid = NEW.rowid;
END;
