import { describe, it, expect } from 'vitest';
import {
  buildFamilyAlerts, buildRecentAchievements, buildHomeTips, summarizeMissions, attendanceStats, latestSubmissions,
  masteredSkillsTimeline, type FamilyAlertInput,
} from '../src/engine/FamilyInsights';
import { heroEventForMission } from '../src/engine/HeroEvents';
import { getHeroFamily } from '../src/engine/HeroCatalog';
import type { AttendanceRecord, GradeEntry, Invoice, MissionSubmission, SkillAssessment, SubjectSkill } from '../src/types';
import type { SubjectProgress } from '../src/engine/SkillMasteryEngine';

const NOW = new Date('2026-12-07T12:00:00');
const day = (n: number) => new Date(NOW.getTime() - n * 86400000).toISOString().slice(0, 10);

const att = (n: number, present: boolean): AttendanceRecord => ({
  id: `a${n}`, studentId: 's', schoolClass: '9º Ano A', date: day(n), present, xpGranted: present, recordedByInstructorId: 'p', recordedAt: day(n),
});
const sub = (id: string, missionId: string, status: MissionSubmission['status'], when: number, extra: Partial<MissionSubmission> = {}): MissionSubmission => ({
  id, missionId, missionTitle: `Missão ${missionId}`, studentId: 's', status, submittedAt: new Date(NOW.getTime() - when * 86400000).toISOString(), ...extra,
});
const grade = (id: string, g: number): GradeEntry => ({ id, courseId: id, courseName: `Curso ${id}`, grade: g, concept: 'Bom', instructorName: 'Prof. X', date: day(3) });

const base = (o: Partial<FamilyAlertInput> = {}): FamilyAlertInput => ({
  now: NOW, grades: [], attendance: [], invoices: [], submissions: [], notes: [],
  show: { financial: true, attendance: true, grades: true, missions: true }, ...o,
});

describe('acompanhamento da família: pontos de atenção', () => {
  it('sem problemas não gera alertas', () => {
    expect(buildFamilyAlerts(base({ grades: [grade('g', 8)], attendance: [att(1, true)] }))).toEqual([]);
  });

  it('nota baixa, frequência abaixo de 75% e mensalidade atrasada, com o mais grave primeiro', () => {
    const invoices: Invoice[] = [{ id: 'i', studentId: 's', description: 'Mensalidade', amount: 450, dueDate: day(10), status: 'OVERDUE', createdAt: day(40) }];
    const tenDays = Array.from({ length: 10 }, (_, i) => att(i + 1, i >= 6)); // 6 faltas em 10 dias = 40%
    const alerts = buildFamilyAlerts(base({ grades: [grade('g', 4.5)], attendance: tenDays, invoices }));
    expect(alerts.map(a => a.id)).toEqual(['attendance-rate', 'invoices-overdue', 'grade-g']);
    expect(alerts[0].title).toBe('Frequência de 40%');
    expect(alerts[1].detail).toBe('Total de R$ 450,00.');
  });

  it('com poucos dias de chamada não alarma pela porcentagem; só avisa faltas recentes repetidas', () => {
    expect(buildFamilyAlerts(base({ attendance: [att(1, false)] }))).toEqual([]);
    const two = buildFamilyAlerts(base({ attendance: [att(1, false), att(3, false), att(4, true)] }));
    expect(two.map(a => [a.id, a.level])).toEqual([['attendance-recent', 'warning']]);
  });

  it('respeita os módulos contratados (sem financeiro, sem alerta de mensalidade)', () => {
    const invoices: Invoice[] = [{ id: 'i', studentId: 's', description: 'M', amount: 1, dueDate: day(1), status: 'OVERDUE', createdAt: day(1) }];
    const alerts = buildFamilyAlerts(base({ invoices, show: { financial: false, attendance: true, grades: true, missions: true } }));
    expect(alerts).toEqual([]);
  });

  it('missão devolvida só conta se a última tentativa ainda é a devolvida', () => {
    const redone = [sub('1', 'm', 'REJECTED', 5, { reviewNote: 'Faltou a explicação' }), sub('2', 'm', 'PENDING', 1)];
    expect(buildFamilyAlerts(base({ submissions: redone }))).toEqual([]);
    const pending = buildFamilyAlerts(base({ submissions: [sub('1', 'm', 'REJECTED', 5, { reviewNote: 'Faltou a explicação' })] }));
    expect(pending[0].title).toBe('Missão para refazer: Missão m');
    expect(pending[0].detail).toContain('Faltou a explicação');
  });

  it('parecer dos últimos 14 dias aparece como novidade', () => {
    const notes = [{ id: 'n1', teacherName: 'Prof. Ana', text: 'Ótima participação', date: day(2) }, { id: 'n2', teacherName: 'Prof. B', text: 'antigo', date: day(40) }];
    const alerts = buildFamilyAlerts(base({ notes }));
    expect(alerts.map(a => a.id)).toEqual(['note-n1']);
    expect(alerts[0].level).toBe('info');
  });
});

