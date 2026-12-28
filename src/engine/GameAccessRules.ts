import type { BossFight, ElectionBallot, Guild, MasterObservation, Mission, MissionSubmission, Season, StudentAppointment, ToolTrade, TrainingQuestion, TrainingRecord, UserInventory } from '../types';
import type { HeroEvent } from './HeroEvents';
import { isFairInventoryChange } from './ShopCatalog';
import { ballots, elections, toolTrades } from './ClassLifeAccessRules';
import { isManager, isStaff, onlyChanged, seesStudent, type AccessContext, type CollectionRule, type Decision, type Viewer } from './AccessCore';

/** Quem vê e altera a camada do jogo. Mesmas regras no servidor da escola e no Supabase. */

const FAMILY_OR_STUDENT = (v: Viewer) => v.role === 'STUDENT' || v.role === 'GUARDIAN';

/** Missão de boas-vindas: a única que o próprio aluno cria (db/services/welcomeMission.ts) */
const isOwnWelcome = (m: Mission, v: Viewer) =>
  m.id === `welcome-${v.id}` && m.targetStudentIds?.length === 1 && m.targetStudentIds[0] === v.id && !m.requiresValidation && m.xpReward <= 100;

const missions: CollectionRule<Mission> = {
  key: 'lms_missions',
  idOf: m => m.id,
  read: (m, v, ctx) => {
    if (isStaff(v)) return m;
    if (!FAMILY_OR_STUDENT(v)) return null;
    if (!m.targetStudentIds) return m;
    // Quem mais recebeu uma missão individual (reforço, resgate) não aparece para os colegas
    const mine = m.targetStudentIds.filter(id => seesStudent(id, v, ctx));
    return mine.length ? { ...m, targetStudentIds: mine } : null;
  },
  write: (before, after, v) => {
    if (isManager(v)) return 'allow';
    if (v.role === 'INSTRUCTOR') return [before, after].every(m => !m || m.instructorId === v.id) ? 'allow' : 'deny';
    return v.role === 'STUDENT' && !before && after && isOwnWelcome(after, v) ? 'allow' : 'deny';
  },
};

const submissions: CollectionRule<MissionSubmission> = {
  key: 'lms_mission_submissions',
  idOf: s => s.id,
  // A entrega da guilda é de todo o grupo
  read: (s, v, ctx) => ([s.studentId, ...(s.guildMemberIds ?? [])].some(id => seesStudent(id, v, ctx)) ? s : null),
  write: (before, after, v, ctx) => {
    if (isStaff(v)) return after || isManager(v) ? 'allow' : 'deny';
    // O aluno entrega; quem aprova é o professor, menos nas missões que o aluno mesmo marca
    if (v.role !== 'STUDENT' || before || !after || after.studentId !== v.id) return 'deny';
    if (after.guildMemberIds && !ctx.isGuild?.(after.guildMemberIds)) return 'deny';
    return after.status === 'PENDING' || (after.status === 'APPROVED' && !!ctx.isSelfChecked?.(after.missionId)) ? 'allow' : 'deny';
  },
};

const bossFights: CollectionRule<BossFight> = {
  key: 'lms_boss_fights',
  idOf: b => b.id,
  read: (b, v) => (isStaff(v) || v.role === 'STUDENT' ? b : null),
  write: (before, after, v, ctx) => {
    if (isStaff(v)) return 'allow';
    // O aparelho do aluno avisa da vitória; o servidor confere a conta antes de aceitar
    if (before && after && after.status === 'VICTORIOUS' && onlyChanged(before, after, ['status'])) return ctx.isBossDefeated?.(before.id) ? 'allow' : 'ignore';
    return 'deny';
  },
};

const ownOrStaff = (studentId: string, v: Viewer): Decision => (isStaff(v) || v.id === studentId ? 'allow' : 'deny');

const inventories: CollectionRule<{ id: string; value: UserInventory }> = {
  key: 'lms_user_inventories',
  keyed: true,
  idOf: i => i.id,
  read: (i, v) => (isStaff(v) || v.id === i.id ? i : null),
  write: (before, after, v, ctx) => {
    const id = (after ?? before)!.id;
    if (isStaff(v)) return 'allow';
    return v.id === id && after && isFairInventoryChange(before?.value, after.value, boss => ctx.bossPrize?.(boss, id) ?? 0) ? 'allow' : 'deny';
  },
};

