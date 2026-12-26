import type { HeroAnim } from './PixelHeroSprite';
import { ATTRIBUTE_LABELS, type SkillRewardResult } from './SkillMasteryEngine';
import { getHeroTier } from './HeroCatalog';
import { newId } from '../lib/ids';

/**
 * Eventos do herói: cada recompensa (habilidade, domínio, missão) vira um evento que o aluno assiste
 * como animação na próxima vez que abrir a plataforma. Quem gera o evento pode ser o professor em outra
 * conta (ao aprovar uma missão ou avaliar uma habilidade); por isso a fila fica guardada.
 */

type HeroEventKind = 'skill_gained' | 'skill_mastered' | 'subject_mastered' | 'mission_completed' | 'boss_defeated' | 'level_up' | 'evolved';

export interface HeroEvent {
  id: string;
  studentId: string;
  kind: HeroEventKind;
  title: string;
  detail?: string;
  xp?: number;
  coins?: number;
  /** Subida de nível: nível alcançado e evoluções antes/depois */
  level?: number;
  fromTier?: 1 | 2 | 3 | 4;
  toTier?: 1 | 2 | 3 | 4;
  createdAt: string;
  seen: boolean;
}

export const HERO_EVENT_META: Record<HeroEventKind, { anim: HeroAnim; icon: string; headline: string }> = {
  skill_gained: { anim: 'skill', icon: '📈', headline: 'Você se superou!' },
  skill_mastered: { anim: 'skill', icon: '📘', headline: 'Habilidade dominada!' },
  subject_mastered: { anim: 'celebrate', icon: '🏅', headline: 'Mestre da disciplina!' },
  mission_completed: { anim: 'celebrate', icon: '🏆', headline: 'Missão conquistada!' },
  boss_defeated: { anim: 'celebrate', icon: '🐉', headline: 'Chefão derrotado!' },
  level_up: { anim: 'celebrate', icon: '⬆', headline: 'Subiu de nível!' },
  evolved: { anim: 'evolve', icon: '🌟', headline: 'Seu herói evoluiu!' },
};

/** Máximo de eventos guardados por aluno (os mais antigos já vistos saem primeiro). */
const HERO_EVENTS_CAP = 40;

/** Eventos gerados por uma avaliação de habilidade (superação, domínio, mestre da disciplina). */
export function heroEventsFromSkillReward(
  studentId: string,
  skillTitle: string,
  reward: SkillRewardResult,
  now = new Date(),
): HeroEvent[] {
  const createdAt = now.toISOString();
  const out: HeroEvent[] = [];
  if (reward.masteredNow) {
    const attr = reward.attributeBonus ? ` · +${reward.attributeBonus.amount} ${ATTRIBUTE_LABELS[reward.attributeBonus.attribute]}` : '';
    out.push({ id: newId('hev'), studentId, kind: 'skill_mastered', title: skillTitle, detail: `Você dominou esta habilidade${attr}.`, xp: reward.xpGained || undefined, createdAt, seen: false });
  } else if (reward.personalBest) {
    out.push({ id: newId('hev'), studentId, kind: 'skill_gained', title: skillTitle, detail: 'Sua nota melhorou: continue assim!', xp: reward.xpGained || undefined, createdAt, seen: false });
  }
  if (reward.subjectCompletedNow) {
    out.push({ id: newId('hev'), studentId, kind: 'subject_mastered', title: skillTitle, detail: 'Você concluiu todas as habilidades da disciplina neste ano.', createdAt, seen: false });
  }
  return out;
}

export function heroEventForMission(
  studentId: string,
  missionTitle: string,
  xp?: number,
  coins?: number,
  now = new Date(),
): HeroEvent {
  return {
    id: newId('hev'), studentId, kind: 'mission_completed', title: missionTitle,
    xp: xp || undefined, coins: coins || undefined, createdAt: now.toISOString(), seen: false,
  };
}

/** Vitória da turma sobre um chefão */
export function heroEventForBoss(studentId: string, bossName: string, xp: number, coins: number, now = new Date()): HeroEvent {
  return {
    id: newId('hev'), studentId, kind: 'boss_defeated', title: bossName, detail: 'Sua turma venceu com o que aprendeu junta.',
    xp: xp || undefined, coins: coins || undefined, createdAt: now.toISOString(), seen: false,
  };
}

/** Evento de subida de nível (ou de evolução, quando o nível novo abre uma nova forma do herói). */
export function heroEventForLevelUp(studentId: string, fromLevel: number, toLevel: number, now = new Date()): HeroEvent | null {
  if (!(toLevel > fromLevel)) return null;
  const fromTier = getHeroTier(fromLevel), toTier = getHeroTier(toLevel);
  return {
    id: newId('hev'), studentId, kind: toTier > fromTier ? 'evolved' : 'level_up', title: `Nível ${toLevel}`,
    level: toLevel, fromTier, toTier, createdAt: now.toISOString(), seen: false,
  };
}

/** Acrescenta eventos e corta o excesso de cada aluno, descartando primeiro os já vistos. */
export function appendHeroEvents(existing: HeroEvent[], added: HeroEvent[], cap = HERO_EVENTS_CAP): HeroEvent[] {
  const all = [...existing, ...added];
  const byStudent = new Map<string, HeroEvent[]>();
  for (const e of all) byStudent.set(e.studentId, [...(byStudent.get(e.studentId) ?? []), e]);
  const keep = new Set<string>();
  for (const list of byStudent.values()) {
    const unseen = list.filter(e => !e.seen);
    const seen = list.filter(e => e.seen);
    const room = Math.max(0, cap - unseen.length);
    [...unseen.slice(-cap), ...seen.slice(Math.max(0, seen.length - room))].forEach(e => keep.add(e.id));
  }
  return all.filter(e => keep.has(e.id));
}

/** Texto curto da recompensa (ex.: "+150 XP · +40 moedas"). */
export function heroEventRewardText(e: HeroEvent): string {
  const parts: string[] = [];
  if (e.xp) parts.push(`+${e.xp} XP`);
  if (e.coins) parts.push(`+${e.coins} moedas`);
  return parts.join(' · ');
}
