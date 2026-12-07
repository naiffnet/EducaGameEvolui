import { describe, it, expect } from 'vitest';
import {
  summarizeStudentAttendance, findStudentsNeedingCase, applyCaseAction, allowedActions, absencesSinceReturn, followUpDaysLeft,
  DEFAULT_ATTENDANCE_POLICY,
} from '../src/engine/AttendanceRisk';
import { computeCourseResult, computeStudentYearResult, computeClassIndicators, toCsv } from '../src/engine/AcademicResult';
import { parseBnccCode, validateBnccCode, BNCC_GENERAL_COMPETENCIES } from '../src/engine/Bncc';
import { checkSchedule, isFullTime, summarizeSurvey, defaultFamilySurvey } from '../src/engine/SchoolSchedule';
import { verifyPassword, hashPassword } from '../src/engine/AuthUtils';
import { getBestScore, rewardSkillAssessment, SUBJECTS } from '../src/engine/SkillMasteryEngine';
import { INITIAL_SUBJECT_SKILLS } from '../src/db/subjectSkillsSeed';
import { buildYearClosing, computeEvasion, computeEvasionByClass, currentSchoolYear, inSchoolYear, suggestNextClass } from '../src/engine/ReEnrollment';
import type { AttendanceCase, AttendanceRecord, GradeEntry, ReEnrollmentStatus, SkillAssessment, User } from '../src/types';
import { makeCharacter } from './fixtures';

const NOW = new Date('2026-12-07T12:00:00');
const day = (n: number) => new Date(NOW.getTime() - n * 86400000).toISOString().slice(0, 10);
const att = (n: number, present: boolean, justification?: string, studentId = 's'): AttendanceRecord => ({
  id: `a${studentId}${n}`, studentId, schoolClass: '9º Ano A', date: day(n), present, xpGranted: present, recordedByInstructorId: 'p', recordedAt: day(n), justification,
});

describe('segurança do login', () => {
  it('não existe senha mestra nem conta sem senha', () => {
    const hash = hashPassword('segredo-forte', 'ana@escola.com');
    expect(verifyPassword('segredo-forte', 'ana@escola.com', hash)).toBe(true);
    expect(verifyPassword('estudar123', 'ana@escola.com', hash)).toBe(false);
    expect(verifyPassword('estuda123', 'ana@escola.com', hash)).toBe(false);
    expect(verifyPassword('qualquer', 'ana@escola.com', undefined)).toBe(false);
  });
});

describe('busca ativa: risco de abandono', () => {
  it('5 faltas seguidas sem justificativa são risco alto; falta justificada não conta', () => {
    const records = [1, 2, 3, 4, 5].map(n => att(n, false)).concat(att(6, true));
    const s = summarizeStudentAttendance('s', records, NOW);
    expect(s).toMatchObject({ consecutiveUnjustified: 5, risk: 'HIGH' });

    const withMedical = [att(1, false, 'Atestado médico'), att(2, false, 'Atestado médico'), att(3, false), att(4, false), att(5, false), att(6, true)];
    const m = summarizeStudentAttendance('s', withMedical, NOW);
    expect(m.consecutiveUnjustified).toBe(3);
    expect(m.risk).toBe('MEDIUM');
  });

  it('frequência abaixo do mínimo só alerta com dias suficientes de chamada', () => {
    const few = [att(1, true), att(2, false, 'Gripe')];
    expect(summarizeStudentAttendance('s', few, NOW).risk).toBe('NONE');
    const many = Array.from({ length: 12 }, (_, i) => att(i + 1, i % 3 === 0 ? false : i < 4, i % 3 === 0 ? 'Consulta' : undefined));
    const r = summarizeStudentAttendance('s', many, NOW);
    expect(r.rate).toBeLessThan(75);
    expect(r.risk).toBe('HIGH');
  });

  it('respeita as regras da rede (política editável)', () => {
    const records = [1, 2, 3].map(n => att(n, false));
    expect(summarizeStudentAttendance('s', records, NOW, { ...DEFAULT_ATTENDANCE_POLICY, consecutiveAbsences: 3 }).risk).toBe('HIGH');
  });

  it('aluno com caso aberto ou transferido não volta como alerta novo', () => {
    const students = [{ id: 'a' }, { id: 'b' }, { id: 'c', enrollmentStatus: 'TRANSFERRED' }] as User[];
    const records = ['a', 'b', 'c'].flatMap(id => [1, 2, 3, 4, 5].map(n => att(n, false, undefined, id)));
    const open = [{ id: 'k', studentId: 'b', status: 'FAMILY_CONTACTED' } as AttendanceCase];
    expect(findStudentsNeedingCase(students, records, open, NOW).map(s => s.studentId)).toEqual(['a']);
  });
});

