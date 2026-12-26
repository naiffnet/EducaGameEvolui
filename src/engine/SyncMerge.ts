/** Combina alterações feitas ao mesmo tempo em aparelhos diferentes. Funções puras. */

type Json = Record<string, unknown>;

/** Mesmo conteúdo, sem importar a ordem dos campos (o Postgres os reordena) */
export function sameJson(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b || Array.isArray(a) !== Array.isArray(b)) return false;
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].every(k => sameJson((a as Json)[k], (b as Json)[k]));
}

/** Contadores: ganhos simultâneos se somam (XP do professor + XP da aula que o aluno terminou) */
const ADDITIVE = new Set(['xp', 'level', 'strength', 'intelligence', 'dexterity', 'xpGainedToday', 'skillXp', 'otherXp', 'coins']);

const keyOf = (item: unknown) => {
  const id = typeof item === 'object' && item ? (item as Json).id : undefined;
  return typeof id === 'string' ? id : JSON.stringify(item);
};

function mergeLists(base: unknown[], mine: unknown[], theirs: unknown[]): unknown[] {
  const before = new Map(base.map(i => [keyOf(i), i]));
  const local = new Map(mine.map(i => [keyOf(i), i]));
  const remote = new Set(theirs.map(keyOf));
  const kept = theirs.filter(i => local.has(keyOf(i)) || !before.has(keyOf(i)))
    .map(i => (local.has(keyOf(i)) ? merge3(before.get(keyOf(i)), local.get(keyOf(i)), i) : i));
  return [...kept, ...mine.filter(i => !before.has(keyOf(i)) && !remote.has(keyOf(i)))];
}

/** Aplica sobre `theirs` (servidor) o que mudou de `base` para `mine` (aparelho). No mesmo campo, vale `mine`. */
export function merge3(base: unknown, mine: unknown, theirs: unknown, field = ''): unknown {
  if (sameJson(base, mine)) return theirs;
  if (sameJson(base, theirs)) return mine;
  if (typeof base === 'number' && typeof mine === 'number' && typeof theirs === 'number' && ADDITIVE.has(field)) return theirs + mine - base;
  if (Array.isArray(base) && Array.isArray(mine) && Array.isArray(theirs)) return mergeLists(base, mine, theirs);
  const all = [base, mine, theirs];
  if (all.every(v => typeof v === 'object' && v && !Array.isArray(v))) {
    const [b, m, t] = all as Json[];
    const out: Json = {};
    for (const k of new Set([...Object.keys(t), ...Object.keys(m)])) {
      const value = merge3(b[k], m[k], t[k], k);
      if (value !== undefined) out[k] = value;
    }
    return out;
  }
  return mine;
}
