import type { SchoolYear } from './skills';

export type RpgClass =
  | 'MAGE'
  | 'WARRIOR'
  | 'RANGER'
  | 'NECROMANCER'
  | 'QUEEN'
  | 'SCHOLAR'
  | 'SMITH'
  | 'PYROMANCER'
  | 'PIRATE'
  | 'JESTER'
  | 'CHAMPION';

export type RpgGender = 'MALE' | 'FEMALE';

/** Onde o herói usa um item da loja */
export type OutfitSlot = 'head' | 'cape' | 'hand' | 'colors';

export interface HeroAppearance {
  skinTone: number;
  hairColor: number;
  /** Item da loja em cada lugar (engine/Wardrobe.ts). Só visual */
  outfit?: Partial<Record<OutfitSlot, string>>;
}

const RPG_CLASS_GENDER_NAMES: Record<RpgClass, Record<RpgGender, string>> = {
  MAGE: { MALE: 'Mago', FEMALE: 'Maga' },
  WARRIOR: { MALE: 'Atleta', FEMALE: 'Atleta' },
  RANGER: { MALE: 'Guarda-Florestal', FEMALE: 'Guarda-Florestal' },
  NECROMANCER: { MALE: 'Mago das Estrelas', FEMALE: 'Maga das Estrelas' },
  QUEEN: { MALE: 'Rei', FEMALE: 'Rainha' },
  SCHOLAR: { MALE: 'Erudito', FEMALE: 'Erudita' },
  SMITH: { MALE: 'Ferreiro', FEMALE: 'Ferreira' },
  PYROMANCER: { MALE: 'Mago das Chamas', FEMALE: 'Maga das Chamas' },
  PIRATE: { MALE: 'Navegador', FEMALE: 'Navegadora' },
  JESTER: { MALE: 'Bufão', FEMALE: 'Ilusionista' },
  CHAMPION: { MALE: 'Campeão', FEMALE: 'Campeã' },
};

export const RPG_CLASS_NAMES: Record<RpgClass, string> = {
  MAGE: 'Mago',
  WARRIOR: 'Atleta',
  RANGER: 'Guarda-Florestal',
  NECROMANCER: 'Mago das Estrelas',
  QUEEN: 'Rainha',
  SCHOLAR: 'Erudito',
  SMITH: 'Ferreiro',
  PYROMANCER: 'Mago das Chamas',
  PIRATE: 'Navegador',
  JESTER: 'Bufão',
  CHAMPION: 'Campeão',
};

export function getRpgClassName(rpgClass: RpgClass | null | undefined, gender: RpgGender = 'MALE'): string {
  if (!rpgClass) return 'Sem Classe';
  const names = RPG_CLASS_GENDER_NAMES[rpgClass];
  if (names && names[gender]) return names[gender];
  return RPG_CLASS_NAMES[rpgClass] || rpgClass;
}

/** A milestone (marco) is an achievement that contributes to leveling up */
export interface Milestone {
  id: string;
  type: 'PERSONAL' | 'HERO';
  title: string;
  description: string;
  source: 'lesson_completed' | 'exercise_passed' | 'high_grade' | 'project_done' | 'streak_milestone' | 'course_completed' | 'badge_earned' | 'teacher_feedback' | 'attendance_confirmed' | 'mission_completed' | 'skill_mastered' | 'personal_best' | 'boss_defeated';
  achievedAt: string; // ISO date
  relatedEntityId?: string;
}

/** Atividade do dia e dias de estudo da semana */
export interface DailyProgress {
  lastActivityDate: string; // ISO date of last activity
  /** Dias (AAAA-MM-DD) desta semana em que o aluno estudou (engine/StudyRhythm.ts) */
  studyDays?: string[];
  xpGainedToday: number;
  dailyTasksCompleted: string[]; // list of task IDs done today
  lastDailyReset: string; // ISO date of last reset
}

/** An activity suggested for the current day that grants extra XP when completed */
export interface DailyTask {
  id: string;
  label: string;
  xp: number;
  activity: 'lesson_watched' | 'lesson_completed' | 'exercise_passed';
}

export interface RpgCharacter {
  selectedClass: RpgClass | null;
  gender?: RpgGender;
  level: number;
  xp: number;
  avatarStyle?: 'EPIC_ADULT' | 'JUNIOR';
  unlockedSkills: string[];
  stats: {
    strength: number;
    intelligence: number;
    dexterity: number;
  };
  // Evolution system fields
  milestones: Milestone[];
  dailyProgress: DailyProgress;
  /** Especialização de herói escolhida (ver engine/HeroCatalog.ts). Sem ela, deriva da classe. */
  heroSpecId?: string;
  /** Aparência da figura: tom de pele (0 a 5, ver engine/Figures.ts), cor do cabelo (guardada, sem uso nas figuras) */
  appearance?: HeroAppearance;
  /**
   * XP do ano letivo em curso (engine/HeroJourney.ts): o que veio de habilidades e o que veio
   * do resto (frequência, missões, aulas). O resto tem teto anual; recomeça a cada ano letivo.
   */
  campaign?: { schoolYear: SchoolYear; year: number; skillXp: number; otherXp: number };
}

/** Atributo do personagem RPG fortalecido por uma disciplina */
export type RpgAttribute = 'strength' | 'intelligence' | 'dexterity';
