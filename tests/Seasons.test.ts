import { describe, expect, it } from 'vitest';
import { buildSeasonMap, chapterOpensOn, draftChapters, seasonEnd, seasonOf } from '../src/engine/Seasons';
import { mergeWrite, ruleFor } from '../src/engine/AccessRules';
import type { Season } from '../src/types';
import { makeSubmission } from './fixtures';

const season = (o: Partial<Season> = {}): Season => ({
  id: 's', title: 'T', subject: 'CIENCIAS', schoolClass: '9º Ano A', startsOn: '2026-08-03', weeks: 7, authorId: 'p', authorName: 'P', createdAt: '2026-08-01T00:00:00Z',
  chapters: draftChapters('a energia').map((c, i) => ({ ...c, id: `c${i}`, missionId: i === 1 ? 'mission-1' : undefined })), ...o,
});
const at = (day: string) => new Date(`${day}T12:00:00-03:00`);

describe('temporadas', () => {
  it('espalha os capítulos pelas semanas e termina no fim da última', () => {
    expect(season().chapters.map((_, i) => chapterOpensOn(season(), i))).toEqual(['2026-08-03', '2026-08-10', '2026-08-17', '2026-08-31', '2026-09-07']);
    expect(seasonEnd(season())).toBe('2026-09-20');
  });

  it('o capítulo abre pelo calendário, mesmo sem a missão anterior', () => {
    const map = buildSeasonMap(season(), 'a', [], at('2026-08-17'));
    expect(map.stops.map(s => s.status)).toEqual(['done', 'open', 'done', 'coming', 'coming']);
    expect([map.current, map.finished]).toEqual([2, false]);
  });

  it('a missão aprovada conclui o capítulo, também pela guilda, e o mapa não fecha no fim', () => {
    const sent = makeSubmission({ missionId: 'mission-1', studentId: 'x', guildMemberIds: ['x', 'a'], status: 'APPROVED' });
    const map = buildSeasonMap(season(), 'a', [sent], at('2026-10-01'));
    expect(map.stops.every(s => s.status === 'done')).toBe(true);
    expect(map.finished).toBe(true);
  });

  it('a turma vê a temporada que começou por último', () => {
    const all = [season({ id: 'velha', startsOn: '2026-06-01' }), season(), season({ id: 'futura', startsOn: '2026-10-05' }), season({ id: 'outra', schoolClass: '9º Ano B' })];
    expect(seasonOf('9º Ano A', all, at('2026-08-20'))?.id).toBe('s');
    expect(seasonOf(undefined, all, at('2026-08-20'))).toBeUndefined();
  });

  it('só o autor ou a gestão mudam a história', () => {
    const write = (id: string, role: 'INSTRUCTOR' | 'STUDENT' | 'ADMIN') =>
      mergeWrite(ruleFor('lms_seasons')!, [season()], [season({ title: 'Outro' })], { id, role }, { linkedStudentIds: new Set() }).denied.length;
    expect([write('p', 'INSTRUCTOR'), write('q', 'INSTRUCTOR'), write('a', 'STUDENT'), write('d', 'ADMIN')]).toEqual([0, 1, 1, 0]);
  });
});
