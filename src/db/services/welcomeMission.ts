import type { Mission } from '../../types';
import { endOfDay, toISODate } from '../../lib/dates';
import { missionsRepository } from '../repositories/missions';

/** Regra H1 (Blueprint §3.6): cria a Missão de Boas-Vindas do aluno uma única vez */
export function ensureWelcomeMission(studentId: string) {
  const id = `welcome-${studentId}`;
  if (missionsRepository.getMissions().some(m => m.id === id)) return;

  const mission: Mission = {
    id,
    courseId: 'course-react',
    instructorId: 'user-instructor',
    instructorName: 'Prof. Marcos Paulo',
    title: '🌟 Sua Primeira Missão de Boas-Vindas!',
    description: 'Assista à sua primeira aula no catálogo de cursos e conclua um exercício para inaugurar seu diário de evolução!',
    xpReward: 100,
    type: 'BLITZ',
    milestoneType: 'PERSONAL',
    requiresValidation: false,
    availableFrom: new Date().toISOString(),
    dueAt: endOfDay(toISODate(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000))).toISOString(),
    targetStudentIds: [studentId],
    createdAt: new Date().toISOString(),
  };
  missionsRepository.addMission(mission);
}