const heroEvents: CollectionRule<HeroEvent> = {
  key: 'lms_hero_events',
  idOf: e => e.id,
  read: (e, v, ctx) => (seesStudent(e.studentId, v, ctx) ? e : null),
  write: (before, after, v) => ownOrStaff((after ?? before)!.studentId, v),
};

/** Item de um professor: a gestão mexe em todos; o professor, só nos seus */
const byAuthor = <T>(ownerOf: (item: T) => string) => (before: T | undefined, after: T | undefined, v: Viewer): Decision =>
  isManager(v) || (v.role === 'INSTRUCTOR' && [before, after].every(i => !i || ownerOf(i) === v.id)) ? 'allow' : 'deny';

const trainingQuestions: CollectionRule<TrainingQuestion> = {
  key: 'lms_training_questions',
  idOf: q => q.id,
  read: (q, v) => (isStaff(v) || v.role === 'STUDENT' ? q : null),
  write: byAuthor<TrainingQuestion>(q => q.authorId),
};

const seasons: CollectionRule<Season> = {
  key: 'lms_seasons',
  idOf: s => s.id,
  read: (s, v) => (isStaff(v) || v.role === 'STUDENT' ? s : null),
  write: byAuthor<Season>(s => s.authorId),
};

/** Quem forma os grupos é a equipe; o aluno conhece as guildas da escola e a família, a do filho */
const guilds: CollectionRule<Guild> = {
  key: 'lms_guilds',
  idOf: g => g.id,
  read: (g, v, ctx) => (isStaff(v) || v.role === 'STUDENT' || g.memberIds.some(id => seesStudent(id, v, ctx)) ? g : null),
  write: (_before, _after, v) => (isStaff(v) ? 'allow' : 'deny'),
};

/** O aluno e a família leem o que o professor escreveu sobre ele; os colegas, não */
const observations: CollectionRule<MasterObservation> = {
  key: 'lms_master_observations',
  idOf: o => o.id,
  read: (o, v, ctx) => (seesStudent(o.studentId, v, ctx) ? o : null),
  write: byAuthor<MasterObservation>(o => o.authorId),
};

/** A agenda de revisão é do aluno. A equipe lê para saber que conteúdo retomar; a família não recebe */
const trainingRecords: CollectionRule<TrainingRecord> = {
  key: 'lms_training_records',
  idOf: r => r.id,
  read: (r, v) => (isStaff(v) || v.id === r.studentId ? r : null),
  write: (before, after, v) => (v.id === (after ?? before)!.studentId || (!after && isManager(v)) ? 'allow' : 'deny'),
};

// eslint-disable-next-line typescript/no-explicit-any -- cada regra tem o tipo da sua coleção
export const GAME_RULES: readonly CollectionRule<any>[] = [missions, submissions, bossFights, inventories, heroEvents, trainingQuestions, trainingRecords, observations, guilds, seasons, toolTrades, elections, ballots];

/** De quem é cada item com dados pessoais do aluno */
const OWNERS: Record<string, (item: never) => string | string[]> = {
  lms_hero_journal: (e: { studentId: string }) => e.studentId,
  lms_mission_submissions: (s: MissionSubmission) => s.studentId,
  lms_hero_events: (e: HeroEvent) => e.studentId,
  lms_master_observations: (o: MasterObservation) => o.studentId,
  lms_training_records: (r: TrainingRecord) => r.studentId,
  lms_user_inventories: (i: { id: string }) => i.id,
  lms_tool_trades: (t: ToolTrade) => [t.fromId, t.toId],
  lms_election_ballots: (b: ElectionBallot) => b.studentId,
  lms_student_appointments: (a: StudentAppointment) => a.studentId,
};

/** Coleções com dados pessoais do aluno, apagados junto com a conta dele */
export const OWNED_BY_STUDENT = Object.keys(OWNERS);
/** O item é de uma destas pessoas? */
export const isOwnedBy = (key: string, item: unknown, ids: ReadonlySet<string>) => [OWNERS[key](item as never)].flat().some(id => ids.has(id));

export type { AccessContext };