describe('acompanhamento da família: missões, frequência e conquistas', () => {
  it('conta a situação pela última entrega de cada missão', () => {
    const s = summarizeMissions([sub('1', 'a', 'REJECTED', 5), sub('2', 'a', 'APPROVED', 1), sub('3', 'b', 'PENDING', 2)]);
    expect([s.approved, s.pending, s.rejected]).toEqual([1, 1, 0]);
    expect(latestSubmissions([sub('1', 'a', 'REJECTED', 5), sub('2', 'a', 'APPROVED', 1)])[0].id).toBe('2');
  });

  it('frequência sem chamadas fica indefinida (não mostra 100% falso)', () => {
    expect(attendanceStats([], NOW).rate).toBeNull();
    expect(attendanceStats([att(1, true), att(2, false)], NOW)).toMatchObject({ rate: 50, recentAbsences: 1 });
  });

  it('conquistas juntam animações e missões aprovadas sem repetir, da mais nova para a mais antiga', () => {
    const ev = { ...heroEventForMission('s', 'Missão a', 40, 0, new Date(NOW.getTime() - 86400000)), id: 'e1' };
    const list = buildRecentAchievements([ev], [sub('1', 'a', 'APPROVED', 1), sub('2', 'b', 'APPROVED', 3, { reviewedAt: day(3) })]);
    expect(list.map(a => a.id)).toEqual(['e1', 'sub-2']);
    expect(list[0].detail).toBe('+40 XP');
  });
});

describe('acompanhamento da família: habilidades dominadas no histórico', () => {
  it('usa a primeira nota que atingiu o domínio e não repete o que já veio da animação', () => {
    const skills = [
      { id: 'k1', subject: 'MATEMATICA', schoolYear: 'EF9', title: 'Frações', description: '', prerequisiteIds: [], masteryThreshold: 7, xpReward: 50 },
      { id: 'k2', subject: 'MATEMATICA', schoolYear: 'EF9', title: 'Equações', description: '', prerequisiteIds: [], masteryThreshold: 7, xpReward: 50 },
    ] as SubjectSkill[];
    const a = (id: string, skillId: string, score: number, d: number) =>
      ({ id, studentId: 's', skillId, score, assessedById: 'p', assessedByName: 'P', assessedAt: new Date(NOW.getTime() - d * 86400000).toISOString() }) as SkillAssessment;
    const timeline = masteredSkillsTimeline(skills, [a('1', 'k1', 6, 9), a('2', 'k1', 8, 5), a('3', 'k1', 9.5, 1), a('4', 'k2', 5, 2)]);
    expect(timeline).toEqual([{ id: 'k1', title: 'Frações', date: a('2', 'k1', 8, 5).assessedAt, score: 8 }]);

    const fromEvent = { ...heroEventForMission('s', 'x'), id: 'e', kind: 'skill_mastered' as const, title: 'Frações' };
    expect(buildRecentAchievements([fromEvent], [], timeline).map(x => x.id)).toEqual(['e']);
    expect(buildRecentAchievements([], [], timeline)[0]).toMatchObject({ id: 'skill-k1', title: 'Habilidade dominada! Frações', detail: 'Nota 8.0' });
  });
});

describe('acompanhamento da família: como ajudar em casa', () => {
  it('usa o jeito de aprender da família do herói e prioriza habilidades em andamento', () => {
    const skill = (id: string) => ({ id, subject: 'MATEMATICA', schoolYear: 'EF9', title: id, description: '', prerequisiteIds: [], masteryThreshold: 7, xpReward: 50 }) as const;
    const progress = [
      { subject: 'PORTUGUES', info: { label: 'Língua Portuguesa', emoji: '📖' }, total: 1, mastered: 0, percent: 0, skills: [{ skill: skill('Leitura'), status: 'AVAILABLE', bestScore: null, stars: 0, attempts: 0, missingPrerequisites: [] }] },
      { subject: 'MATEMATICA', info: { label: 'Matemática', emoji: '🔢' }, total: 2, mastered: 1, percent: 50, skills: [
        { skill: skill('Frações'), status: 'MASTERED', bestScore: 9, stars: 2, attempts: 1, missingPrerequisites: [] },
        { skill: skill('Equações'), status: 'IN_PROGRESS', bestScore: 5, stars: 0, attempts: 1, missingPrerequisites: [] },
      ] },
    ] as unknown as SubjectProgress[];
    const tips = buildHomeTips(getHeroFamily('ARCANISTA'), progress);
    expect(tips.learningStyle).toBe(getHeroFamily('ARCANISTA').learningStyle);
    expect(tips.nextSkills.map(s => s.title)).toEqual(['Equações', 'Leitura']);
    expect(buildHomeTips(undefined, null)).toEqual({ learningStyle: undefined, strengths: [], encourage: [], nextSkills: [] });
  });
});
