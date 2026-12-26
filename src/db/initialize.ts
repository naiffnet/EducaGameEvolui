import type { RpgCharacter, User } from '../types';
import { SYNCED_KEYS } from '../engine/AccessRules';
import { createDefaultDailyProgress } from '../engine/EvolutionEngine';
import {
  INITIAL_ANNOUNCEMENTS, INITIAL_ATTENDANCE, INITIAL_AUDIT_LOGS, INITIAL_BOSS_FIGHTS, INITIAL_CONFIG, INITIAL_COURSES,
  INITIAL_DIRECT_MESSAGES, INITIAL_GUARDIAN_LINKS, INITIAL_INVENTORY_ITEMS, INITIAL_INVOICES, INITIAL_MISSIONS,
  INITIAL_SCHOOL_REPORTS, INITIAL_SEASONS, INITIAL_SKILL_NODES, INITIAL_STUDENT_APPOINTMENTS, INITIAL_TRAINING_QUESTIONS, INITIAL_USERS,
} from './seedData';
import { SERVER_MODE, store } from './serverSync';
import { KEYS, readJson, writeJson } from './storage';

/**
 * Dados iniciais de cada coleção, gravados quando ela ainda não existe. A sessão fica de fora: sem
 * sessão salva, o app abre na tela de login e nunca entra direto numa conta.
 */
const SEEDS: [key: string, seed: unknown][] = [
  [KEYS.COURSES, INITIAL_COURSES],
  [KEYS.LOGS, INITIAL_AUDIT_LOGS],
  [KEYS.CONFIG, INITIAL_CONFIG],
  [KEYS.ACADEMIC_RECORDS, []],
  [KEYS.ATTENDANCE, INITIAL_ATTENDANCE],
  [KEYS.MISSIONS, INITIAL_MISSIONS],
  [KEYS.MISSION_SUBMISSIONS, []],
  [KEYS.HERO_JOURNAL, []],
  [KEYS.TRAINING_QUESTIONS, INITIAL_TRAINING_QUESTIONS],
  [KEYS.TRAINING_RECORDS, []],
  [KEYS.OBSERVATIONS, []],
  [KEYS.GUILDS, []],
  [KEYS.SEASONS, INITIAL_SEASONS],
  [KEYS.GUARDIAN_LINKS, INITIAL_GUARDIAN_LINKS],
  [KEYS.INVOICES, INITIAL_INVOICES],
  [KEYS.ANNOUNCEMENTS, INITIAL_ANNOUNCEMENTS],
  [KEYS.DIRECT_MESSAGES, INITIAL_DIRECT_MESSAGES],
  [KEYS.SKILL_NODES, INITIAL_SKILL_NODES],
  [KEYS.INVENTORY_ITEMS, INITIAL_INVENTORY_ITEMS],
  [KEYS.BOSS_FIGHTS, INITIAL_BOSS_FIGHTS],
  [KEYS.STUDENT_APPOINTMENTS, INITIAL_STUDENT_APPOINTMENTS],
  [KEYS.SCHOOL_REPORTS, INITIAL_SCHOOL_REPORTS],
];

/** Grava a semente do que falta; com `forceReset`, volta tudo ao estado inicial. */
export function initializeDB(forceReset = false) {
  if (!SERVER_MODE) seedUsers(forceReset);
  for (const [key, seed] of SEEDS) {
    // No modo servidor, as coleções protegidas vêm do servidor (serverSync.pullAll), nunca da semente
    if (SERVER_MODE && SYNCED_KEYS.has(key)) continue;
    if (forceReset || !store.getItem(key)) writeJson(key, seed);
  }
  if (forceReset) {
    // Sem chave salva, a leitura usa o catálogo e as avaliações iniciais
    store.removeItem(KEYS.SUBJECT_SKILLS);
    store.removeItem(KEYS.SKILL_ASSESSMENTS);
  }
}

/**
 * Contas da semente que ainda não existem no navegador entram na lista salva. Contas antigas sem senha
 * não recebem uma senha padrão conhecida: a secretaria define a senha em Gestão de Usuários (ver
 * AuthUtils.verifyPassword).
 */
function seedUsers(forceReset: boolean) {
  if (forceReset || !store.getItem(KEYS.USERS)) {
    writeJson(KEYS.USERS, INITIAL_USERS);
    return;
  }
  try {
    const stored = readJson<User[]>(KEYS.USERS, []);
    const ids = new Set(stored.map(u => u.id));
    const missing = INITIAL_USERS.filter(u => !ids.has(u.id));
    if (missing.length) writeJson(KEYS.USERS, [...stored, ...missing]);
  } catch {
    writeJson(KEYS.USERS, INITIAL_USERS);
  }
}

/** Completa personagens criados antes dos marcos e do progresso diário; devolve a mesma conta se não faltar nada */
export function withEvolutionFields(user: User): User {
  const char: Partial<RpgCharacter> | undefined = user.rpgCharacter;
  if (user.role !== 'STUDENT' || !char || (char.dailyProgress && char.milestones)) return user;
  return {
    ...user,
    rpgCharacter: {
      ...user.rpgCharacter!,
      dailyProgress: char.dailyProgress ?? createDefaultDailyProgress(),
      milestones: char.milestones ?? [],
    },
  };
}

/** Ao abrir o app: completa todas as contas. Com servidor, os cadastros vêm prontos de lá e nada é gravado. */
export function migrateUsers() {
  if (SERVER_MODE) return;
  try {
    const users = readJson<User[]>(KEYS.USERS, []);
    const migrated = users.map(withEvolutionFields);
    if (migrated.some((u, i) => u !== users[i])) writeJson(KEYS.USERS, migrated);
  } catch {
    // Dados salvos ilegíveis: o app abre mesmo assim
  }
}
