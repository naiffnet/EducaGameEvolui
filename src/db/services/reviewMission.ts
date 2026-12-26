import type { Mission, MissionSubmission, User } from '../../types';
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

  // Missão de guilda: a mesma decisão vale para todos os que fizeram
  const memberIds = submissions[idx].guildMemberIds;
  const users = usersRepository.getUsers();
  const colleagues = memberIds ? users.filter(u => memberIds.includes(u.id) && u.id !== student?.id) : [];

  const { reviewed, xp, coins } = rewardStudent(submissions[idx], mission, student, status, reviewNote, submissions);
  const submission: MissionSubmission = {
    ...reviewed,
    reviewedByInstructorId: reviewerId,
    reviewedByInstructorName: reviewerName,
    xpAwarded: xp,
    coinsAwarded: status === 'APPROVED' ? coins : undefined,
  };
  submissions[idx] = submission;
  missionsRepository.saveMissionSubmissions(submissions);
  for (const colleague of colleagues) rewardStudent(submission, mission, colleague, status, reviewNote, submissions);

  return submission;
}

/** Aplica a decisão no personagem de um aluno: XP, marco, atributos, moedas, bônus da semana e animação */
function rewardStudent(
  original: MissionSubmission, mission: Mission, student: User | undefined, status: 'APPROVED' | 'REJECTED', note: string, submissions: MissionSubmission[]
) {
  const schoolYear = parseSchoolYear(student?.schoolClass);
  // XP, Marco e level up passam pelo EvolutionEngine (idempotente por missão)
  const { submission: reviewed, xpGrantResult } = reviewSubmission(original, mission, student?.rpgCharacter, status, note, schoolYear);
  if (!student || !xpGrantResult) return { reviewed, xp: xpGrantResult?.xpGained, coins: 0 };

  const firstReward = xpGrantResult.newMilestones.some(m => m.source === 'mission_completed' && m.relatedEntityId === mission.id);
  const coins = firstReward ? (mission.coinsReward ?? 0) : 0;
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
    const decided = submissions.map(s => (s.id === original.id ? reviewed : s));
    const bonus = getWeeklyCompletionBonus(activeCommon, decided, student.id, character, schoolYear);
    if (bonus) character = bonus.character;
  }

  usersRepository.updateUser({ ...student, rpgCharacter: character });

  if (coins > 0) {
    const inventory = shopRepository.getUserInventory(student.id);
    shopRepository.saveUserInventory(student.id, { ...inventory, coins: inventory.coins + coins });
  }

  // Animação de missão conquistada, assistida pelo aluno na próxima vez que entrar
  if (firstReward) {
    const levelUp = student.rpgCharacter ? heroEventForLevelUp(student.id, student.rpgCharacter.level, character.level) : null;
    heroEventsRepository.pushHeroEvents([heroEventForMission(student.id, mission.title, xpGrantResult.xpGained, coins), ...(levelUp ? [levelUp] : [])]);
  }
  return { reviewed, xp: xpGrantResult.xpGained, coins };
}
