import type { AttendanceRecord, GradeEntry, Invoice, MissionSubmission, SkillAssessment, SubjectSkill, TeacherNote } from '../types';
import type { HeroFamily } from './HeroCatalog';
import { HERO_EVENT_META, heroEventRewardText, type HeroEvent } from './HeroEvents';
import type { SubjectProgress } from './SkillMasteryEngine';

/**
 * Leitura do dia a dia do aluno para a família: o que precisa de atenção, o que ele conquistou
 * e como ajudar em casa. Funções puras (sem banco), para testar e reaproveitar.
 */

export type FamilyTab = 'summary' | 'academic' | 'skills' | 'attendance' | 'financial' | 'notes' | 'messages';

export interface FamilyAlert {
  id: string;
  level: 'danger' | 'warning' | 'info';
  icon: string;
  title: string;
  detail?: string;
  /** Aba onde o responsável vê os detalhes */
  tab: FamilyTab;
}

/** Abaixo desta nota a disciplina aparece como ponto de atenção. */
export const LOW_GRADE = 6;
/** Frequência mínima exigida (LDB: 75%). */
export const MIN_ATTENDANCE = 75;
/** Dias de chamada necessários para alertar pela porcentagem (poucos dias distorcem o número). */
export const MIN_DAYS_FOR_RATE = 10;
/** Janela, em dias, para faltas e pareceres "recentes". */
export const RECENT_DAYS = 30;
const NOTE_DAYS = 14;

const DAY = 24 * 60 * 60 * 1000;

function daysAgo(dateIso: string, now: Date) {
  const t = new Date(dateIso.length === 10 ? `${dateIso}T12:00:00` : dateIso).getTime();
  return (now.getTime() - t) / DAY;
}

/** Último envio de cada missão (o que vale é a tentativa mais recente). */
export function latestSubmissions(submissions: MissionSubmission[]): MissionSubmission[] {
  const byMission = new Map<string, MissionSubmission>();
  for (const s of submissions) {
    const prev = byMission.get(s.missionId);
    if (!prev || s.submittedAt > prev.submittedAt) byMission.set(s.missionId, s);
  }
  return [...byMission.values()].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

export function summarizeMissions(submissions: MissionSubmission[]) {
  const latest = latestSubmissions(submissions);
  return {
    approved: latest.filter(s => s.status === 'APPROVED').length,
    pending: latest.filter(s => s.status === 'PENDING').length,
    rejected: latest.filter(s => s.status === 'REJECTED').length,
    latest,
  };
}

export function attendanceStats(records: AttendanceRecord[], now: Date) {
  const total = records.length;
  const present = records.filter(r => r.present).length;
  const recentAbsences = records.filter(r => !r.present && daysAgo(r.date, now) <= RECENT_DAYS).length;
  return { total, present, rate: total > 0 ? Math.round((present / total) * 100) : null, recentAbsences };
}

export interface FamilyAlertInput {
  now: Date;
  grades: GradeEntry[];
  attendance: AttendanceRecord[];
  invoices: Invoice[];
  submissions: MissionSubmission[];
  notes: TeacherNote[];
  /** Módulos contratados: só gera alerta do que a família consegue ver */
  show: { financial: boolean; attendance: boolean; grades: boolean; missions: boolean };
}

const LEVEL_ORDER = { danger: 0, warning: 1, info: 2 } as const;

export function buildFamilyAlerts(input: FamilyAlertInput): FamilyAlert[] {
  const { now, show } = input;
  const out: FamilyAlert[] = [];

  if (show.grades) {
    for (const g of input.grades.filter(g => g.grade < LOW_GRADE)) {
      out.push({
        id: `grade-${g.id}`, level: 'warning', icon: '📉', tab: 'academic',
        title: `Nota ${g.grade.toFixed(1)} em ${g.courseName}`,
        detail: g.observations || `Abaixo de ${LOW_GRADE}. Vale conversar com ${g.instructorName}.`,
      });
    }
  }

  if (show.attendance) {
    const st = attendanceStats(input.attendance, now);
    if (st.rate !== null && st.total >= MIN_DAYS_FOR_RATE && st.rate < MIN_ATTENDANCE) {
      out.push({
        id: 'attendance-rate', level: 'danger', icon: '📅', tab: 'attendance',
        title: `Frequência de ${st.rate}%`,
        detail: `O mínimo exigido é ${MIN_ATTENDANCE}%. Faltas podem levar à reprovação.`,
      });
    } else if (st.recentAbsences >= 2) {
      out.push({
        id: 'attendance-recent', level: 'warning', icon: '📅', tab: 'attendance',
        title: `${st.recentAbsences} faltas nos últimos ${RECENT_DAYS} dias`,
      });
    }
  }

  if (show.financial) {
    const overdue = input.invoices.filter(i => i.status === 'OVERDUE');
    if (overdue.length) {
      const total = overdue.reduce((n, i) => n + i.amount, 0);
      out.push({
        id: 'invoices-overdue', level: 'danger', icon: '💳', tab: 'financial',
        title: overdue.length === 1 ? '1 mensalidade em atraso' : `${overdue.length} mensalidades em atraso`,
        detail: `Total de R$ ${total.toFixed(2).replace('.', ',')}.`,
      });
    }
  }

  if (show.missions) {
    for (const s of latestSubmissions(input.submissions).filter(s => s.status === 'REJECTED')) {
      out.push({
        id: `mission-${s.id}`, level: 'warning', icon: '🔁', tab: 'summary',
        title: `Missão para refazer: ${s.missionTitle ?? 'missão'}`,
        detail: s.reviewNote ? `Professor(a): "${s.reviewNote}"` : 'O professor pediu ajustes na entrega.',
      });
    }
  }

  for (const n of input.notes.filter(n => daysAgo(n.date, now) <= NOTE_DAYS)) {
    out.push({
      id: `note-${n.id}`, level: 'info', icon: '📝', tab: 'notes',
      title: `Novo parecer de ${n.teacherName}`,
      detail: n.text.length > 110 ? `${n.text.slice(0, 107)}…` : n.text,
    });
  }

  return out.sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);
}

