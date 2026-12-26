import { describe, expect, it } from 'vitest';
import { getQuests } from '../src/engine/DailyQuest';
import { getMissionBoard, submitMission } from '../src/engine/MissionEngine';
import { buildRescueMission, studentsToRescue } from '../src/engine/RescueMission';
import type { SkillAssessment, SubjectSkill } from '../src/types';
import { makeMission, makeStudent, makeSubmission } from './fixtures';

const skill: SubjectSkill = {
  id: 'sk-1', subject: 'MATEMATICA', schoolYear: 'EF9', title: 'Equações', description: 'Resolver equações.', prerequisiteIds: [], masteryThreshold: 7, xpReward: 100,
};
const score = (studentId: string, value: number): SkillAssessment => ({
  id: `a-${studentId}`, studentId, skillId: 'sk-1', score: value, assessedById: 't', assessedByName: 'T', assessedAt: '2026-08-01T10:00:00Z',
});
const [tried, mastered, never] = ['tentou', 'dominou', 'nunca'].map(id => makeStudent({ id }));
const base = { skill, skills: [skill], assessments: [score('tentou', 5), score('dominou', 8)], missions: [], submissions: [] };
const teacher = { id: 't', name: 'T' };

describe('Missão de Resgate', () => {
  it('é para quem tentou e ainda não dominou', () => {
    expect(studentsToRescue([tried, mastered, never], base).map(s => s.id)).toEqual(['tentou']);
  });

  it('não repete enquanto há resgate em aberto; aprovado sem domínio, pode haver outro', () => {
    const mission = buildRescueMission(skill, ['tentou'], teacher, 'course-1');
    expect(studentsToRescue([tried], { ...base, missions: [mission] })).toEqual([]);
    const done = makeSubmission({ missionId: mission.id, studentId: 'tentou', status: 'APPROVED' });
    expect(studentsToRescue([tried], { ...base, missions: [mission], submissions: [done] })).toHaveLength(1);
    const later = new Date(Date.now() + 20 * 24 * 60 * 60 * 1000);
    expect(studentsToRescue([tried], { ...base, missions: [mission] }, later)).toHaveLength(1);
  });

  it('vem antes das outras missões e vira a quest do dia', () => {
    const rescue = buildRescueMission(skill, ['tentou'], teacher, '');
    const urgent = makeMission({ id: 'urgente', dueAt: new Date(Date.now() + 60_000).toISOString() });
    const missions = [urgent, rescue];
    expect(getMissionBoard(missions, [], tried).map(m => m.id)).toEqual([rescue.id, 'urgente']);
    expect(getMissionBoard(missions, [], never).map(m => m.id)).toEqual(['urgente']);
    expect(getQuests({ student: tried, missions, submissions: [], courses: [], progress: [], journal: [] })[0].kind).toBe('rescue');
  });

  it('a forma de entrega é a que o professor definiu; a entrega do aluno não a altera', () => {
    const mission = buildRescueMission(skill, ['tentou'], teacher, '', 'BUILD');
    expect(mission.path).toBe('BUILD');
    expect(submitMission(mission, 'tentou', 'Maquete')).not.toHaveProperty('path');
  });
});
