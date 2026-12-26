import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { countStudyDay, grantXp, performDailyCheck, applyPendingLevelUps, getXpForLevel, otherXpRemaining } from '../src/engine/EvolutionEngine';
import {
  LEVEL_THRESHOLDS, SCHOOL_YEAR_ORDER, journeyTier, otherXpCap, skillXpForYear, xpToNextLevel, yearXpBudget,
} from '../src/engine/HeroJourney';
import { getRhythm } from '../src/engine/StudyRhythm';
import type { Milestone, RpgCharacter, StudyGoal } from '../src/types';
import { makeCharacter } from './fixtures';

const lesson = { title: 'Aula 1', description: 'Concluiu a aula 1', relatedEntityId: 'lesson-1' };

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
    const original = makeCharacter();
    const milestones = Object.freeze([...original.milestones]) as Milestone[];
    const frozen = { ...original, milestones };
    expect(() => grantXp(frozen, 'lesson_completed', lesson)).not.toThrow();
    expect(frozen.milestones).toHaveLength(0);
  });
});

describe('ritmo da semana', () => {
  const WEDNESDAY = new Date('2026-08-12T15:00:00-03:00');
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(WEDNESDAY); });
  afterEach(() => { vi.useRealTimers(); });
  const on = (day: string, hero: RpgCharacter, entity = day, studyGoal?: StudyGoal) => {
    vi.setSystemTime(new Date(`${day}T15:00:00-03:00`));
    return grantXp(hero, 'lesson_completed', { ...lesson, relatedEntityId: entity, studyGoal });
  };

  it('cumpre a meta em 3 dias quaisquer da semana e dá o bônus uma única vez', () => {
    let hero = on('2026-08-10', makeCharacter()).character;
    hero = on('2026-08-10', hero, 'outra-aula').character;
    expect(getRhythm(hero)).toMatchObject({ days: 1, reached: false, weeks: 0 });
    hero = on('2026-08-13', hero).character;
    const goal = on('2026-08-16', hero); // domingo
    expect(getRhythm(goal.character)).toMatchObject({ days: 3, reached: true, weeks: 1 });
    expect(goal.newMilestones.map(m => m.title)).toContain('📅 Meta da semana cumprida');
    expect(goal.character.xp - hero.xp).toBe(100); // aula 50 + meta 50
    expect(on('2026-08-16', goal.character, 'mais-uma').character.xp - goal.character.xp).toBe(50);
  });

  it('meta diária: 10 XP na primeira atividade do dia, sem marco e sem meta semanal', () => {
    const daily: StudyGoal = { mode: 'DAILY', weeklyDays: 3 };
    let hero = on('2026-08-10', makeCharacter(), 'a', daily).character;
    expect(hero.xp).toBe(60); // aula 50 + dia 10
    expect(getRhythm(hero, daily)).toMatchObject({ today: 'done', weekly: false });
    hero = on('2026-08-10', hero, 'b', daily).character;
    expect(hero.xp).toBe(110); // só a aula
    vi.setSystemTime(new Date('2026-08-11T09:00:00-03:00'));
    expect(getRhythm(hero, daily).today).toBe('pending');
    for (const d of ['2026-08-11', '2026-08-12', '2026-08-13']) hero = on(d, hero, d, daily).character;
    expect(hero.xp).toBe(290);
    expect(getRhythm(hero, daily)).toMatchObject({ reached: false, weeks: 0 });
  });

  it('meta diária no fim de semana: dia livre, sem cobrança nem bônus', () => {
    const daily: StudyGoal = { mode: 'DAILY', weeklyDays: 3 };
    vi.setSystemTime(new Date('2026-08-15T23:30:00-03:00')); // sábado em Brasília, domingo em UTC
    expect(getRhythm(makeCharacter(), daily).today).toBe('free');
    expect(on('2026-08-16', makeCharacter(), 'a', daily).character.xp).toBe(50);
  });

  it('as duas metas: o dia e a semana somam, com os dias escolhidos pela gestão', () => {
    const both: StudyGoal = { mode: 'BOTH', weeklyDays: 2 };
    let hero = on('2026-08-10', makeCharacter(), 'a', both).character;
    expect(getRhythm(hero, both)).toMatchObject({ today: 'done', days: 1, goal: 2, reached: false });
    hero = on('2026-08-11', hero, 'b', both).character;
    expect(hero.xp).toBe(170); // 2 aulas + 2 dias + semana
    expect(getRhythm(hero, both)).toMatchObject({ reached: true, weeks: 1 });
  });

  it('o XP das metas respeita o teto anual', () => {
    vi.setSystemTime(new Date('2026-08-10T15:00:00-03:00'));
    const both: StudyGoal = { mode: 'BOTH', weeklyDays: 2 };
    const year = SCHOOL_YEAR_ORDER[8];
    const free = countStudyDay(makeCharacter(), year, both);
    expect(free.xp).toBe(10);
    expect(free.campaign?.otherXp).toBe(10);
    expect(countStudyDay(free, year, both).xp).toBe(10);
    const full = makeCharacter({ campaign: { schoolYear: year, year: 2026, skillXp: 0, otherXp: otherXpCap(year) } });
    expect(countStudyDay(full, year, both).xp).toBe(0);
  });

  it('trocar a meta no meio da semana não apaga os dias nem repete o bônus', () => {
    let hero = ['2026-08-10', '2026-08-11', '2026-08-12'].reduce((h, d) => on(d, h).character, makeCharacter());
    const before = hero.xp;
    hero = on('2026-08-13', hero, 'x', { mode: 'BOTH', weeklyDays: 4 }).character;
    expect(hero.xp - before).toBe(60);
    expect(getRhythm(hero).weeks).toBe(1);
  });

  it('semana parada não tira nada: os dias recomeçam e as semanas cumpridas ficam', () => {
    const hero = ['2026-08-10', '2026-08-11', '2026-08-12'].reduce((h, d) => on(d, h).character, makeCharacter());
    vi.setSystemTime(new Date('2026-09-02T10:00:00-03:00'));
    const back = performDailyCheck(hero).character;
    expect(getRhythm(back)).toMatchObject({ days: 0, reached: false, weeks: 1 });
    expect(back.xp).toBe(hero.xp);
  });

  it('abrir o aplicativo não dá XP nem conta como estudo', () => {
    const hero = makeCharacter({ dailyProgress: { ...makeCharacter().dailyProgress, lastDailyReset: '2026-08-11T12:00:00Z' } });
    const opened = performDailyCheck(hero).character;
    expect(opened.xp).toBe(0);
    expect(getRhythm(opened).days).toBe(0);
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

  it('XP por habilidade cresce a cada ano', () => {
    const xs = SCHOOL_YEAR_ORDER.map(skillXpForYear);
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThan(xs[i - 1]);
    expect(journeyTier(11).name).toBe('Desbravador');
  });
});
