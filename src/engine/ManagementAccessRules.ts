import type { Announcement, Course, FinanceEntry, Invoice, SchoolReport, StudentAppointment } from '../types';
import { isManager, isStaff, onlyChanged, type CollectionRule } from './AccessCore';

/** Quem vê e altera a gestão da escola: cursos, comunicados, financeiro e ouvidoria (ADR 0013) */

const courses: CollectionRule<Course> = {
  key: 'lms_courses',
  idOf: c => c.id,
  read: c => c,
  write: (_b, _a, v) => (isStaff(v) ? 'allow' : 'deny'),
};

const announcements: CollectionRule<Announcement> = {
  key: 'lms_announcements',
  idOf: a => a.id,
  read: (a, v, ctx) => {
    if (isStaff(v) || a.audience === 'SCHOOL') return a;
    const { schoolClass } = a.audience;
    return [v.id, ...ctx.linkedStudentIds].some(id => ctx.classOf?.(id) === schoolClass) ? a : null;
  },
  write: (before, after, v) =>
    isManager(v) || (v.role === 'INSTRUCTOR' && [before, after].every(a => !a || a.authorId === v.id)) ? 'allow' : 'deny',
};

/** Cobrança é assunto da gestão e da família do aluno. Professor, colega e o próprio aluno não recebem */
const invoices: CollectionRule<Invoice> = {
  key: 'lms_invoices',
  idOf: i => i.id,
  read: (i, v, ctx) => (isManager(v) || (v.role === 'GUARDIAN' && ctx.linkedStudentIds.has(i.studentId)) ? i : null),
  write: (_b, _a, v) => (isManager(v) ? 'allow' : 'deny'),
};

const financeEntries: CollectionRule<FinanceEntry> = {
  key: 'lms_finance_entries',
  idOf: e => e.id,
  read: (e, v) => (isManager(v) ? e : null),
  write: (_b, _a, v) => (isManager(v) ? 'allow' : 'deny'),
};

const appointments: CollectionRule<StudentAppointment> = {
  key: 'lms_student_appointments',
  idOf: a => a.id,
  read: (a, v) => (isManager(v) || v.id === a.studentId || v.id === a.targetStaffId ? a : null),
  write: (before, after, v) => {
    if (isManager(v)) return 'allow';
    if (!after) return 'deny';
    if (!before) return after.studentId === v.id && after.status === 'PENDING' ? 'allow' : 'deny';
    if (v.id === before.targetStaffId) return onlyChanged(before, after, ['status', 'meetingLink']) ? 'allow' : 'deny';
    return v.id === before.studentId && after.status === 'CANCELLED' && onlyChanged(before, after, ['status']) ? 'allow' : 'deny';
  },
};

/** Relato de ouvidoria: só a gestão lê. O anônimo não pode trazer quem enviou, nem volta para essa pessoa */
const reports: CollectionRule<SchoolReport> = {
  key: 'lms_school_reports',
  idOf: r => r.id,
  read: (r, v) => (isManager(v) || (!r.isAnonymous && r.reporterStudentId === v.id) ? r : null),
  write: (before, after, v) => {
    // Relato não se apaga: a escola arquiva
    if (!after) return 'deny';
    if (after.isAnonymous && (after.reporterStudentId || after.reporterStudentName)) return 'deny';
    if (before) return isManager(v) && onlyChanged(before, after, ['status', 'resolutionNotes']) ? 'allow' : 'deny';
    if (isManager(v)) return 'allow';
    return after.status === 'PENDING' && !after.resolutionNotes && (after.isAnonymous || after.reporterStudentId === v.id) ? 'allow' : 'deny';
  },
};

// eslint-disable-next-line typescript/no-explicit-any -- cada regra tem o tipo da sua coleção
export const MANAGEMENT_RULES: readonly CollectionRule<any>[] = [courses, announcements, invoices, financeEntries, appointments, reports];
