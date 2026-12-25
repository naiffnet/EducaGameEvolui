/** Etapa da Educação Básica */
export type SchoolStage = 'FUNDAMENTAL_I' | 'FUNDAMENTAL_II' | 'MEDIO';

/** Ano escolar: EF1–EF9 (Ensino Fundamental) e EM1–EM3 (Ensino Médio) */
export type SchoolYear =
  | 'EF1' | 'EF2' | 'EF3' | 'EF4' | 'EF5'
  | 'EF6' | 'EF7' | 'EF8' | 'EF9'
  | 'EM1' | 'EM2' | 'EM3';

/** Componente curricular (disciplina) */
export type Subject =
  | 'PORTUGUES' | 'MATEMATICA' | 'CIENCIAS' | 'HISTORIA' | 'GEOGRAFIA'
  | 'ARTE' | 'EDUCACAO_FISICA' | 'INGLES'
  | 'FISICA' | 'QUIMICA' | 'BIOLOGIA' | 'FILOSOFIA' | 'SOCIOLOGIA'
  | 'ENSINO_RELIGIOSO';

/**
 * Uma habilidade de aprendizagem de uma disciplina num ano escolar. O aluno a domina quando
 * um professor registra uma avaliação com nota igual ou acima de `masteryThreshold`.
 * `bnccCode` é opcional: a escola pode preencher o código oficial da BNCC correspondente.
 */
export interface SubjectSkill {
  id: string;
  subject: Subject;
  schoolYear: SchoolYear;
  title: string;
  description: string;
  /** Habilidades que precisam estar dominadas antes desta ficar disponível */
  prerequisiteIds: string[];
  /** Nota mínima (0–10) para considerar a habilidade dominada */
  masteryThreshold: number;
  xpReward: number;
  /** Código oficial da BNCC (ex: EF04MA10, EM13MAT101). Ver engine/Bncc.ts */
  bnccCode?: string;
  /** Competências gerais da BNCC (1 a 10) que a habilidade mobiliza */
  competencies?: number[];
  /** As competências foram sugeridas automaticamente (engine/BnccLibrary.ts) e ainda não conferidas */
  competenciesSuggested?: boolean;
}

/**
 * DIAGNOSTIC: sondagem do que o aluno já sabe, sem recompensa nem efeito no domínio.
 * FORMATIVE: acompanhamento ao longo do processo (padrão). SUMMATIVE: fechamento de etapa.
 */
export type AssessmentKind = 'DIAGNOSTIC' | 'FORMATIVE' | 'SUMMATIVE';

/** Registro de uma avaliação de habilidade feita pelo professor (o histórico nunca é apagado) */
export interface SkillAssessment {
  id: string;
  studentId: string;
  skillId: string;
  score: number; // 0–10
  note?: string;
  assessedById: string;
  assessedByName: string;
  assessedAt: string; // ISO datetime
  /** Ausente = FORMATIVE */
  kind?: AssessmentKind;
}

/** Situação de uma habilidade para um aluno, derivada das avaliações */
export type SkillMasteryStatus = 'LOCKED' | 'AVAILABLE' | 'IN_PROGRESS' | 'MASTERED';
