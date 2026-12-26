import type { SchoolYear, Subject, SubjectSkill } from '../../../types';
import { skillXpForYear } from '../../../engine/HeroJourney';

/** Habilidade em edição no formulário */
export type Draft = Omit<SubjectSkill, 'id'> & { id?: string };

export const emptyDraft = (subject: Subject, schoolYear: SchoolYear): Draft => ({
  subject, schoolYear, title: '', description: '', prerequisiteIds: [], masteryThreshold: 7, xpReward: skillXpForYear(schoolYear), bnccCode: '', competencies: [],
});
