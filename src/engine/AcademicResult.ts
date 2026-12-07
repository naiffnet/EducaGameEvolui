import type { AttendanceRecord, GradeEntry, GradingPolicy, SchoolTerm, User } from '../types';

/**
 * Resultado do ano letivo e indicadores da escola. A Resolução CNE/CEB nº 7/2025 pede que cada
 * escola acompanhe frequência, risco de evasão e aprendizagem, e que a rede informe taxas de
 * aprovação, reprovação e abandono. Funções puras, sem banco.
 */
export const DEFAULT_GRADING_POLICY: GradingPolicy = { passingGrade: 6, termsPerYear: 4 };
/** LDB, art. 24, VI: frequência mínima de 75% do total de horas letivas */
export const MIN_ATTENDANCE_RATE = 75;

export const termOf = (g: GradeEntry): SchoolTerm => g.term ?? 1;
const round1 = (n: number) => Math.round(n * 10) / 10;

export type CourseStatus = 'IN_PROGRESS' | 'PASSED' | 'FAILED';

export interface CourseResult {
  courseId: string;
  courseName: string;
  /** Nota de cada bimestre (null = ainda não lançada) */
  terms: (number | null)[];
  /** Média dos bimestres lançados */
  average: number | null;
  recovery: number | null;
  /** Média final: a recuperação substitui a média se for maior */
  finalGrade: number | null;
  status: CourseStatus;
}

export function computeCourseResult(courseId: string, courseName: string, grades: GradeEntry[], policy: GradingPolicy = DEFAULT_GRADING_POLICY): CourseResult {
  const mine = grades.filter(g => g.courseId === courseId);
  const regular = mine.filter(g => g.kind !== 'RECUPERACAO');
  const terms = Array.from({ length: policy.termsPerYear }, (_, i) => {
    const g = regular.filter(x => termOf(x) === i + 1).sort((a, b) => b.date.localeCompare(a.date))[0];
    return g ? g.grade : null;
  });
  const launched = terms.filter((t): t is number => t !== null);
  const average = launched.length ? round1(launched.reduce((a, b) => a + b, 0) / launched.length) : null;
  const rec = mine.filter(g => g.kind === 'RECUPERACAO').sort((a, b) => b.date.localeCompare(a.date))[0];
  const recovery = rec ? rec.grade : null;
  const finalGrade = average === null ? recovery : recovery !== null ? Math.max(average, recovery) : average;

  let status: CourseStatus = 'IN_PROGRESS';
  const complete = launched.length === policy.termsPerYear;
  if (finalGrade !== null && finalGrade >= policy.passingGrade && (complete || recovery !== null)) status = 'PASSED';
  else if (complete && recovery !== null && finalGrade !== null && finalGrade < policy.passingGrade) status = 'FAILED';
  return { courseId, courseName, terms, average, recovery, finalGrade, status };
}

/**
 * Situação final do aluno no ano. Reprovação por nota só depois da recuperação; por frequência,
 * quando a presença fica abaixo de 75% com o ano encerrado (todas as notas lançadas).
 */
export type StudentYearStatus = 'IN_PROGRESS' | 'RECOVERY' | 'PASSED' | 'FAILED_GRADES' | 'FAILED_ATTENDANCE' | 'DROPPED_OUT' | 'TRANSFERRED';

export const YEAR_STATUS_LABELS: Record<StudentYearStatus, string> = {
  IN_PROGRESS: 'Cursando',
  RECOVERY: 'Em recuperação',
  PASSED: 'Aprovado',
  FAILED_GRADES: 'Reprovado por nota',
  FAILED_ATTENDANCE: 'Reprovado por frequência',
  DROPPED_OUT: 'Abandono',
  TRANSFERRED: 'Transferido',
};

export interface StudentYearResult {
  status: StudentYearStatus;
  courses: CourseResult[];
  attendanceRate: number | null;
}

