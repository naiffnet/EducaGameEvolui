import type {
  AssessmentKind,
  Milestone,
  RpgAttribute,
  RpgCharacter,
  SchoolStage,
  SchoolYear,
  SkillAssessment,
  SkillMasteryStatus,
  Subject,
  SubjectSkill,
} from '../types';
import { grantXp } from './EvolutionEngine';
import { personalBestXp, subjectCompleteXp } from './HeroJourney';

// ─── Catálogo: etapas, anos e disciplinas ─────────────────────────────────────

export const SCHOOL_STAGE_LABELS: Record<SchoolStage, string> = {
  FUNDAMENTAL_I: 'Ensino Fundamental — Anos Iniciais',
  FUNDAMENTAL_II: 'Ensino Fundamental — Anos Finais',
  MEDIO: 'Ensino Médio',
};

export const SCHOOL_YEARS: { id: SchoolYear; label: string; stage: SchoolStage }[] = [
  { id: 'EF1', label: '1º ano', stage: 'FUNDAMENTAL_I' },
  { id: 'EF2', label: '2º ano', stage: 'FUNDAMENTAL_I' },
  { id: 'EF3', label: '3º ano', stage: 'FUNDAMENTAL_I' },
  { id: 'EF4', label: '4º ano', stage: 'FUNDAMENTAL_I' },
  { id: 'EF5', label: '5º ano', stage: 'FUNDAMENTAL_I' },
  { id: 'EF6', label: '6º ano', stage: 'FUNDAMENTAL_II' },
  { id: 'EF7', label: '7º ano', stage: 'FUNDAMENTAL_II' },
  { id: 'EF8', label: '8º ano', stage: 'FUNDAMENTAL_II' },
  { id: 'EF9', label: '9º ano', stage: 'FUNDAMENTAL_II' },
  { id: 'EM1', label: '1ª série', stage: 'MEDIO' },
  { id: 'EM2', label: '2ª série', stage: 'MEDIO' },
  { id: 'EM3', label: '3ª série', stage: 'MEDIO' },
];

export function getSchoolYearInfo(year: SchoolYear) {
  return SCHOOL_YEARS.find(y => y.id === year)!;
}

export interface SubjectInfo {
  label: string;
  emoji: string;
  /** Atributo do personagem que cresce quando o aluno domina habilidades desta disciplina */
  attribute: RpgAttribute;
  stages: SchoolStage[];
}

const ALL_STAGES: SchoolStage[] = ['FUNDAMENTAL_I', 'FUNDAMENTAL_II', 'MEDIO'];

export const SUBJECTS: Record<Subject, SubjectInfo> = {
  PORTUGUES: { label: 'Língua Portuguesa', emoji: '📖', attribute: 'intelligence', stages: ALL_STAGES },
  MATEMATICA: { label: 'Matemática', emoji: '🔢', attribute: 'intelligence', stages: ALL_STAGES },
  CIENCIAS: { label: 'Ciências', emoji: '🔬', attribute: 'intelligence', stages: ['FUNDAMENTAL_I', 'FUNDAMENTAL_II'] },
  HISTORIA: { label: 'História', emoji: '🏛️', attribute: 'intelligence', stages: ALL_STAGES },
  GEOGRAFIA: { label: 'Geografia', emoji: '🗺️', attribute: 'dexterity', stages: ALL_STAGES },
  ARTE: { label: 'Arte', emoji: '🎨', attribute: 'dexterity', stages: ALL_STAGES },
  EDUCACAO_FISICA: { label: 'Educação Física', emoji: '⚽', attribute: 'strength', stages: ALL_STAGES },
  INGLES: { label: 'Língua Inglesa', emoji: '🌎', attribute: 'dexterity', stages: ['FUNDAMENTAL_II', 'MEDIO'] },
  FISICA: { label: 'Física', emoji: '⚛️', attribute: 'intelligence', stages: ['MEDIO'] },
  QUIMICA: { label: 'Química', emoji: '⚗️', attribute: 'intelligence', stages: ['MEDIO'] },
  BIOLOGIA: { label: 'Biologia', emoji: '🧬', attribute: 'intelligence', stages: ['MEDIO'] },
  FILOSOFIA: { label: 'Filosofia', emoji: '🦉', attribute: 'intelligence', stages: ['MEDIO'] },
  SOCIOLOGIA: { label: 'Sociologia', emoji: '🤝', attribute: 'strength', stages: ['MEDIO'] },
  // Matrícula facultativa (Constituição, art. 210, §1º)
  ENSINO_RELIGIOSO: { label: 'Ensino Religioso', emoji: '🕊️', attribute: 'strength', stages: ['FUNDAMENTAL_I', 'FUNDAMENTAL_II'] },
};

export const ASSESSMENT_KIND_LABELS: Record<AssessmentKind, { label: string; hint: string }> = {
  DIAGNOSTIC: { label: 'Diagnóstica', hint: 'Sondagem do que o aluno já sabe. Não vale para o domínio nem dá recompensa.' },
  FORMATIVE: { label: 'Formativa', hint: 'Acompanhamento ao longo do processo.' },
  SUMMATIVE: { label: 'Somativa', hint: 'Fechamento de uma etapa.' },
};

