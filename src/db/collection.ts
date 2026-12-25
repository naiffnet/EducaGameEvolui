import { readJson, readJsonOr, writeJson } from './storage';

interface CollectionOptions<T> {
  /** Lista usada enquanto nada foi salvo */
  fallback?: T[];
  /** Dados ilegíveis contam como nada salvo (ver readJsonOr) */
  tolerant?: boolean;
}

/** Operações comuns de uma lista de registros com id, guardada numa chave. */
export function collection<T extends { id: string }>(key: string, { fallback, tolerant = false }: CollectionOptions<T> = {}) {
  const read = tolerant ? readJsonOr : readJson;
  const list = (): T[] => read(key, fallback ?? []);
  const save = (items: T[]) => writeJson(key, items);
  const insert = (item: T, at: 'start' | 'end' = 'end') => {
    const items = list();
    if (at === 'start') items.unshift(item);
    else items.push(item);
    save(items);
  };
  /** Troca o registro de mesmo id; se ele não existe, não faz nada e devolve false */
  const update = (item: T): boolean => {
    const items = list();
    const index = items.findIndex(i => i.id === item.id);
    if (index === -1) return false;
    items[index] = item;
    save(items);
    return true;
  };
  return {
    list,
    save,
    insert,
    update,
    upsert: (item: T, at: 'start' | 'end' = 'end') => { if (!update(item)) insert(item, at); },
    remove: (id: string) => save(list().filter(i => i.id !== id)),
  };
}
