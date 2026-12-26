/** Grade/concept entry for a student in a specific course */
export interface GradeEntry {
  id: string;
  courseId: string;
  courseName: string;
  grade: number; // 0–10
  concept: 'Excelente' | 'Ótimo' | 'Bom' | 'Regular' | 'Insuficiente';
  instructorName: string;
  date: string; // ISO string
  observations?: string;
  /** Bimestre (1–4). Lançamentos antigos sem bimestre contam como 1º. */
  term?: SchoolTerm;
  /** RECUPERACAO: nota de recuperação final, que substitui a média se for maior */
  kind?: 'REGULAR' | 'RECUPERACAO';
}

export type SchoolTerm = 1 | 2 | 3 | 4;

/** Historical enrollment record for a student */
export interface EnrollmentEntry {
  id: string;
  courseId: string;
  courseName: string;
  enrolledAt: string; // ISO string
  completedAt?: string; // ISO string
  status: 'active' | 'completed' | 'dropped';
  progressPercent: number; // 0–100 snapshot
}

/** Full academic record aggregate for a student — loaded on demand, not embedded in User */
export interface AcademicRecord {
  userId: string;
  grades: GradeEntry[];
  enrollmentHistory: EnrollmentEntry[];
  generalObservations: string;
  updatedAt: string;
  /** Preenchido quando a conta é excluída: identifica o histórico que a escola guarda por lei */
  formerStudent?: { name: string; schoolClass?: string; registrationId?: string; removedAt: string };
}
