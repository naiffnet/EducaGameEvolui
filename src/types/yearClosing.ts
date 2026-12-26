/** Rematrícula de cada aluno para o ano seguinte, registrada no encerramento do ano letivo */
export type ReEnrollmentStatus = 'PENDING' | 'RE_ENROLLED' | 'NOT_RE_ENROLLED' | 'TRANSFERRED_OUT' | 'COMPLETED';

export interface YearClosingRow {
  studentId: string;
  studentName: string;
  schoolClass?: string;
  /** Situação final no ano encerrado */
  result: import('../engine/AcademicResult').StudentYearStatus;
  reEnrollment: ReEnrollmentStatus;
  /** Turma no ano seguinte */
  nextClass?: string;
  updatedAt?: string;
  updatedByName?: string;
}

/** Fotografia do resultado final de cada aluno, tirada ao encerrar o ano letivo */
export interface YearClosing {
  year: number;
  closedAt: string;
  closedById: string;
  closedByName: string;
  rows: YearClosingRow[];
  /** Quando o ano seguinte foi aberto (turmas atualizadas) */
  nextYearStartedAt?: string;
}
