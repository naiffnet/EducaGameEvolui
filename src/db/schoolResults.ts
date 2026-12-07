import { db } from './database';
import type { AttendancePolicy, GradingPolicy, User } from '../types';
import { computeStudentYearResult, type StudentYearResult } from '../engine/AcademicResult';
import { summarizeStudentAttendance } from '../engine/AttendanceRisk';
import { buildSubjectProgress, parseSchoolYear } from '../engine/SkillMasteryEngine';
import { inSchoolYear } from '../engine/ReEnrollment';

export interface StudentResultRow {
  student: User;
  result: StudentYearResult;
  skillsPercent: number | null;
  atRisk: boolean;
}

/**
 * Resultado de cada aluno no ano letivo, com notas e chamadas só daquele ano. Quem saiu da escola
 * na rematrícula (evasão, transferência, conclusão) só aparece nos anos em que esteve matriculado.
 */
export function computeSchoolRows(year: number, grading: GradingPolicy, attendancePolicy: AttendancePolicy, now = new Date()): StudentResultRow[] {
  const students = db.getUsers().filter(u => u.role === 'STUDENT' && (u.leftAfterSchoolYear === undefined || u.leftAfterSchoolYear >= year));
  const courses = db.getCourses();
  const attendance = db.getAttendanceRecords().filter(a => inSchoolYear(a.date, year));
  const skills = db.getSubjectSkills();
  const assessments = db.getSkillAssessments();
  return students.map(student => {
    const mine = attendance.filter(a => a.studentId === student.id);
    const grades = db.getAcademicRecord(student.id).grades.filter(g => inSchoolYear(g.date, year));
    const result = computeStudentYearResult(student, courses, grades, mine, grading);
    const schoolYear = parseSchoolYear(student.schoolClass);
    const progress = schoolYear ? buildSubjectProgress(skills, assessments, student.id, schoolYear) : [];
    const total = progress.reduce((n, p) => n + p.total, 0);
    const skillsPercent = total ? Math.round((progress.reduce((n, p) => n + p.mastered, 0) / total) * 100) : null;
    const atRisk = summarizeStudentAttendance(student.id, attendance, now, attendancePolicy).risk !== 'NONE';
    return { student, result, skillsPercent, atRisk };
  });
}