/** Avaliação diagnóstica é só sondagem: fica no histórico, mas não conta para domínio nem recompensa */
export const countsForMastery = (a: SkillAssessment) => a.kind !== 'DIAGNOSTIC';

export const ATTRIBUTE_LABELS: Record<RpgAttribute, string> = {
  strength: 'Força',
  intelligence: 'Inteligência',
  dexterity: 'Destreza',
};

/** Uma nota que supera a melhor anterior em pelo menos 1 ponto conta como superação */
export const PERSONAL_BEST_MIN_GAIN = 1;

/**
 * Lê o ano escolar a partir do nome da turma. Aceita "9º Ano A", "6º ano", "1ª Série B",
 * "2º Ano EM" e o legado "10º/11º/12º Ano" (tratado como 1ª/2ª/3ª série do Ensino Médio).
 */
export function parseSchoolYear(schoolClass?: string): SchoolYear | null {
  if (!schoolClass) return null;
  const text = schoolClass.toLowerCase();
  const match = text.match(/(\d{1,2})\s*[ºª°o]?/);
  if (!match) return null;
  const n = Number(match[1]);
  const isHighSchool = /s[ée]rie|\bem\b|m[ée]dio/.test(text);

  if (isHighSchool && n >= 1 && n <= 3) return `EM${n}` as SchoolYear;
  if (n >= 1 && n <= 9) return `EF${n}` as SchoolYear;
  if (n >= 10 && n <= 12) return `EM${n - 9}` as SchoolYear;
  return null;
}

// ─── Domínio de habilidades ───────────────────────────────────────────────────

export function getStudentAssessments(assessments: SkillAssessment[], studentId: string): SkillAssessment[] {
  return assessments.filter(a => a.studentId === studentId);
}

export function getBestScore(studentAssessments: SkillAssessment[], skillId: string): number | null {
  let best: number | null = null;
  for (const a of studentAssessments) {
    if (a.skillId === skillId && countsForMastery(a) && (best === null || a.score > best)) best = a.score;
  }
  return best;
}

export function isSkillMastered(skill: SubjectSkill, studentAssessments: SkillAssessment[]): boolean {
  const best = getBestScore(studentAssessments, skill.id);
  return best !== null && best >= skill.masteryThreshold;
}

export function getSkillStatus(
  skill: SubjectSkill,
  studentAssessments: SkillAssessment[],
  allSkills: SubjectSkill[]
): SkillMasteryStatus {
  if (isSkillMastered(skill, studentAssessments)) return 'MASTERED';
  if (getBestScore(studentAssessments, skill.id) !== null) return 'IN_PROGRESS';
  const prerequisitesMet = skill.prerequisiteIds.every(id => {
    const pre = allSkills.find(s => s.id === id);
    return !pre || isSkillMastered(pre, studentAssessments);
  });
  return prerequisitesMet ? 'AVAILABLE' : 'LOCKED';
}

/** 1 a 3 estrelas conforme a nota de domínio (0 se ainda não dominou) */
export function getMasteryStars(skill: SubjectSkill, bestScore: number | null): number {
  if (bestScore === null || bestScore < skill.masteryThreshold) return 0;
  if (bestScore >= 9.5) return 3;
  if (bestScore >= 8.5) return 2;
  return 1;
}

export interface SkillProgressEntry {
  skill: SubjectSkill;
  status: SkillMasteryStatus;
  bestScore: number | null;
  stars: number;
  attempts: number;
  /** Títulos dos pré-requisitos ainda não dominados */
  missingPrerequisites: string[];
}

export interface SubjectProgress {
  subject: Subject;
  info: SubjectInfo;
  total: number;
  mastered: number;
  percent: number;
  skills: SkillProgressEntry[];
}

/** Progresso do aluno em cada disciplina de um ano escolar, com as habilidades em ordem */
export function buildSubjectProgress(
  allSkills: SubjectSkill[],
  assessments: SkillAssessment[],
  studentId: string,
  schoolYear: SchoolYear
): SubjectProgress[] {
  const mine = getStudentAssessments(assessments, studentId);
  const yearSkills = allSkills.filter(s => s.schoolYear === schoolYear);
  const subjects = (Object.keys(SUBJECTS) as Subject[]).filter(sub => yearSkills.some(s => s.subject === sub));

  return subjects.map(subject => {
    const skills = yearSkills.filter(s => s.subject === subject).map(skill => {
      const bestScore = getBestScore(mine, skill.id);
      return {
        skill,
        status: getSkillStatus(skill, mine, allSkills),
        bestScore,
        stars: getMasteryStars(skill, bestScore),
        attempts: mine.filter(a => a.skillId === skill.id && countsForMastery(a)).length,
        missingPrerequisites: skill.prerequisiteIds
          .map(id => allSkills.find(s => s.id === id))
          .filter((s): s is SubjectSkill => !!s && !isSkillMastered(s, mine))
          .map(s => s.title),
      };
    });
    const mastered = skills.filter(s => s.status === 'MASTERED').length;
    return {
      subject,
      info: SUBJECTS[subject],
      total: skills.length,
      mastered,
      percent: skills.length ? Math.round((mastered / skills.length) * 100) : 0,
      skills,
    };
  });
}

