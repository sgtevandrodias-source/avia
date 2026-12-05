-- Como a pessoa quer ser chamada na saudação do app ("Avia, <apelido>!").
-- Fica separado do `nome`, que é o que OUTRAS pessoas veem ao receber um
-- compartilhamento ou transferência — assim um apelido íntimo não vaza.
-- NULL = usa o primeiro nome, como sempre foi.
--
-- Só ACRESCENTA uma coluna (contas existentes não mudam). Aplicar com
-- `npx wrangler d1 migrations apply avia-db --remote` ANTES de publicar o Worker.
ALTER TABLE usuarios ADD COLUMN apelido TEXT;
