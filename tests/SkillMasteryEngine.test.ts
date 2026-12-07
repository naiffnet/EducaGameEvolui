import { describe, it, expect } from 'vitest';
import {
  parseSchoolYear,
  getSkillStatus,
  getMasteryStars,
  buildSubjectProgress,
  rewardSkillAssessment,
} from '../src/engine/SkillMasteryEngine';
import { personalBestXp, subjectCompleteXp } from '../src/engine/HeroJourney';
import type { SkillAssessment, SubjectSkill } from '../src/types';
import { INITIAL_SUBJECT_SKILLS } from '../src/db/subjectSkillsSeed';
import { makeCharacter } from './fixtures';

const skillA: SubjectSkill = {
  id: 'a', subject: 'MATEMATICA', schoolYear: 'EF9', title: 'Potências', description: '',
  prerequisiteIds: [], masteryThreshold: 7, xpReward: 60,
};
const skillB: SubjectSkill = { ...skillA, id: 'b', title: 'Equações', prerequisiteIds: ['a'], xpReward: 80 };
const skills = [skillA, skillB];

let seq = 0;
const assess = (skillId: string, score: number): SkillAssessment => ({
  id: `as-${seq++}`, studentId: 's1', skillId, score,
  assessedById: 't', assessedByName: 'Prof', assessedAt: new Date(2026, 0, 1 + seq).toISOString(),
});

describe('parseSchoolYear', () => {
  it.each([
    ['9º Ano A', 'EF9'],
    ['6º ano', 'EF6'],
    ['1ª Série B', 'EM1'],
    ['2º Ano EM', 'EM2'],
    ['3º ano do Ensino Médio', 'EM3'],
    ['10º Ano B', 'EM1'],
    ['Turma sem número', null],
    [undefined, null],
  ])('%s → %s', (input, expected) => {
    expect(parseSchoolYear(input)).toBe(expected);
  });
});

describe('situação da habilidade', () => {
  it('fica bloqueada até o pré-requisito ser dominado', () => {
    expect(getSkillStatus(skillB, [], skills)).toBe('LOCKED');
    expect(getSkillStatus(skillB, [assess('a', 6)], skills)).toBe('LOCKED');
    expect(getSkillStatus(skillB, [assess('a', 7)], skills)).toBe('AVAILABLE');
  });

  it('vale a melhor nota do histórico', () => {
    const history = [assess('a', 9), assess('a', 4)];
    expect(getSkillStatus(skillA, history, skills)).toBe('MASTERED');
  });

  it('nota abaixo da mínima deixa em progresso', () => {
    expect(getSkillStatus(skillA, [assess('a', 5)], skills)).toBe('IN_PROGRESS');
  });

  it('estrelas por faixa de nota', () => {
    expect(getMasteryStars(skillA, 6.9)).toBe(0);
    expect(getMasteryStars(skillA, 7)).toBe(1);
    expect(getMasteryStars(skillA, 8.5)).toBe(2);
    expect(getMasteryStars(skillA, 9.5)).toBe(3);
  });
});

describe('buildSubjectProgress', () => {
  it('agrupa por disciplina e conta as dominadas', () => {
    const [math] = buildSubjectProgress(skills, [assess('a', 8)], 's1', 'EF9');
    expect(math.subject).toBe('MATEMATICA');
    expect(math.mastered).toBe(1);
    expect(math.total).toBe(2);
    expect(math.percent).toBe(50);
    expect(math.skills[1].status).toBe('AVAILABLE');
  });

  it('ignora avaliações de outros alunos', () => {
    const other = { ...assess('a', 10), studentId: 'outro' };
    const [math] = buildSubjectProgress(skills, [other], 's1', 'EF9');
    expect(math.mastered).toBe(0);
  });
});

describe('recompensas da avaliação', () => {
  it('domínio concede XP da habilidade, marco e +1 no atributo', () => {
    const char = makeCharacter();
    const r = rewardSkillAssessment(char, skillA, skills, [], assess('a', 8));
    expect(r.masteredNow).toBe(true);
    expect(r.xpGained).toBe(60);
    expect(r.attributeBonus).toEqual({ attribute: 'intelligence', amount: 1 });
    expect(r.character.stats.intelligence).toBe(char.stats.intelligence + 1);
    expect(r.newMilestones.some(m => m.source === 'skill_mastered' && m.relatedEntityId === 'a')).toBe(true);
  });

  it('nota abaixo da mínima na primeira tentativa não dá recompensa', () => {
    const r = rewardSkillAssessment(makeCharacter(), skillA, skills, [], assess('a', 5));
    expect(r.xpGained).toBe(0);
    expect(r.masteredNow).toBe(false);
    expect(r.personalBest).toBe(false);
  });

  it('superação: melhorar 1 ponto vale XP mesmo abaixo da mínima', () => {
    const r = rewardSkillAssessment(makeCharacter(), skillA, skills, [assess('a', 4)], assess('a', 5.5));
    expect(r.personalBest).toBe(true);
    expect(r.masteredNow).toBe(false);
    // Metade do XP da habilidade do 9º ano (90)
    expect(r.xpGained).toBe(personalBestXp('EF9'));
    expect(r.xpGained).toBe(45);
  });

  it('melhora menor que 1 ponto não conta como superação', () => {
    const r = rewardSkillAssessment(makeCharacter(), skillA, skills, [assess('a', 5)], assess('a', 5.8));
    expect(r.personalBest).toBe(false);
    expect(r.xpGained).toBe(0);
  });

  it('dominar de novo uma habilidade já dominada não paga outra vez', () => {
    const first = rewardSkillAssessment(makeCharacter(), skillA, skills, [], assess('a', 7));
    const prev = [assess('a', 7)];
    const second = rewardSkillAssessment(first.character, skillA, skills, prev, assess('a', 7.5));
    expect(second.masteredNow).toBe(false);
    expect(second.xpGained).toBe(0);
    expect(second.character.stats.intelligence).toBe(first.character.stats.intelligence);
  });

  it('dominar a última habilidade da trilha dá o marco de herói Mestre da disciplina', () => {
    const afterA = rewardSkillAssessment(makeCharacter(), skillA, skills, [], assess('a', 8));
    const r = rewardSkillAssessment(afterA.character, skillB, skills, [assess('a', 8)], assess('b', 9));
    expect(r.subjectCompletedNow).toBe(true);
    expect(r.xpGained).toBe(80 + subjectCompleteXp('EF9'));
    expect(r.newMilestones.some(m => m.type === 'HERO' && m.relatedEntityId === 'subject-complete-MATEMATICA-EF9')).toBe(true);
  });
});

describe('catálogo inicial', () => {
  it('todos os pré-requisitos existem e são da mesma disciplina e ano', () => {
    for (const s of INITIAL_SUBJECT_SKILLS) {
      for (const pre of s.prerequisiteIds) {
        const p = INITIAL_SUBJECT_SKILLS.find(x => x.id === pre);
        expect(p, `${s.id} → ${pre}`).toBeDefined();
        expect(p!.subject).toBe(s.subject);
        expect(p!.schoolYear).toBe(s.schoolYear);
      }
    }
  });

  it('ids são únicos', () => {
    const ids = INITIAL_SUBJECT_SKILLS.map(s => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
