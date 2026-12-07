import { describe, it, expect } from 'vitest';
import { grantXp, performDailyCheck, applyPendingLevelUps, getXpForLevel, otherXpRemaining } from '../src/engine/EvolutionEngine';
import {
  LEVEL_THRESHOLDS, SCHOOL_YEAR_ORDER, journeyTier, otherXpCap, proficiencyBonus, skillXpForYear, xpToNextLevel, yearXpBudget,
} from '../src/engine/HeroJourney';
import type { Milestone } from '../src/types';
import { makeCharacter } from './fixtures';

const lesson = { title: 'Aula 1', description: 'Concluiu a aula 1', relatedEntityId: 'lesson-1' };

function withStreak(streak: number) {
  const base = makeCharacter();
  return makeCharacter({ dailyProgress: { ...base.dailyProgress, currentStreak: streak } });
}

describe('grantXp — idempotência', () => {
  it('concede XP e marco na primeira vez', () => {
    const result = grantXp(makeCharacter(), 'lesson_completed', lesson);
    expect(result.xpGained).toBe(50);
    expect(result.character.milestones).toHaveLength(1);
  });

  it('não concede XP de novo para a mesma entidade', () => {
    const first = grantXp(makeCharacter(), 'lesson_completed', lesson);
    const second = grantXp(first.character, 'lesson_completed', lesson);
    expect(second.xpGained).toBe(0);
    expect(second.character.xp).toBe(first.character.xp);
    expect(second.character.milestones).toHaveLength(1);
  });

  it('não altera o personagem recebido', () => {
    const original = withStreak(7);
    const milestones = Object.freeze([...original.milestones]) as Milestone[];
    const frozen = { ...original, milestones };
    expect(() => grantXp(frozen, 'lesson_completed', lesson)).not.toThrow();
    expect(frozen.milestones).toHaveLength(0);
  });
});

describe('grantXp — marcos de streak', () => {
  it('concede o marco de 7 dias e o XP uma única vez', () => {
    const first = grantXp(withStreak(7), 'daily_login', { title: 'Login', description: '' });
    const streakMilestones = first.character.milestones.filter(m => m.source === 'streak_milestone');
    expect(streakMilestones).toHaveLength(1);
    const xpTodayAfterFirst = first.character.dailyProgress.xpGainedToday;

    const second = grantXp(first.character, 'lesson_completed', lesson);
    expect(second.character.milestones.filter(m => m.source === 'streak_milestone')).toHaveLength(1);
    // só o XP da aula, sem os +200 do streak repetidos (xpGainedToday não é consumido por level up)
    expect(second.character.dailyProgress.xpGainedToday - xpTodayAfterFirst).toBe(50);
  });

  it('reconhece marcos antigos salvos sem id (pelo título)', () => {
    const legacy: Milestone = {
      id: 'old', type: 'HERO', title: '🔥 Semana de Foco!', description: '',
      source: 'streak_milestone', achievedAt: new Date().toISOString(),
    };
    const char = { ...withStreak(7), milestones: [legacy] };
    const result = grantXp(char, 'daily_login', { title: 'Login', description: '' });
    expect(result.character.milestones.filter(m => m.source === 'streak_milestone')).toHaveLength(1);
  });

  it('concede o marco de 30 dias uma única vez', () => {
    const first = grantXp(withStreak(30), 'daily_login', { title: 'Login', description: '' });
    const second = grantXp(first.character, 'daily_login', { title: 'Login', description: '' });
    expect(second.character.milestones.filter(m => m.relatedEntityId === 'streak-30')).toHaveLength(1);
  });
});

