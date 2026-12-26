import { describe, expect, it } from 'vitest';
import { buildWeeklyNote, weeklyNoteText } from '../src/engine/FamilyWeekly';
import { OBSERVATION_ASPECTS, competencyOf, observationsOf } from '../src/engine/MasterObservations';
import { readCollection, ruleFor } from '../src/engine/AccessRules';
import type { AttendanceRecord, MasterObservation } from '../src/types';
import { makeSubmission } from './fixtures';

const day = (date: string, present = true) => ({ id: date, studentId: 'a', date, present, schoolClass: '9º Ano A' }) as AttendanceRecord;
const seen = (o: Partial<MasterObservation> = {}): MasterObservation => ({
  id: 'o1', studentId: 'a', aspect: 'COOPERATION', seen: 'Ajudou o grupo.', authorId: 'p', authorName: 'Prof. Lia', createdAt: '2026-08-12T14:00:00Z', ...o,
});
const FRIDAY = new Date('2026-08-14T18:00:00-03:00');

describe('recado da semana', () => {
  it('resume frequência, entregas, conquistas e observações da semana', () => {
    const note = buildWeeklyNote({
      firstName: 'Ana', observations: [seen()],
      attendance: [day('2026-08-07', false), day('2026-08-10'), day('2026-08-11'), day('2026-08-12', false)],
      submissions: [makeSubmission({ submittedAt: '2026-08-11T10:00:00Z', status: 'APPROVED' }), makeSubmission({ missionId: 'x', submittedAt: '2026-08-01T10:00:00Z' })],
      mastered: [{ title: 'Potências', date: '2026-08-12T10:00:00Z' }],
    }, FRIDAY);
    expect(note.lines.map(l => l.text)).toEqual([
      'Ana esteve na escola em 2 de 3 dias de chamada.', 'Entregou 1 missão; 1 já foi aprovada.', 'Dominou: Potências.', 'Prof. Lia viu: Ajudou o grupo.',
    ]);
    expect(note.talk).toContain('Potências');
    expect(weeklyNoteText('Ana', note)).toContain('Para conversar em casa');
  });

  it('de segunda a quinta fala da semana que terminou', () => {
    const note = buildWeeklyNote({ firstName: 'Ana', observations: [], attendance: [day('2026-08-10'), day('2026-08-17')] }, new Date('2026-08-18T09:00:00-03:00'));
    expect(note.from.toISOString()).toBe('2026-08-10T03:00:00.000Z');
    expect(note.lines[0].text).toContain('1 de 1 dia');
  });

  it('semana sem registros não inventa nada', () => {
    const note = buildWeeklyNote({ firstName: 'Ana', observations: [] }, FRIDAY);
    expect(note.lines).toEqual([]);
    expect(weeklyNoteText('Ana', note)).toContain('Nenhum registro novo');
  });
});

describe('Observação do Mestre', () => {
  it('cada aspecto aponta uma competência geral da BNCC', () => {
    for (const a of Object.keys(OBSERVATION_ASPECTS) as (keyof typeof OBSERVATION_ASPECTS)[]) expect(competencyOf(a)).toMatch(/^Competência geral \d+ da BNCC: ./);
  });
  it('é lida pelo aluno e pela família dele, nunca pelos colegas', () => {
    const read = (id: string, role: 'STUDENT' | 'GUARDIAN', linked: string[] = []) =>
      readCollection(ruleFor('lms_master_observations')!, [seen()], { id, role }, { linkedStudentIds: new Set(linked) }).length;
    expect([read('a', 'STUDENT'), read('b', 'STUDENT'), read('g', 'GUARDIAN', ['a']), read('g', 'GUARDIAN')]).toEqual([1, 0, 1, 0]);
    expect(observationsOf('a', [seen(), seen({ id: 'o2', createdAt: '2026-09-01T00:00:00Z' }), seen({ studentId: 'b' })]).map(o => o.id)).toEqual(['o2', 'o1']);
  });
});
