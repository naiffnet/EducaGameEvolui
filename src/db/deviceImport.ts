import { itemsOf, ruleFor } from '../engine/AccessRules';
import { INITIAL_ANNOUNCEMENTS, INITIAL_INVOICES, INITIAL_SCHOOL_REPORTS, INITIAL_STUDENT_APPOINTMENTS } from './seedData';
import { SERVER_MODE } from './serverSync';
import { KEYS, readJson, writeJson } from './storage';

/**
 * Cursos, comunicados, financeiro e ouvidoria ficavam só em cada aparelho. Antes de o servidor assumir
 * essas coleções, o que havia aqui é guardado à parte, e a gestão decide se envia para a escola.
 */
const LABELS: Record<string, string> = {
  [KEYS.COURSES]: 'cursos', [KEYS.INVOICES]: 'cobranças', [KEYS.ANNOUNCEMENTS]: 'comunicados',
  [KEYS.SCHOOL_REPORTS]: 'relatos', [KEYS.STUDENT_APPOINTMENTS]: 'atendimentos',
};
const DONE = 'lms_device_kept';
const keptKey = (key: string) => `lms_kept:${key}`;

/** Exemplos que vêm com o app: não são dados da escola */
const examples = new Set([...INITIAL_ANNOUNCEMENTS, ...INITIAL_INVOICES, ...INITIAL_SCHOOL_REPORTS, ...INITIAL_STUDENT_APPOINTMENTS].map(i => i.id));

type Item = { id: string };

/** Uma vez por aparelho, antes da primeira sincronização */
export function keepDeviceData(serverMode = SERVER_MODE) {
  if (!serverMode || localStorage.getItem(DONE)) return;
  for (const key of Object.keys(LABELS)) {
    // Com base salva, a coleção já veio do servidor
    if (localStorage.getItem(`lms_sync_base:${key}`)) continue;
    try {
      const items = (JSON.parse(localStorage.getItem(key) ?? '[]') as Item[]).filter(i => !examples.has(i.id));
      if (items.length) localStorage.setItem(keptKey(key), JSON.stringify(items));
    } catch { /* dados ilegíveis: nada a guardar */ }
  }
  localStorage.setItem(DONE, '1');
}

/** O que está guardado neste aparelho e a escola ainda não tem */
function kept(): { key: string; label: string; items: Item[] }[] {
  return Object.entries(LABELS).map(([key, label]) => {
    const known = new Set(itemsOf(ruleFor(key)!, readJson<Item[]>(key, [])).map(i => (i as Item).id));
    const items = (JSON.parse(localStorage.getItem(keptKey(key)) ?? '[]') as Item[]).filter(i => !known.has(i.id));
    return { key, label, items };
  }).filter(k => k.items.length > 0);
}

export const describeKept = () => kept().map(k => `${k.label} (${k.items.length})`).join(', ');

export function importKept() {
  for (const { key, items } of kept()) writeJson(key, [...readJson<Item[]>(key, []), ...items]);
}

export function discardKept() {
  for (const key of Object.keys(LABELS)) localStorage.removeItem(keptKey(key));
}
