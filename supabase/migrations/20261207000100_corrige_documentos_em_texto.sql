-- Conserta documentos gravados como texto JSON (string) em vez de objeto/lista, por causa de
-- uma versão inicial da função que mandava o documento duas vezes convertido. Sem efeito em
-- documentos já corretos.
update public.collections
set data = (data #>> '{}')::jsonb, version = version + 1, updated_at = now()
where jsonb_typeof(data) = 'string';
