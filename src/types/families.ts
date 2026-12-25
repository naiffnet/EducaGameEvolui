/** Relacionamento entre um Responsável (GUARDIAN) e um Estudante */
export interface GuardianLink {
  id: string;
  guardianUserId: string;
  studentUserId: string;
  relationship: string; // ex: "Pai", "Mãe", "Tutor Legal", "Outro"
  createdAt: string; // ISO datetime
  /** Consentimento do responsável para o tratamento dos dados do aluno (LGPD, art. 14 §1º) */
  privacyConsentAt?: string;
}

export interface FamilySurvey {
  id: string;
  title: string;
  description?: string;
  questions: FamilySurveyQuestion[];
  createdAt: string;
  createdByName: string;
  open: boolean;
}

interface FamilySurveyQuestion {
  id: string;
  text: string;
  /** SCALE: 1 a 5 · TEXT: resposta aberta */
  type: 'SCALE' | 'TEXT';
}

export interface FamilySurveyResponse {
  id: string;
  surveyId: string;
  guardianId: string;
  answers: Record<string, number | string>;
  answeredAt: string;
}