export function computeStudentYearResult(
  student: Pick<User, 'enrollmentStatus'>,
  courses: { id: string; title: string }[],
  grades: GradeEntry[],
  attendance: AttendanceRecord[],
  policy: GradingPolicy = DEFAULT_GRADING_POLICY,
): StudentYearResult {
  const courseIds = new Set(grades.map(g => g.courseId));
  const results = courses.filter(c => courseIds.has(c.id)).map(c => computeCourseResult(c.id, c.title, grades, policy));
  const attendanceRate = attendance.length ? Math.round((attendance.filter(a => a.present).length / attendance.length) * 100) : null;

  const yearComplete = results.length > 0 && results.every(r => r.terms.every(t => t !== null));
  let status: StudentYearStatus;
  if (student.enrollmentStatus === 'TRANSFERRED') status = 'TRANSFERRED';
  else if (student.enrollmentStatus === 'DROPPED_OUT') status = 'DROPPED_OUT';
  else if (!yearComplete) status = 'IN_PROGRESS';
  else if (attendanceRate !== null && attendanceRate < MIN_ATTENDANCE_RATE) status = 'FAILED_ATTENDANCE';
  else if (results.some(r => r.status === 'FAILED')) status = 'FAILED_GRADES';
  else if (results.some(r => r.status !== 'PASSED')) status = 'RECOVERY';
  else status = 'PASSED';

  return { status, courses: results, attendanceRate };
}

export interface ClassIndicators {
  schoolClass: string;
  enrolled: number;
  /** Alunos com resultado final (aprovado, reprovado ou abandono) */
  concluded: number;
  passed: number;
  failed: number;
  droppedOut: number;
  transferred: number;
  /** Taxas sobre a matrícula final (matrícula menos transferidos), como no Censo Escolar */
  passRate: number | null;
  failRate: number | null;
  dropoutRate: number | null;
  /** Permanência: quem segue matriculado sobre a matrícula final */
  retentionRate: number | null;
  attendanceRate: number | null;
  atRisk: number;
  /** % médio de habilidades dominadas */
  skillsMasteredRate: number | null;
}

const pct = (n: number, d: number) => (d > 0 ? Math.round((n / d) * 1000) / 10 : null);

export function computeClassIndicators(
  schoolClass: string,
  results: { student: Pick<User, 'id' | 'enrollmentStatus'>; result: StudentYearResult; atRisk: boolean; skillsPercent: number | null }[],
): ClassIndicators {
  const enrolled = results.length;
  const transferred = results.filter(r => r.result.status === 'TRANSFERRED').length;
  const finalEnrollment = enrolled - transferred;
  const passed = results.filter(r => r.result.status === 'PASSED').length;
  const failed = results.filter(r => r.result.status === 'FAILED_GRADES' || r.result.status === 'FAILED_ATTENDANCE').length;
  const droppedOut = results.filter(r => r.result.status === 'DROPPED_OUT').length;
  const rates = results.filter(r => r.result.status !== 'TRANSFERRED').map(r => r.result.attendanceRate).filter((n): n is number => n !== null);
  const skills = results.map(r => r.skillsPercent).filter((n): n is number => n !== null);
  return {
    schoolClass, enrolled, concluded: passed + failed + droppedOut, passed, failed, droppedOut, transferred,
    passRate: pct(passed, finalEnrollment),
    failRate: pct(failed, finalEnrollment),
    dropoutRate: pct(droppedOut, finalEnrollment),
    retentionRate: pct(finalEnrollment - droppedOut, finalEnrollment),
    attendanceRate: rates.length ? Math.round(rates.reduce((a, b) => a + b, 0) / rates.length) : null,
    atRisk: results.filter(r => r.atRisk).length,
    skillsMasteredRate: skills.length ? Math.round(skills.reduce((a, b) => a + b, 0) / skills.length) : null,
  };
}

/** CSV com separador ";" (padrão do Excel em português) e BOM para manter os acentos */
export function toCsv(rows: (string | number | null | undefined)[][]): string {
  const cell = (v: string | number | null | undefined) => {
    const s = v === null || v === undefined ? '' : typeof v === 'number' ? String(v).replace('.', ',') : v;
    return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '﻿' + rows.map(r => r.map(cell).join(';')).join('\r\n');
}
