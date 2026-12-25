import type { SubjectSkill, SkillAssessment } from '../../types';
import { collection } from '../collection';
import { KEYS, readJsonOr, writeJson } from '../storage';
import { INITIAL_SUBJECT_SKILLS, INITIAL_SKILL_ASSESSMENTS } from '../subjectSkillsSeed';

const assessments = collection<SkillAssessment>(KEYS.SKILL_ASSESSMENTS, { fallback: INITIAL_SKILL_ASSESSMENTS, tolerant: true });

/** Habilidades por matéria e avaliações */
export const skillsRepository = {
  getSubjectSkills(): SubjectSkill[] {
    // Catálogo salvo antes dos códigos BNCC: completa só o que falta, sem desfazer edições da escola
    const saved = readJsonOr<SubjectSkill[] | null>(KEYS.SUBJECT_SKILLS, null);
    if (!saved) return INITIAL_SUBJECT_SKILLS;
    const seed = new Map(INITIAL_SUBJECT_SKILLS.map(s => [s.id, s]));
    return saved.map(s => {
      const base = seed.get(s.id);
      if (!base || s.bnccCode || !base.bnccCode) return s;
      return { ...s, bnccCode: base.bnccCode, competencies: s.competencies ?? base.competencies };
    });
  },

  saveSubjectSkills: (skills: SubjectSkill[]) => writeJson(KEYS.SUBJECT_SKILLS, skills),
  getSkillAssessments: (): SkillAssessment[] => assessments.list(),
};
