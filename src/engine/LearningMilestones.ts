import type { Milestone, Mission, User } from '../types';

/**
 * O que conta como aprendizagem conferida pelo professor: habilidade dominada e missão aprovada.
 * Sai dos marcos do personagem, que são únicos por habilidade ou missão: nada conta duas vezes.
 */

export interface LearningCount {
  skills: number;
  missions: number;
}

/** Marcos que resumem outros (bônus da semana, disciplina completa) repetiriam a mesma conquista */
const isSummary = (m: Milestone) =>
  !m.relatedEntityId || m.relatedEntityId.startsWith('mission-weekly-bonus-') || m.relatedEntityId.startsWith('subject-complete-');

export const isMissionMilestone = (m: Milestone) => m.source === 'mission_completed' && !isSummary(m);
const isSkillMilestone = (m: Milestone) => m.source === 'skill_mastered' && !isSummary(m);

/** Habilidades e missões conquistadas pelos alunos entre dois instantes (o fim fica de fora) */
export function countLearning(students: User[], missions: Mission[], from: Date, to = new Date(8.64e15)): LearningCount {
  // Missão sem validação é marcada pelo próprio aluno. Missão já excluída continua contando.
  const selfReported = new Set(missions.filter(m => !m.requiresValidation).map(m => m.id));
  const count: LearningCount = { skills: 0, missions: 0 };
  for (const student of students) {
    for (const m of student.rpgCharacter?.milestones ?? []) {
      const at = new Date(m.achievedAt).getTime();
      if (!(at >= from.getTime() && at < to.getTime())) continue;
      if (isSkillMilestone(m)) count.skills++;
      else if (isMissionMilestone(m) && !selfReported.has(m.relatedEntityId!)) count.missions++;
    }
  }
  return count;
}

/** Alunos de uma turma */
export const studentsOfClass = (users: User[], schoolClass: string | undefined) =>
  schoolClass ? users.filter(u => u.role === 'STUDENT' && u.schoolClass === schoolClass) : [];
