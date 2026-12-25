import type { RpgCharacter, RpgClass } from '../types';
import { createDefaultDailyProgress } from './EvolutionEngine';

/** Atributos com que cada classe começa a jornada. */
export const HERO_BASE_STATS: Record<RpgClass, RpgCharacter['stats']> = {
  MAGE: { strength: 8, intelligence: 30, dexterity: 14 },
  WARRIOR: { strength: 30, intelligence: 10, dexterity: 16 },
  RANGER: { strength: 12, intelligence: 16, dexterity: 28 },
  NECROMANCER: { strength: 10, intelligence: 28, dexterity: 14 },
  QUEEN: { strength: 16, intelligence: 22, dexterity: 20 },
  SCHOLAR: { strength: 6, intelligence: 32, dexterity: 12 },
  SMITH: { strength: 26, intelligence: 14, dexterity: 20 },
  PYROMANCER: { strength: 20, intelligence: 20, dexterity: 12 },
  PIRATE: { strength: 22, intelligence: 14, dexterity: 24 },
  JESTER: { strength: 8, intelligence: 22, dexterity: 30 },
  CHAMPION: { strength: 24, intelligence: 22, dexterity: 22 },
};

/** Habilidade com que cada classe começa a jornada. */
export const HERO_INITIAL_SKILL: Record<RpgClass, string> = {
  MAGE: 'Faísca de Ideias',
  WARRIOR: 'Arrancada Final',
  RANGER: 'Olhar de Águia',
  NECROMANCER: 'Mapa Estelar',
  QUEEN: 'Aura Real',
  SCHOLAR: 'Leitura Arcana',
  SMITH: 'Forja Criativa',
  PYROMANCER: 'Chama da Curiosidade',
  PIRATE: 'Rota Secreta',
  JESTER: 'Ilusão Cômica',
  CHAMPION: 'Brado do Herói',
};

/** Herói de nível 1 da classe escolhida. */
export function createHero(rpgClass: RpgClass): RpgCharacter {
  return {
    selectedClass: rpgClass,
    level: 1,
    xp: 0,
    unlockedSkills: [HERO_INITIAL_SKILL[rpgClass]],
    stats: { ...HERO_BASE_STATS[rpgClass] },
    milestones: [],
    dailyProgress: createDefaultDailyProgress(),
  };
}

/** Troca a classe: atributos e habilidade inicial passam a ser os da nova; nível, XP e o resto ficam. */
export function changeHeroClass(character: RpgCharacter | undefined, rpgClass: RpgClass): RpgCharacter {
  const fresh = createHero(rpgClass);
  if (!character) return fresh;
  const [initialSkill] = fresh.unlockedSkills;
  return {
    ...character,
    selectedClass: rpgClass,
    unlockedSkills: [initialSkill, ...character.unlockedSkills.filter(s => s !== initialSkill)],
    stats: fresh.stats,
  };
}
