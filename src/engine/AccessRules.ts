import type {
  AcademicRecord, AttendanceCase, AttendanceRecord, AuditLog, DirectMessage, FamilySurvey, FamilySurveyResponse,
  GuardianLink, JournalEntry, SkillAssessment, SubjectSkill, SystemConfig, User, YearClosing,
} from '../types';
import {
  changedFields, isManager, isStaff, onlyChanged, seesStudent, viewerOf, type AccessContext, type CollectionRule, type Viewer,
} from './AccessCore';
import { GAME_RULES } from './GameAccessRules';
import { MANAGEMENT_RULES } from './ManagementAccessRules';
import { merge3, sameJson } from './SyncMerge';

/**
 * Quem pode ver e alterar cada coleção de dados. O servidor aplica estas regras em toda leitura e
 * gravação: o navegador só recebe o que a pessoa pode ver e qualquer alteração fora da regra é
 * recusada. Funções puras, compartilhadas entre o servidor e o app.
 *
 * 1ª etapa (ver docs/adr/0006): usuários, vínculos com responsáveis, notas, frequência, busca
 * ativa, habilidades avaliadas, Diário do Herói, mensagens, escuta das famílias, encerramento do ano, configuração
 * e auditoria. 2ª etapa: missões, entregas, chefões, moedas e animações (GameAccessRules.ts).
 * 3ª etapa: cursos, comunicados, financeiro e ouvidoria (ManagementAccessRules.ts).
 */

export type { AccessContext, Viewer };
export { viewerOf };

// ── Usuários ────────────────────────────────────────────────────────────────

/** O que colegas e famílias de outros alunos veem: nome, turma e o herói (mural da turma, Boss Fight) */
const PUBLIC_USER_FIELDS = ['id', 'name', 'role', 'schoolClass', 'rpgCharacter', 'masterAvatar', 'unlockedBadges', 'enrolledCourses'] as const;
/** O que a própria pessoa altera no seu cadastro: contato e o progresso no jogo */
const SELF_EDITABLE = ['phoneNumber', 'rpgCharacter', 'masterAvatar', 'completedLessons', 'unlockedBadges', 'enrolledCourses'];
/** O que o professor altera num aluno: progresso no jogo e anotações pedagógicas */
const INSTRUCTOR_EDITABLE_ON_STUDENT = ['rpgCharacter', 'teacherNotes', 'completedLessons', 'unlockedBadges', 'enrolledCourses'];

function publicProfile(u: User): User {
  const out: Record<string, unknown> = {};
  for (const f of PUBLIC_USER_FIELDS) if (u[f] !== undefined) out[f] = u[f];
  // Dos marcos dos colegas basta saber que existem (metas da turma): o título pode citar uma dificuldade
  const hero = u.rpgCharacter;
  if (hero?.milestones) out.rpgCharacter = { ...hero, milestones: hero.milestones.map(m => ({ ...m, title: '', description: '' })) };
  return { teacherNotes: [], completedLessons: [], unlockedBadges: [], enrolledCourses: [], email: '', ...out } as unknown as User;
}

const users: CollectionRule<User> = {
  key: 'lms_users',
  idOf: u => u.id,
  read: (u, v, ctx) => {
    // A conta master só existe para ela mesma: as outras não a veem nem podem alterá-la
    if (u.isMaster && !v.master) return null;
    const { passwordHash: _omit, ...safe } = u;
    void _omit;
    if (isStaff(v) || v.id === u.id || (v.role === 'GUARDIAN' && ctx.linkedStudentIds.has(u.id))) return safe;
    return publicProfile(safe);
  },
  write: (before, after, v) => {
    if (v.master) return 'allow';
    // Só a master cria, altera ou exclui contas master (e ninguém se promove a master)
    if (before?.isMaster || after?.isMaster) return 'deny';
    const touchesAdmin = before?.role === 'ADMIN' || after?.role === 'ADMIN';
    if (isManager(v)) return touchesAdmin && v.role !== 'ADMIN' ? 'deny' : 'allow';
    if (!before || !after) return 'deny';
    // A figura de Mestre é só de quem ensina
    if (after.masterAvatar && after.role !== 'INSTRUCTOR') return 'deny';
    if (v.id === before.id) return onlyChanged(before, after, SELF_EDITABLE) ? 'allow' : 'deny';
    if (v.role === 'INSTRUCTOR' && before.role === 'STUDENT') return onlyChanged(before, after, INSTRUCTOR_EDITABLE_ON_STUDENT) ? 'allow' : 'deny';
    return 'deny';
  },
};