describe('busca ativa: fluxo do caso', () => {
  const base: AttendanceCase = {
    id: 'c', studentId: 's', studentName: 'Ana', status: 'OPEN', reason: 'x', openedAt: day(20), openedById: 'p', openedByName: 'P', actions: [],
  };
  const act = (kind: Parameters<typeof applyCaseAction>[1]['kind'], at = new Date(NOW.getTime() - 5 * 86400000).toISOString()) =>
    ({ id: kind, kind, at, byId: 'p', byName: 'P', description: 'ok' });

  it('contato → encaminhamento → retorno com 1 ano de acompanhamento → encerramento', () => {
    let c = applyCaseAction(base, act('FAMILY_CONTACT'));
    expect(c.status).toBe('FAMILY_CONTACTED');
    c = applyCaseAction(c, act('CONSELHO_TUTELAR'));
    expect(c.status).toBe('REFERRED');
    c = applyCaseAction(c, act('RETURNED'));
    expect(c.status).toBe('FOLLOW_UP');
    expect(followUpDaysLeft(c, NOW)).toBe(360);
    expect(allowedActions('FOLLOW_UP')).not.toContain('CONSELHO_TUTELAR');
    c = applyCaseAction(c, act('CLOSED'));
    expect(c.status).toBe('CLOSED');
    expect(applyCaseAction(c, act('NOTE'))).toBe(c);
    expect(c.actions).toHaveLength(4);
  });

  it('conta faltas depois do retorno', () => {
    const c = applyCaseAction(base, act('RETURNED', new Date(`${day(3)}T08:00:00`).toISOString()));
    expect(absencesSinceReturn(c, [att(5, false), att(2, false), att(1, false, 'Atestado')])).toBe(1);
  });
});

describe('resultado final e indicadores', () => {
  const g = (courseId: string, grade: number, term?: 1 | 2 | 3 | 4, kind?: GradeEntry['kind']): GradeEntry =>
    ({ id: `${courseId}${term}${kind}`, courseId, courseName: courseId, grade, concept: 'Bom', instructorName: 'P', date: day(1), term, kind });

  it('média dos bimestres; recuperação substitui a média quando for maior', () => {
    const r = computeCourseResult('mat', 'Mat', [g('mat', 5, 1), g('mat', 5, 2), g('mat', 4, 3), g('mat', 6, 4)]);
    expect(r).toMatchObject({ average: 5, finalGrade: 5, status: 'IN_PROGRESS' });
    const rec = computeCourseResult('mat', 'Mat', [g('mat', 5, 1), g('mat', 5, 2), g('mat', 4, 3), g('mat', 6, 4), g('mat', 7, undefined, 'RECUPERACAO')]);
    expect(rec).toMatchObject({ recovery: 7, finalGrade: 7, status: 'PASSED' });
    const failed = computeCourseResult('mat', 'Mat', [g('mat', 3, 1), g('mat', 3, 2), g('mat', 3, 3), g('mat', 3, 4), g('mat', 4, undefined, 'RECUPERACAO')]);
    expect(failed.status).toBe('FAILED');
  });

  it('nota antiga sem bimestre conta como 1º bimestre', () => {
    expect(computeCourseResult('a', 'A', [g('a', 8)]).terms).toEqual([8, null, null, null]);
  });

  it('situação do aluno: frequência abaixo de 75% reprova mesmo com notas boas; abandono e transferência', () => {
    const courses = [{ id: 'a', title: 'A' }];
    const grades = [1, 2, 3, 4].map(t => g('a', 8, t as 1));
    const attendance = Array.from({ length: 10 }, (_, i) => att(i + 1, i < 7));
    expect(computeStudentYearResult({}, courses, grades, attendance).status).toBe('FAILED_ATTENDANCE');
    expect(computeStudentYearResult({}, courses, grades, attendance.map(a => ({ ...a, present: true }))).status).toBe('PASSED');
    expect(computeStudentYearResult({}, courses, grades.slice(0, 2), []).status).toBe('IN_PROGRESS');
    expect(computeStudentYearResult({ enrollmentStatus: 'DROPPED_OUT' }, courses, grades, []).status).toBe('DROPPED_OUT');
  });

  it('taxas sobre a matrícula final (sem transferidos)', () => {
    const res = (status: Parameters<typeof computeClassIndicators>[1][number]['result']['status'], rate: number | null = 90) =>
      ({ student: { id: status }, result: { status, courses: [], attendanceRate: rate }, atRisk: false, skillsPercent: 50 });
    const i = computeClassIndicators('9A', [res('PASSED'), res('PASSED'), res('FAILED_GRADES'), res('DROPPED_OUT', 40), res('TRANSFERRED')]);
    expect(i).toMatchObject({ enrolled: 5, transferred: 1, passRate: 50, failRate: 25, dropoutRate: 25, retentionRate: 75, attendanceRate: 78 });
  });

  it('CSV em português abre certo no Excel', () => {
    const csv = toCsv([['Turma', 'Taxa'], ['9º Ano; A', 52.5]]);
    expect(csv.startsWith('﻿')).toBe(true);
    expect(csv).toContain('"9º Ano; A";52,5');
  });
});

