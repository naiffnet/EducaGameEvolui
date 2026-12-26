import type { JournalEntry, Milestone, User } from '../types';
import { isMissionMilestone } from './LearningMilestones';

export const JOURNAL_QUESTIONS = {
  learned: 'O que eu aprendi?',
  wouldChange: 'O que eu faria diferente?',
} as const;

/** Tamanho máximo de cada resposta */
export const JOURNAL_MAX_LENGTH = 500;

/** Conquistas que ainda não têm página no diário, da mais nova para a mais antiga */
export function getPendingReflections(user: User, entries: JournalEntry[]): Milestone[] {
  const written = new Set(entries.filter(e => e.studentId === user.id).map(e => e.relatedEntityId));
  return (user.rpgCharacter?.milestones ?? [])
    .filter(m => (isMissionMilestone(m) || m.source === 'boss_defeated') && !written.has(m.relatedEntityId!))
    .sort((a, b) => b.achievedAt.localeCompare(a.achievedAt));
}

/** Página nova, com id único por aluno e conquista */
export const newJournalEntry = (studentId: string, { relatedEntityId, title }: Milestone, now = new Date()): JournalEntry => ({
  id: `journal-${studentId}-${relatedEntityId}`,
  studentId,
  relatedEntityId: relatedEntityId!,
  title,
  learned: '',
  wouldChange: '',
  createdAt: now.toISOString(),
});