export interface FamilyAchievement {
  id: string;
  date: string;
  icon: string;
  title: string;
  detail?: string;
}

/** Habilidades dominadas, com a data da primeira avaliação que atingiu a nota de domínio. */
export function masteredSkillsTimeline(skills: SubjectSkill[], assessments: SkillAssessment[]): { id: string; title: string; date: string; score: number }[] {
  const byId = new Map(skills.map(s => [s.id, s]));
  const first = new Map<string, SkillAssessment>();
  for (const a of [...assessments].sort((x, y) => x.assessedAt.localeCompare(y.assessedAt))) {
    const skill = byId.get(a.skillId);
    if (skill && a.score >= skill.masteryThreshold && !first.has(a.skillId)) first.set(a.skillId, a);
  }
  return [...first.values()].map(a => ({ id: a.skillId, title: byId.get(a.skillId)!.title, date: a.assessedAt, score: a.score }));
}

/**
 * Conquistas recentes: animações do herói (habilidades, missões, evolução), missões aprovadas e
 * habilidades dominadas. Registros antigos, de antes da fila de animações, também aparecem, sem repetir.
 */
export function buildRecentAchievements(
  events: HeroEvent[],
  submissions: MissionSubmission[],
  mastered: { id: string; title: string; date: string; score: number }[] = [],
  limit = 8,
): FamilyAchievement[] {
  const fromEvents: FamilyAchievement[] = events.map(e => {
    const meta = HERO_EVENT_META[e.kind];
    const reward = heroEventRewardText(e);
    return {
      id: e.id, date: e.createdAt, icon: meta.icon,
      title: `${meta.headline} ${e.title}`,
      detail: reward || undefined,
    };
  });
  const eventMissionTitles = new Set(events.filter(e => e.kind === 'mission_completed').map(e => e.title));
  const fromMissions: FamilyAchievement[] = latestSubmissions(submissions)
    .filter(s => s.status === 'APPROVED' && !eventMissionTitles.has(s.missionTitle ?? ''))
    .map(s => ({
      id: `sub-${s.id}`, date: s.reviewedAt ?? s.submittedAt, icon: '🏆',
      title: `Missão conquistada! ${s.missionTitle ?? ''}`.trim(),
      detail: s.xpAwarded ? `+${s.xpAwarded} XP` : undefined,
    }));
  const eventSkillTitles = new Set(events.filter(e => e.kind === 'skill_mastered').map(e => e.title));
  const fromSkills: FamilyAchievement[] = mastered
    .filter(m => !eventSkillTitles.has(m.title))
    .map(m => ({ id: `skill-${m.id}`, date: m.date, icon: HERO_EVENT_META.skill_mastered.icon, title: `${HERO_EVENT_META.skill_mastered.headline} ${m.title}`, detail: `Nota ${m.score.toFixed(1)}` }));
  return [...fromEvents, ...fromMissions, ...fromSkills].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
}

export interface HomeTips {
  learningStyle?: string;
  strengths: string[];
  encourage: string[];
  /** Próximas habilidades (em andamento ou liberadas), uma por disciplina */
  nextSkills: { subject: string; emoji: string; title: string; inProgress: boolean }[];
}

/** Como ajudar em casa: jeito de aprender da família do herói e próximas habilidades. */
export function buildHomeTips(family: HeroFamily | undefined, progress: SubjectProgress[] | null, maxSkills = 3): HomeTips {
  const nextSkills = (progress ?? []).flatMap(p => {
    const next = p.skills.find(s => s.status === 'IN_PROGRESS') ?? p.skills.find(s => s.status === 'AVAILABLE');
    return next ? [{ subject: p.info.label, emoji: p.info.emoji, title: next.skill.title, inProgress: next.status === 'IN_PROGRESS' }] : [];
  });
  // Em andamento primeiro: é onde a ajuda em casa faz mais diferença
  nextSkills.sort((a, b) => Number(b.inProgress) - Number(a.inProgress));
  return {
    learningStyle: family?.learningStyle,
    strengths: family?.strengths ?? [],
    encourage: family?.growth ?? [],
    nextSkills: nextSkills.slice(0, maxSkills),
  };
}
