import type { BossFight, Mission, User } from '../types';
import { countLearning, studentsOfClass, type LearningCount } from './LearningMilestones';

/** Dano de cada conquista da turma ao chefão */
export const BOSS_DAMAGE = { skill: 60, mission: 40 } as const;

export interface BossProgress extends LearningCount {
  boss: BossFight;
  /** Vida atual, já descontado o que a turma aprendeu */
  hp: number;
}

/**
 * A vida do chefão é calculada, não gravada a cada golpe: parte de `currentHp` e desconta o que a
 * turma conquistou desde `hpSince`. Derrotado, continua derrotado.
 */
export function getBossProgress(boss: BossFight, users: User[], missions: Mission[]): BossProgress {
  const count = countLearning(studentsOfClass(users, boss.schoolClass), missions, new Date(boss.hpSince ?? boss.createdAt));
  const damage = count.skills * BOSS_DAMAGE.skill + count.missions * BOSS_DAMAGE.mission;
  return { boss, ...count, hp: boss.status === 'VICTORIOUS' ? 0 : Math.max(0, boss.currentHp - damage) };
}

/** O aluno já recebeu a recompensa deste chefão */
export const hasBossReward = (user: User, bossId: string) =>
  !!user.rpgCharacter?.milestones.some(m => m.source === 'boss_defeated' && m.relatedEntityId === bossId);
