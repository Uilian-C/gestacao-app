-- 040: "O bebê nasceu".
--
-- Guarda o dia do nascimento (NULL = ainda esperando). Com ele, o Tumtum para
-- de contar semanas e de mandar os avisos da gestação, e o Hoje vira a chegada
-- do bebê. Nada é apagado, e o casal pode desfazer se marcou sem querer.
ALTER TABLE families ADD COLUMN IF NOT EXISTS born_on date;

SELECT 'ok' AS o_bebe_nasceu;