describe('level up', () => {
  it('performDailyCheck sinaliza leveledUp quando o personagem sobe de nível', () => {
    const personal: Milestone = {
      id: 'm1', type: 'PERSONAL', title: 'x', description: '', source: 'lesson_completed', achievedAt: new Date().toISOString(),
    };
    const char = makeCharacter({ xp: getXpForLevel(1), milestones: [personal] });
    const result = performDailyCheck(char);
    expect(result.leveledUp).toBe(true);
    expect(result.character.level).toBe(2);
  });

  it('performDailyCheck não sinaliza leveledUp sem requisitos', () => {
    expect(performDailyCheck(makeCharacter()).leveledUp).toBe(false);
  });

  it('applyPendingLevelUps aplica mais de um nível quando há XP e marcos suficientes', () => {
    const personal = (id: string): Milestone => ({
      id, type: 'PERSONAL', title: id, description: '', source: 'lesson_completed', achievedAt: new Date().toISOString(),
    });
    // Do 1 ao 2: 3.200 XP + 1 marco pessoal; do 2 ao 3: 3.600 XP + 2 pessoais
    const char = makeCharacter({ xp: 6800, milestones: [personal('a'), personal('b')] });
    const result = applyPendingLevelUps(char);
    expect(result.level).toBe(3);
    expect(result.xp).toBe(0);
  });

  it('a jornada termina no nível 20', () => {
    // Do 19 ao 20 o SRD da escola pede 2 marcos pessoais e 17 de herói
    const many = Array.from({ length: 40 }, (_, i): Milestone => ({
      id: `m${i}`, type: i % 2 ? 'HERO' : 'PERSONAL', title: `${i}`, description: '', source: 'lesson_completed', achievedAt: new Date().toISOString(),
    }));
    const result = applyPendingLevelUps(makeCharacter({ level: 19, xp: 1_000_000, milestones: many }));
    expect(result.level).toBe(20);
    expect(getXpForLevel(20)).toBe(0);
  });
});

describe('teto anual do XP que não vem de habilidades', () => {
  it('presença e aulas param de dar XP no teto do ano; habilidades continuam', () => {
    // 1º ano: XP do ano 4.400, teto de 30% = 1.320
    let char = makeCharacter();
    let total = 0;
    for (let d = 0; d < 80; d++) {
      const r = grantXp(char, 'attendance_confirmed', { title: 'Presença', description: '', relatedEntityId: `p-${d}`, schoolYear: 'EF1' });
      char = r.character;
      total += r.xpGained;
    }
    expect(total).toBe(otherXpCap('EF1'));
    expect(total).toBe(1320);
    expect(char.campaign).toMatchObject({ schoolYear: 'EF1', otherXp: 1320, skillXp: 0 });

    const skill = grantXp(char, 'skill_mastered', { title: 'Hab', description: '', relatedEntityId: 'sk-1', xpOverride: 20, schoolYear: 'EF1' });
    expect(skill.xpGained).toBe(20);
    expect(skill.character.campaign?.skillXp).toBe(20);
  });

  it('o teto recomeça no ano seguinte e não vale sem ano escolar', () => {
    const full = makeCharacter({ campaign: { schoolYear: 'EF1', year: new Date().getFullYear(), skillXp: 0, otherXp: 1320 } });
    expect(otherXpRemaining(full, 'EF1')).toBe(0);
    expect(otherXpRemaining(full, 'EF2')).toBe(otherXpCap('EF2'));
    expect(grantXp(full, 'lesson_completed', lesson).xpGained).toBe(50);
  });
});

describe('jornada de 20 níveis', () => {
  it('cada nível custa mais que o anterior e o 20 fecha em 279.600 XP', () => {
    for (let l = 2; l < 20; l++) expect(xpToNextLevel(l)).toBeGreaterThan(xpToNextLevel(l - 1));
    expect(LEVEL_THRESHOLDS[19]).toBe(279600);
  });

  it('quem domina as habilidades sobe de nível todo ano e chega ao 20 na conclusão', () => {
    // XP do ano somado ano a ano; nível ao fim de cada ano pela tabela acumulada
    let acc = 0;
    const ends = SCHOOL_YEAR_ORDER.map(y => {
      acc += yearXpBudget(y);
      return LEVEL_THRESHOLDS.filter(t => t <= acc).length;
    });
    expect(ends).toEqual([2, 3, 5, 6, 8, 10, 12, 14, 15, 17, 18, 20]);
    for (let i = 1; i < ends.length; i++) expect(ends[i]).toBeGreaterThan(ends[i - 1]);
  });

  it('XP por habilidade cresce a cada ano, e o bônus de proficiência vai de +2 a +6', () => {
    const xs = SCHOOL_YEAR_ORDER.map(skillXpForYear);
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThan(xs[i - 1]);
    expect([1, 4, 5, 9, 13, 17, 20].map(proficiencyBonus)).toEqual([2, 2, 3, 4, 5, 6, 6]);
    expect(journeyTier(11).name).toBe('Desbravador');
  });
});
