import type { Mission, MissionPath, MissionSubmission, SkillAssessment, SubjectSkill, User } from '../types';
import { getSubmissionForMission, isMissionOpen } from './MissionEngine';
import { getSkillStatus, getStudentAssessments } from './SkillMasteryEngine';
import { newId } from '../lib/ids';

/**
 * Missão de Resgate: a habilidade avaliada e ainda não dominada volta como uma missão nova, por outro
 * caminho. É a recuperação paralela da LDB (art. 24, V, "e") dentro do jogo: ninguém perde XP nem nível.
 */
const RESCUE_DAYS = 14;
const RESCUE_XP = 50;
const RESCUE_COINS = 20;

interface RescueSources {
  skill: SubjectSkill;
  skills: SubjectSkill[];
  assessments: SkillAssessment[];
  missions: Mission[];
  submissions: MissionSubmission[];
}

/** Quem tentou, ainda não dominou e não tem resgate em aberto para esta habilidade */
export function studentsToRescue(students: User[], { skill, skills, assessments, missions, submissions }: RescueSources, now = new Date()): User[] {
  const rescues = missions.filter(m => m.rescue && m.skillId === skill.id && isMissionOpen(m, now));
  return students.filter(s =>
    getSkillStatus(skill, getStudentAssessments(assessments, s.id), skills) === 'IN_PROGRESS'
    && !rescues.some(m => m.targetStudentIds?.includes(s.id) && getSubmissionForMission(m.id, s.id, submissions)?.status !== 'APPROVED'));
}

export function buildRescueMission(skill: SubjectSkill, studentIds: string[], teacher: Pick<User, 'id' | 'name'>, courseId: string, now = new Date()): Mission {
  return {
    id: newId('mission'),
    courseId,
    instructorId: teacher.id,
    instructorName: teacher.name,
    title: `Missão de Resgate: ${skill.title}`,
    description: `Nova chance, por outro caminho! Mostre que você aprendeu: ${skill.description} Pode pedir ajuda a um colega ou ao professor.`,
    type: 'REQUESTED',
    category: 'Resgate',
    xpReward: RESCUE_XP,
    coinsReward: RESCUE_COINS,
    skillId: skill.id,
    milestoneType: 'PERSONAL',
    requiresValidation: true,
    targetStudentIds: studentIds,
    availableFrom: now.toISOString(),
    dueAt: new Date(now.getTime() + RESCUE_DAYS * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: now.toISOString(),
    active: true,
    rescue: true,
    paths: ['TEXT', 'TALK', 'BUILD'] satisfies MissionPath[],
  };
}