describe('BNCC', () => {
  it('lê códigos de ano, de bloco de anos e do Ensino Médio', () => {
    expect(parseBnccCode('EF04MA10')).toMatchObject({ stage: 'EF', years: [4], subjects: ['MATEMATICA'], number: 10 });
    expect(parseBnccCode('ef67ef01')?.years).toEqual([6, 7]);
    expect(parseBnccCode('EF35LP01')?.years).toEqual([3, 4, 5]);
    expect(parseBnccCode('EM13MAT101')?.subjects).toEqual(['MATEMATICA']);
    expect(parseBnccCode('EF10MA01')).toBeNull();
    expect(parseBnccCode('XYZ')).toBeNull();
  });

  it('valida o código contra a disciplina e o ano da habilidade', () => {
    expect(validateBnccCode('EF04MA10', 'MATEMATICA', 'EF4')).toBeNull();
    expect(validateBnccCode('EF04MA10', 'MATEMATICA', 'EF5')).toMatch(/4º ano/);
    expect(validateBnccCode('EF04MA10', 'PORTUGUES', 'EF4')).toMatch(/componente/);
    expect(validateBnccCode('EF35LP03', 'PORTUGUES', 'EF5')).toBeNull();
    expect(validateBnccCode('', 'PORTUGUES', 'EF5')).toBeNull();
  });

  it('todas as habilidades do catálogo inicial têm código BNCC', () => {
    expect(INITIAL_SUBJECT_SKILLS.filter(s => !s.bnccCode).map(s => s.id)).toEqual([]);
  });

  it('o catálogo inicial tem códigos válidos, competências de 1 a 10 e cobre a alfabetização e o Ensino Religioso', () => {
    for (const s of INITIAL_SUBJECT_SKILLS) {
      if (s.bnccCode) expect(validateBnccCode(s.bnccCode, s.subject, s.schoolYear), `${s.id} ${s.bnccCode}`).toBeNull();
      for (const c of s.competencies ?? []) expect(c).toBeGreaterThanOrEqual(1), expect(c).toBeLessThanOrEqual(10);
      expect(SUBJECTS[s.subject]).toBeDefined();
    }
    for (const y of ['EF1', 'EF2', 'EF3', 'EF4']) {
      expect(INITIAL_SUBJECT_SKILLS.some(s => s.schoolYear === y && s.subject === 'PORTUGUES'), y).toBe(true);
    }
    expect(INITIAL_SUBJECT_SKILLS.some(s => s.subject === 'ENSINO_RELIGIOSO')).toBe(true);
    expect(BNCC_GENERAL_COMPETENCIES.map(c => c.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('avaliação diagnóstica fica no histórico, mas não conta para domínio nem dá XP', () => {
    const skill = INITIAL_SUBJECT_SKILLS[0];
    const diag: SkillAssessment = { id: 'd', studentId: 's', skillId: skill.id, score: 10, assessedById: 'p', assessedByName: 'P', assessedAt: day(1), kind: 'DIAGNOSTIC' };
    expect(getBestScore([diag], skill.id)).toBeNull();
    const r = rewardSkillAssessment(makeCharacter(), skill, INITIAL_SUBJECT_SKILLS, [], diag);
    expect([r.xpGained, r.masteredNow]).toEqual([0, false]);
  });
});

describe('encerramento do ano, rematrícula e evasão', () => {
  const r = (id: string, schoolClass: string, status: Parameters<typeof suggestNextClass>[1]) =>
    ({ student: { id, name: id, schoolClass }, result: { status, courses: [], attendanceRate: 90 } });

  it('sugere a turma do ano seguinte; reprovado repete; 9º ano vai para a 1ª série', () => {
    expect(suggestNextClass('8º Ano A', 'PASSED')).toBe('9º Ano A');
    expect(suggestNextClass('8º Ano A', 'FAILED_GRADES')).toBe('8º Ano A');
    expect(suggestNextClass('9º Ano B', 'PASSED')).toBe('1ª Série B');
    expect(suggestNextClass('1ª Série A', 'PASSED')).toBe('2ª Série A');
    expect(suggestNextClass('3ª Série A', 'PASSED')).toBeUndefined();
  });

  it('transferidos e concluintes do Ensino Médio ficam fora da base da evasão', () => {
    const closing = buildYearClosing(2026, [
      r('a', '8º Ano A', 'PASSED'), r('b', '8º Ano A', 'FAILED_ATTENDANCE'), r('c', '8º Ano A', 'DROPPED_OUT'),
      r('d', '8º Ano A', 'TRANSFERRED'), r('e', '3ª Série A', 'PASSED'),
    ], { id: 'u', name: 'Coord' }, NOW);
    expect(closing.rows.map(x => x.reEnrollment)).toEqual(['PENDING', 'PENDING', 'PENDING', 'TRANSFERRED_OUT', 'COMPLETED']);
    const set = (id: string, s: ReEnrollmentStatus) => { closing.rows.find(x => x.studentId === id)!.reEnrollment = s; };
    set('a', 'RE_ENROLLED');
    set('b', 'NOT_RE_ENROLLED');
    const partial = computeEvasionByClass(closing).total;
    expect(partial).toMatchObject({ base: 3, reEnrolled: 1, notReEnrolled: 1, pending: 1, evasionRate: 33.3 });
    set('c', 'NOT_RE_ENROLLED');
    expect(computeEvasion('8A', closing.rows.filter(x => x.schoolClass === '8º Ano A'))).toMatchObject({ base: 3, evasionRate: 66.7, pending: 0 });
  });

  it('só conta notas e chamadas do ano letivo', () => {
    expect(inSchoolYear('2026-03-10T10:00:00.000Z', 2026)).toBe(true);
    expect(inSchoolYear('2025-12-01', 2026)).toBe(false);
    expect(currentSchoolYear(undefined, NOW)).toBe(2026);
    expect(currentSchoolYear(2027, NOW)).toBe(2027);
  });
});

describe('tempo integral e escuta das famílias', () => {
  it('tempo integral exige 7h por dia ou 35h por semana e atividades da jornada ampliada', () => {
    const base = { schoolClass: '6A', shift: 'INTEGRAL' as const, dailyHours: 6, daysPerWeek: 5, activities: [] };
    expect(checkSchedule(base)).toHaveLength(2);
    const ok = { ...base, dailyHours: 7, activities: [{ id: 'a', title: 'Robótica', area: 'Ciências', weeklyHours: 4 }] };
    expect(checkSchedule(ok)).toEqual([]);
    expect(isFullTime(ok)).toBe(true);
    expect(checkSchedule({ ...base, shift: 'MANHA', dailyHours: 4 })).toEqual([]);
  });

  it('resume as respostas sem identificar quem respondeu', () => {
    const survey = defaultFamilySurvey('Coord', NOW);
    const r = (g: string, a: Record<string, number | string>) => ({ id: g, surveyId: survey.id, guardianId: g, answers: a, answeredAt: day(1) });
    const sum = summarizeSurvey(survey, [r('g1', { q1: 5, q5: 'Mais oficinas' }), r('g2', { q1: 3 })]);
    expect(sum.total).toBe(2);
    expect(sum.questions[0]).toMatchObject({ average: 4, distribution: [0, 0, 1, 0, 1] });
    expect(sum.questions[4].texts).toEqual(['Mais oficinas']);
  });
});