/** Quem pode trocar a senha de uma conta: a própria pessoa e a gestão (só a administração mexe em contas de administração) */
export function canSetPassword(target: Pick<User, 'id' | 'role' | 'isMaster'>, v: Viewer): boolean {
  if (v.id === target.id || v.master) return true;
  if (target.isMaster) return false;
  if (!isManager(v)) return false;
  return target.role !== 'ADMIN' || v.role === 'ADMIN';
}

/** Contas em que a tela oferece editar, trocar a senha e excluir: alunos e as que a pessoa administra */
export const canManageAccount = (target: Pick<User, 'id' | 'role' | 'isMaster'>, v: Viewer): boolean =>
  target.role === 'STUDENT' || canSetPassword(target, v);

// ── Vínculos com responsáveis ──────────────────────────────────────────────

const guardianLinks: CollectionRule<GuardianLink> = {
  key: 'lms_guardian_links',
  idOf: l => l.id,
  read: (l, v) => (isStaff(v) || v.id === l.guardianUserId || v.id === l.studentUserId ? l : null),
  write: (before, after, v) => {
    if (isManager(v)) return 'allow';
    // O responsável só dá ou revoga o consentimento LGPD do seu próprio vínculo
    if (before && after && v.id === before.guardianUserId && onlyChanged(before, after, ['privacyConsentAt'])) return 'allow';
    return 'deny';
  },
};

// ── Escrituração escolar ───────────────────────────────────────────────────

const academicRecords: CollectionRule<AcademicRecord> = {
  key: 'lms_academic_records',
  idOf: r => r.userId,
  read: (r, v, ctx) => (seesStudent(r.userId, v, ctx) ? r : null),
  write: (before, after, v) => {
    if (isStaff(v)) return 'allow';
    // O aluno registra a própria matrícula em cursos, mas não mexe em notas nem pareceres
    const item = after ?? before;
    if (item && v.id === item.userId && before && after && !changedFields(before, after).some(f => f === 'grades' || f === 'generalObservations')) return 'allow';
    if (item && v.id === item.userId && !before && after && after.grades.length === 0) return 'allow';
    return 'deny';
  },
};

const attendance: CollectionRule<AttendanceRecord> = {
  key: 'lms_attendance',
  idOf: a => a.id,
  read: (a, v, ctx) => (seesStudent(a.studentId, v, ctx) ? a : null),
  write: (_b, _a, v) => (isStaff(v) ? 'allow' : 'deny'),
};

const skillAssessments: CollectionRule<SkillAssessment> = {
  key: 'lms_skill_assessments',
  idOf: a => a.id,
  read: (a, v, ctx) => (seesStudent(a.studentId, v, ctx) ? a : null),
  write: (_b, _a, v) => (isStaff(v) ? 'allow' : 'deny'),
};

const subjectSkills: CollectionRule<SubjectSkill> = {
  key: 'lms_subject_skills',
  idOf: s => s.id,
  read: s => s,
  write: (_b, _a, v) => (isManager(v) ? 'allow' : 'deny'),
};

/** Diário do Herói: só o próprio aluno escreve; ele e a equipe pedagógica leem */
const heroJournal: CollectionRule<JournalEntry> = {
  key: 'lms_hero_journal',
  idOf: e => e.id,
  read: (e, v) => (isStaff(v) || v.id === e.studentId ? e : null),
  write: (before, after, v) => {
    // Excluir uma conta apaga também o diário dela
    if (!after && isManager(v)) return 'allow';
    return [before, after].every(e => !e || e.studentId === v.id) ? 'allow' : 'deny';
  },
};

// ── Busca ativa e encerramento do ano (só a equipe) ────────────────────────

const attendanceCases: CollectionRule<AttendanceCase> = {
  key: 'lms_attendance_cases',
  idOf: c => c.id,
  read: (c, v) => (isStaff(v) ? c : null),
  write: (_b, _a, v) => (isStaff(v) ? 'allow' : 'deny'),
};

