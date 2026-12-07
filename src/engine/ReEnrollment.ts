import type { ReEnrollmentStatus, User, YearClosing, YearClosingRow } from '../types';
import type { StudentYearResult } from './AcademicResult';
import { parseSchoolYear } from './SkillMasteryEngine';

/**
 * Encerramento do ano letivo, rematrícula e taxa de evasão. A evasão, como no Censo Escolar, é
 * quem estava matriculado no ano e não se matriculou no ano seguinte. Transferidos (com matrícula
 * em outra escola) e concluintes do Ensino Médio saem da conta. Funções puras, sem banco.
 */

export const REENROLLMENT_LABELS: Record<ReEnrollmentStatus, string> = {
  PENDING: 'Aguardando rematrícula',
  RE_ENROLLED: 'Rematriculado',
  NOT_RE_ENROLLED: 'Não se rematriculou',
  TRANSFERRED_OUT: 'Transferido para outra escola',
  COMPLETED: 'Concluiu o Ensino Médio',
};

/** Ano letivo em curso: o configurado pela escola ou o do calendário */
export const currentSchoolYear = (configured: number | undefined, now = new Date()) => configured ?? now.getFullYear();

/** Registros com data ISO que pertencem ao ano letivo */
export const inSchoolYear = (isoDate: string, year: number) => isoDate.startsWith(String(year));

/** Turma sugerida para o ano seguinte: mesmo nome com o ano/série seguinte ("8º Ano A" → "9º Ano A") */
export function suggestNextClass(schoolClass: string | undefined, result: StudentYearResult['status']): string | undefined {
  if (!schoolClass) return undefined;
  const failed = result === 'FAILED_GRADES' || result === 'FAILED_ATTENDANCE';
  if (failed) return schoolClass;
  const year = parseSchoolYear(schoolClass);
  if (!year) return undefined;
  if (year === 'EM3') return undefined;
  if (year === 'EF9') return schoolClass.replace(/9\s*[ºª°o]?\s*ano/i, '1ª Série');
  return schoolClass.replace(/(\d{1,2})(\s*[ºª°o]?)/, (_, n: string, mark: string) => `${Number(n) + 1}${mark}`);
}

export function buildYearClosing(
  year: number,
  rows: { student: Pick<User, 'id' | 'name' | 'schoolClass'>; result: StudentYearResult }[],
  by: { id: string; name: string },
  now = new Date(),
): YearClosing {
  return {
    year,
    closedAt: now.toISOString(),
    closedById: by.id,
    closedByName: by.name,
    rows: rows.map(({ student, result }): YearClosingRow => {
      const finalStage = parseSchoolYear(student.schoolClass) === 'EM3';
      const reEnrollment: ReEnrollmentStatus =
        result.status === 'TRANSFERRED' ? 'TRANSFERRED_OUT' : finalStage && result.status === 'PASSED' ? 'COMPLETED' : 'PENDING';
      return {
        studentId: student.id,
        studentName: student.name,
        schoolClass: student.schoolClass,
        result: result.status,
        reEnrollment,
        nextClass: reEnrollment === 'PENDING' ? suggestNextClass(student.schoolClass, result.status) : undefined,
      };
    }),
  };
}

export interface EvasionIndicator {
  schoolClass: string;
  /** Matrícula que conta para a evasão (sem transferidos e concluintes) */
  base: number;
  reEnrolled: number;
  notReEnrolled: number;
  pending: number;
  transferredOut: number;
  completed: number;
  /** Não rematriculados sobre a base. Provisória enquanto houver pendentes. */
  evasionRate: number | null;
}

const pct = (n: number, d: number) => (d > 0 ? Math.round((n / d) * 1000) / 10 : null);

export function computeEvasion(schoolClass: string, rows: YearClosingRow[]): EvasionIndicator {
  const count = (s: ReEnrollmentStatus) => rows.filter(r => r.reEnrollment === s).length;
  const transferredOut = count('TRANSFERRED_OUT');
  const completed = count('COMPLETED');
  const base = rows.length - transferredOut - completed;
  const notReEnrolled = count('NOT_RE_ENROLLED');
  return {
    schoolClass, base, reEnrolled: count('RE_ENROLLED'), notReEnrolled, pending: count('PENDING'), transferredOut, completed,
    evasionRate: pct(notReEnrolled, base),
  };
}

export function computeEvasionByClass(closing: YearClosing): { classes: EvasionIndicator[]; total: EvasionIndicator } {
  const names = Array.from(new Set(closing.rows.map(r => r.schoolClass ?? 'Sem turma'))).sort();
  return {
    classes: names.map(c => computeEvasion(c, closing.rows.filter(r => (r.schoolClass ?? 'Sem turma') === c))),
    total: computeEvasion('Escola', closing.rows),
  };
}

/** Alunos ainda sem resultado final: encerrar o ano com eles pede confirmação */
export const unfinishedRows = (rows: { result: StudentYearResult }[]) =>
  rows.filter(r => r.result.status === 'IN_PROGRESS' || r.result.status === 'RECOVERY').length;
