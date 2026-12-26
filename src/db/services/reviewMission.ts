import type { MissionSubmission } from '../../types';
import { heroEventForLevelUp, heroEventForMission } from '../../engine/HeroEvents';
import { reviewSubmission, getActiveCommonMissionsFor, getWeeklyCompletionBonus } from '../../engine/MissionEngine';
import { parseSchoolYear } from '../../engine/SkillMasteryEngine';
import { usersRepository } from '../repositories/users';
import { missionsRepository } from '../repositories/missions';
import { shopRepository } from '../repositories/shop';
import { heroEventsRepository } from '../repositories/heroEvents';

export function reviewMissionSubmission(
  submissionId: string,
  status: 'APPROVED' | 'REJECTED',
  reviewNote: string,
  reviewerId: string,
  reviewerName: string
): MissionSubmission | null {
  const submissions = missionsRepository.getMissionSubmissions();
  const idx = submissions.findIndex(s => s.id === submissionId);
  if (idx === -1) return null;

  // Só submissões pendentes podem ser avaliadas: reavaliar uma já aprovada pagaria a recompensa de novo
  if (submissions[idx].status !== 'PENDING') return null;

  const mission = missionsRepository.getMissions().find(m => m.id === submissions[idx].missionId);
  const student = usersRepository.getUsers().find(u => u.id === submissions[idx].studentId);

  if (!mission) {
    // Missão excluída: registra a decisão sem conceder recompensa
    submissions[idx] = { ...submissions[idx], status, reviewNote, reviewedAt: new Date().toISOString(), reviewedByInstructorId: reviewerId, reviewedByInstructorName: reviewerName };
    missionsRepository.saveMissionSubmissions(submissions);
    return submissions[idx];
  }

  // XP, Marco e level up passam pelo EvolutionEngine (idempotente por missão)
  const { submission: reviewed, xpGrantResult } = reviewSubmission(
    submissions[idx], mission, student?.rpgCharacter, status, reviewNote, parseSchoolYear(student?.schoolClass)
  );
  const firstReward = !!xpGrantResult && xpGrantResult.newMilestones.some(
    m => m.source === 'mission_completed' && m.relatedEntityId === mission.id
  );
  const coins = firstReward ? (mission.coinsReward ?? 0) : 0;

  const submission: MissionSubmission = {
    ...reviewed,
    reviewedByInstructorId: reviewerId,
    reviewedByInstructorName: reviewerName,
    xpAwarded: xpGrantResult?.xpGained,
    coinsAwarded: status === 'APPROVED' ? coins : undefined,
  };
  submissions[idx] = submission;
  missionsRepository.saveMissionSubmissions(submissions);

  if (student && xpGrantResult) {
    let character = xpGrantResult.character;

    if (firstReward && mission.statBonus) {
      character = {
        ...character,
        stats: {
          strength: character.stats.strength + (mission.statBonus.strength ?? 0),
          intelligence: character.stats.intelligence + (mission.statBonus.intelligence ?? 0),
          dexterity: character.stats.dexterity + (mission.statBonus.dexterity ?? 0),
        },
      };
    }

    // Regra M3: bônus de conclusão de todas as Missões Comuns ativas
    if (mission.type === 'COMMON') {
      const activeCommon = getActiveCommonMissionsFor(missionsRepository.getMissions(), student);
      const bonus = getWeeklyCompletionBonus(activeCommon, submissions, student.id, character, parseSchoolYear(student.schoolClass));
      if (bonus) character = bonus.character;
    }

    usersRepository.updateUser({ ...student, rpgCharacter: character });

    if (coins > 0) {
      const userInv = shopRepository.getUserInventory(student.id);
      shopRepository.saveUserInventory(student.id, { ...userInv, coins: userInv.coins + coins });
    }

    // Animação de missão conquistada, assistida pelo aluno na próxima vez que entrar
    if (status === 'APPROVED' && firstReward) {
      const levelUp = student.rpgCharacter ? heroEventForLevelUp(student.id, student.rpgCharacter.level, character.level) : null;
      heroEventsRepository.pushHeroEvents([heroEventForMission(student.id, mission.title, xpGrantResult.xpGained, coins), ...(levelUp ? [levelUp] : [])]);
    }
  }

  return submission;
}