const yearClosings: CollectionRule<YearClosing> = {
  key: 'lms_year_closings',
  idOf: c => String(c.year),
  read: (c, v) => (isManager(v) ? c : null),
  write: (_b, _a, v) => (isManager(v) ? 'allow' : 'deny'),
};

// ── Famílias ───────────────────────────────────────────────────────────────

const directMessages: CollectionRule<DirectMessage> = {
  key: 'lms_direct_messages',
  idOf: m => m.id,
  read: (m, v) => (v.id === m.fromUserId || v.id === m.toUserId ? m : null),
  write: (before, after, v) => {
    if (!before && after) return after.fromUserId === v.id ? 'allow' : 'deny';
    if (before && !after) return v.id === before.fromUserId || v.id === before.toUserId || isManager(v) ? 'allow' : 'deny';
    // Quem recebe marca como lida; o texto não muda depois de enviado
    if (before && after && v.id === before.toUserId && onlyChanged(before, after, ['readAt'])) return 'allow';
    return 'deny';
  },
};

const familySurveys: CollectionRule<FamilySurvey> = {
  key: 'lms_family_surveys',
  idOf: s => s.id,
  read: s => s,
  write: (_b, _a, v) => (isManager(v) ? 'allow' : 'deny'),
};

const familySurveyResponses: CollectionRule<FamilySurveyResponse> = {
  key: 'lms_family_survey_responses',
  idOf: r => r.id,
  // A gestão vê as respostas sem saber quem respondeu
  read: (r, v) => (v.id === r.guardianId ? r : isManager(v) ? { ...r, guardianId: '' } : null),
  write: (before, after, v) => {
    const item = after ?? before;
    if (item && v.role === 'GUARDIAN' && item.guardianId === v.id && (!before || before.guardianId === v.id)) return 'allow';
    return 'deny';
  },
};

// ── Configuração e auditoria ───────────────────────────────────────────────

const MODULE_FIELDS = ['enabledModules', 'modulePresetId'];

const config: CollectionRule<SystemConfig> = {
  key: 'lms_config',
  singleton: true,
  idOf: () => 'config',
  read: c => c,
  write: (before, after, v) => {
    if (!before || !after) return 'deny';
    // Os módulos contratados são do fornecedor (perfil Manutenção); o resto é da gestão da escola
    const changed = changedFields(before, after);
    const modulesOnly = changed.every(f => MODULE_FIELDS.includes(f));
    if (v.master) return 'allow';
    if (v.role === 'MAINTENANCE') return modulesOnly ? 'allow' : 'deny';
    if (isManager(v)) return changed.some(f => MODULE_FIELDS.includes(f)) ? 'deny' : 'allow';
    return 'deny';
  },
};

const auditLogs: CollectionRule<AuditLog> = {
  key: 'lms_audit_logs',
  idOf: l => l.id,
  read: (l, v) => (v.role === 'ADMIN' || v.role === 'DIRECTOR' || l.userId === v.id ? l : null),
  // Auditoria só cresce: ninguém apaga nem edita, e cada um registra só as próprias ações
  write: (before, after, v) => (!before && after && after.userId === v.id ? 'allow' : 'ignore'),
};

// eslint-disable-next-line typescript/no-explicit-any -- cada regra tem o tipo da sua coleção
export const COLLECTION_RULES: readonly CollectionRule<any>[] = [
  users, guardianLinks, academicRecords, attendance, skillAssessments, subjectSkills, heroJournal,
  attendanceCases, yearClosings, directMessages, familySurveys, familySurveyResponses, config, auditLogs,
  ...GAME_RULES,
  ...MANAGEMENT_RULES,
];

export const SYNCED_KEYS: ReadonlySet<string> = new Set(COLLECTION_RULES.map(r => r.key));

export const ruleFor = (key: string) => COLLECTION_RULES.find(r => r.key === key);

interface MergeResult<T> {
  items: T[];
  denied: string[];
}

/**
 * Aplica a lista que o navegador enviou sobre a lista guardada no servidor, item por item:
 * cria, altera ou exclui só o que a pessoa pode ver e tem permissão de mudar. Campos que ela não
 * vê (ocultos na leitura) são preservados. Itens que ela não vê ficam intactos.
 */
