-- Cada casal do seu jeito: como o bebê chama cada pessoa, a cor de cada uma e
-- como o bebê está chegando. Só acrescenta; quem já usa o app não muda nada
-- (vazio = "Mãe"/"Pai" e as cores de sempre).

ALTER TABLE family_members ADD COLUMN IF NOT EXISTS called VARCHAR(20);
ALTER TABLE family_members ADD COLUMN IF NOT EXISTS color  VARCHAR(12);

ALTER TABLE families ADD COLUMN IF NOT EXISTS journey VARCHAR(12) NOT NULL DEFAULT 'gestacao'
  CHECK (journey IN ('gestacao', 'solidaria', 'adocao'));
