import { getBossProgress, hasBossReward, type BossProgress } from '../../engine/BossFightEngine';
import { grantXp } from '../../engine/EvolutionEngine';
import { heroEventForBoss, heroEventForLevelUp } from '../../engine/HeroEvents';
import { parseSchoolYear } from '../../engine/SkillMasteryEngine';
import { bossFightsRepository } from '../repositories/bossFights';
import { heroEventsRepository } from '../repositories/heroEvents';
import { missionsRepository } from '../repositories/missions';
import { shopRepository } from '../repositories/shop';
import { usersRepository } from '../repositories/users';

/** Situação de cada chefão. Quem chegou a zero é gravado como derrotado, para a vitória não voltar atrás. */
export function getBossFightProgress(): BossProgress[] {
  const users = usersRepository.getUsers();
  const missions = missionsRepository.getMissions();
  return bossFightsRepository.getBossFights().map(boss => {
    const progress = getBossProgress(boss, users, missions);
    if (boss.status === 'VICTORIOUS' || progress.hp > 0) return progress;
    const defeated = { ...boss, status: 'VICTORIOUS' as const };
    bossFightsRepository.saveBossFight(defeated);
    return { ...progress, boss: defeated };
  });
}

/**
 * Paga XP e moedas da vitória a um aluno da turma, uma única vez por chefão. O XP entra no teto anual
 * do que não vem de habilidades. Cada aluno recebe na própria conta: no servidor, ninguém altera a de um colega.
 */
export function claimBossReward(bossId: string, studentId: string): { xp: number; coins: number } | null {
  const boss = getBossFightProgress().find(p => p.boss.id === bossId)?.boss;
  const student = usersRepository.getUsers().find(u => u.id === studentId);
  if (!boss || boss.status !== 'VICTORIOUS' || !student?.rpgCharacter) return null;
  if (student.schoolClass !== boss.schoolClass || hasBossReward(student, bossId)) return null;

  const before = student.rpgCharacter;
  const { character, xpGained } = grantXp(before, 'boss_defeated', {
    title: `Vitória da turma: ${boss.bossName}`,
    description: `A turma ${boss.schoolClass} derrotou "${boss.bossName}" com o que aprendeu.`,
    relatedEntityId: boss.id,
    xpOverride: boss.rewardXp,
    schoolYear: parseSchoolYear(student.schoolClass),
  });
  usersRepository.updateUser({ ...student, rpgCharacter: character });

  const inventory = shopRepository.getUserInventory(studentId);
  shopRepository.saveUserInventory(studentId, {
    ...inventory, coins: inventory.coins + boss.rewardCoins, claimedBossIds: [...(inventory.claimedBossIds ?? []), boss.id],
  });

  const levelUp = heroEventForLevelUp(studentId, before.level, character.level);
  heroEventsRepository.pushHeroEvents([heroEventForBoss(studentId, boss.bossName, xpGained, boss.rewardCoins), ...(levelUp ? [levelUp] : [])]);
  return { xp: xpGained, coins: boss.rewardCoins };
}