export function mergeWrite<T>(rule: CollectionRule<T>, stored: T[], posted: T[], viewer: Viewer, ctx: AccessContext): MergeResult<T> {
  const byId = new Map(stored.map(i => [rule.idOf(i), i]));
  const visible = new Map<string, T>();
  for (const [id, item] of byId) {
    const view = rule.read(item, viewer, ctx);
    if (view) visible.set(id, view);
  }
  const postedIds = new Set<string>();
  const denied: string[] = [];
  const result = new Map(byId);

  for (const p of posted) {
    const id = rule.idOf(p);
    postedIds.add(id);
    const full = byId.get(id);
    const view = visible.get(id);
    if (full && !view) { denied.push(id); continue; }
    if (view && sameJson(view, p)) continue;
    // Preserva os campos que esta pessoa não vê
    const hidden: Record<string, unknown> = {};
    if (full && view) {
      for (const [k, val] of Object.entries(full as Record<string, unknown>)) if (!(k in (view as Record<string, unknown>))) hidden[k] = val;
    }
    const next = { ...(p as Record<string, unknown>), ...hidden } as T;
    const decision = rule.write(full, next, viewer, ctx);
    if (decision === 'deny') denied.push(id);
    else if (decision === 'allow') result.set(id, next);
  }
  for (const id of visible.keys()) {
    if (postedIds.has(id)) continue;
    const decision = rule.write(byId.get(id), undefined, viewer, ctx);
    if (decision === 'deny') denied.push(id);
    else if (decision === 'allow') result.delete(id);
  }
  return { items: [...result.values()], denied };
}

/** O que mudou no aparelho desde a última leitura: cada item com a versão de onde ele partiu */
export interface ChangeSet<T = unknown> {
  changes: { item: T; base?: T }[];
  removed: string[];
}

/**
 * Aplica só o que mudou no aparelho. Se outra pessoa alterou o mesmo item nesse meio-tempo, as duas
 * alterações são combinadas (engine/SyncMerge.ts); o que o aparelho ainda não conhecia fica intacto.
 */
export function mergeChanges<T>(rule: CollectionRule<T>, stored: T[], set: ChangeSet<T>, viewer: Viewer, ctx: AccessContext): MergeResult<T> {
  const existing = new Set(stored.map(rule.idOf));
  const next = new Map(readCollection(rule, stored, viewer, ctx).map(i => [rule.idOf(i), i]));
  const denied: string[] = [];
  for (const { item, base } of set.changes) {
    const id = rule.idOf(item);
    const current = next.get(id);
    if (current) next.set(id, base ? merge3(base, item, current) as T : item);
    else if (existing.has(id)) denied.push(id);
    // Tinha versão anterior e sumiu: outra pessoa excluiu, e a exclusão vale
    else if (!base) next.set(id, item);
  }
  for (const id of set.removed) next.delete(id);
  const result = mergeWrite(rule, stored, [...next.values()], viewer, ctx);
  return { items: result.items, denied: [...denied, ...result.denied] };
}

/** Documento guardado → lista de itens que a regra entende */
export function itemsOf(rule: Pick<CollectionRule, 'singleton' | 'keyed'>, doc: unknown): unknown[] {
  if (doc === undefined || doc === null) return [];
  if (rule.singleton) return [doc];
  if (rule.keyed) return Object.entries(doc as object).map(([id, value]) => ({ id, value }));
  return doc as unknown[];
}

/** Lista de itens → documento guardado */
export function docOf(rule: Pick<CollectionRule, 'singleton' | 'keyed'>, items: unknown[]): unknown {
  if (rule.singleton) return items[0] ?? null;
  if (rule.keyed) return Object.fromEntries((items as { id: string; value: unknown }[]).map(i => [i.id, i.value]));
  return items;
}

/** Lista que esta pessoa pode ver */
export function readCollection<T>(rule: CollectionRule<T>, stored: T[], viewer: Viewer, ctx: AccessContext): T[] {
  const out: T[] = [];
  for (const item of stored) {
    const view = rule.read(item, viewer, ctx);
    if (view) out.push(view);
  }
  return out;
}