// ─── Recompensas ──────────────────────────────────────────────────────────────

export interface SkillRewardResult {
  character: RpgCharacter;
  xpGained: number;
  newMilestones: Milestone[];
  leveledUp: boolean;
  /** Primeira vez que a habilidade atingiu a nota de domínio */
  masteredNow: boolean;
  /** Concluiu todas as habilidades da disciplina no ano */
  subjectCompletedNow: boolean;
  /** Superou a própria melhor nota anterior */
  personalBest: boolean;
  attributeBonus?: { attribute: RpgAttribute; amount: number };
}

/**
 * Calcula as recompensas de uma nova avaliação. Três camadas, todas idempotentes:
 * 1. Superação (marco pessoal): nota supera a melhor anterior em ≥ 1 ponto — recompensa o esforço,
 *    mesmo antes de dominar a habilidade.
 * 2. Domínio (marco pessoal): primeira vez acima da nota mínima — XP da habilidade e +1 no atributo
 *    da disciplina.
 * 3. Mestre da disciplina (marco de herói): dominou todas as habilidades da disciplina no ano.
 *
 * `previousAssessments` são as avaliações do aluno ANTES da nova; a nova entra em `newAssessment`.
 */
export function rewardSkillAssessment(
  character: RpgCharacter,
  skill: SubjectSkill,
  allSkills: SubjectSkill[],
  previousAssessments: SkillAssessment[],
  newAssessment: SkillAssessment
): SkillRewardResult {
  if (!countsForMastery(newAssessment)) {
    return { character, xpGained: 0, newMilestones: [], leveledUp: false, masteredNow: false, subjectCompletedNow: false, personalBest: false };
  }
  const subjectInfo = SUBJECTS[skill.subject];
  const yearLabel = getSchoolYearInfo(skill.schoolYear).label;
  const previousBest = getBestScore(previousAssessments, skill.id);
  const wasMastered = isSkillMastered(skill, previousAssessments);
  const afterAssessments = [...previousAssessments, newAssessment];

  let updated = character;
  let xpGained = 0;
  let leveledUp = false;
  const newMilestones: Milestone[] = [];
  let personalBest = false;
  let masteredNow = false;
  let subjectCompletedNow = false;
  let attributeBonus: SkillRewardResult['attributeBonus'];

  const apply = (result: ReturnType<typeof grantXp>) => {
    updated = result.character;
    xpGained += result.xpGained;
    leveledUp = leveledUp || result.leveledUp;
    newMilestones.push(...result.newMilestones);
  };

  if (previousBest !== null && newAssessment.score >= previousBest + PERSONAL_BEST_MIN_GAIN) {
    personalBest = true;
    apply(grantXp(updated, 'personal_best', {
      title: `📈 Superação em ${skill.title}`,
      description: `Subiu de ${previousBest.toFixed(1)} para ${newAssessment.score.toFixed(1)} em ${subjectInfo.label}.`,
      // Uma superação por patamar de nota, para não premiar a mesma nota duas vezes
      relatedEntityId: `${skill.id}-pb-${Math.floor(newAssessment.score)}`,
      xpOverride: personalBestXp(skill.schoolYear),
      schoolYear: skill.schoolYear,
    }));
  }

  if (!wasMastered && newAssessment.score >= skill.masteryThreshold) {
    masteredNow = true;
    apply(grantXp(updated, 'skill_mastered', {
      title: `${subjectInfo.emoji} Habilidade dominada: ${skill.title}`,
      description: `${subjectInfo.label} · ${yearLabel} · nota ${newAssessment.score.toFixed(1)}`,
      relatedEntityId: skill.id,
      xpOverride: skill.xpReward,
      milestoneTypeOverride: 'PERSONAL',
      schoolYear: skill.schoolYear,
    }));
    const attribute = subjectInfo.attribute;
    updated = { ...updated, stats: { ...updated.stats, [attribute]: updated.stats[attribute] + 1 } };
    attributeBonus = { attribute, amount: 1 };

    const subjectYearSkills = allSkills.filter(s => s.subject === skill.subject && s.schoolYear === skill.schoolYear);
    if (subjectYearSkills.every(s => isSkillMastered(s, afterAssessments))) {
      subjectCompletedNow = true;
      apply(grantXp(updated, 'skill_mastered', {
        title: `🏆 Mestre de ${subjectInfo.label} (${yearLabel})`,
        description: `Dominou todas as ${subjectYearSkills.length} habilidades de ${subjectInfo.label} do ${yearLabel}.`,
        relatedEntityId: `subject-complete-${skill.subject}-${skill.schoolYear}`,
        xpOverride: subjectCompleteXp(skill.schoolYear),
        milestoneTypeOverride: 'HERO',
        schoolYear: skill.schoolYear,
      }));
    }
  }

  return { character: updated, xpGained, newMilestones, leveledUp, masteredNow, subjectCompletedNow, personalBest, attributeBonus };
}
