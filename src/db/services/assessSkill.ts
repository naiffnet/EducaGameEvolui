import type { SkillAssessment, AssessmentKind } from '../../types';
import { heroEventForLevelUp, heroEventsFromSkillReward } from '../../engine/HeroEvents';
import { rewardSkillAssessment, getStudentAssessments, type SkillRewardResult } from '../../engine/SkillMasteryEngine';
import { newId } from '../../lib/ids';
import { KEYS, writeJson } from '../storage';
import { usersRepository } from '../repositories/users';
import { skillsRepository } from '../repositories/skills';
import { heroEventsRepository } from '../repositories/heroEvents';

/**
 * Registra a avaliação de uma habilidade e aplica as recompensas no personagem do aluno
 * (superação, domínio e mestre da disciplina), sempre pelo motor de evolução.
 */
export function assessSkill(
  studentId: string,
  skillId: string,
  score: number,
  note: string | undefined,
  assessor: { id: string; name: string },
  kind: AssessmentKind = 'FORMATIVE'
): { assessment: SkillAssessment; reward: SkillRewardResult | null } | null {
  const skills = skillsRepository.getSubjectSkills();
  const skill = skills.find(s => s.id === skillId);
  const student = usersRepository.getUsers().find(u => u.id === studentId);
  if (!skill || !student || !Number.isFinite(score) || score < 0 || score > 10) return null;

  const all = skillsRepository.getSkillAssessments();
  const previous = getStudentAssessments(all, studentId);
  const assessment: SkillAssessment = {
    id: newId('ska'),
    studentId,
    skillId,
    score: Math.round(score * 10) / 10,
    note: note?.trim() || undefined,
    assessedById: assessor.id,
    assessedByName: assessor.name,
    assessedAt: new Date().toISOString(),
    ...(kind !== 'FORMATIVE' ? { kind } : {}),
  };
  writeJson(KEYS.SKILL_ASSESSMENTS, [...all, assessment]);

  let reward: SkillRewardResult | null = null;
  if (student.rpgCharacter && kind !== 'DIAGNOSTIC') {
    reward = rewardSkillAssessment(student.rpgCharacter, skill, skills, previous, assessment);
    usersRepository.updateUser({ ...student, rpgCharacter: reward.character });
    const levelUp = heroEventForLevelUp(studentId, student.rpgCharacter.level, reward.character.level);
    const events = [...heroEventsFromSkillReward(studentId, skill.title, reward), ...(levelUp ? [levelUp] : [])];
    if (events.length) heroEventsRepository.pushHeroEvents(events);
  }
  return { assessment, reward };
}
