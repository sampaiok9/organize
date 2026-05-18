-- Remover todas as restrições de ativos da tabela waitlist
UPDATE waitlist SET asset_restrictions = NULL;
