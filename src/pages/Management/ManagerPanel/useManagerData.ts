import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import { getNavGroups } from '../../../config/navigation';
import { isTabEnabled } from '../../../config/modules';
import type { TabId } from '../../../config/tabs';
import { DEFAULT_ATTENDANCE_POLICY, findStudentsNeedingCase, isCaseActive, summarizeStudentAttendance } from '../../../engine/AttendanceRisk';
import { buildManagerAlerts } from '../../../engine/ManagerAlerts';
import { billsToPay, delinquency, monthFlow } from '../../../engine/SchoolFinance';
import { toISODate } from '../../../lib/dates';

const AREAS: { title: string; tabs: TabId[] }[] = [
  { title: 'Pedagógico', tabs: ['pedagogical-dashboard', 'school-indicators', 'gradebook', 'skill-assessment', 'skill-catalog', 'course-editor', 'study-goal'] },
  { title: 'Alunos e turmas', tabs: ['user-management', 'attendance', 'attendance-follow-up', 'academic-record', 're-enrollment', 'school-schedule', 'class-life'] },
  { title: 'Financeiro e atendimento', tabs: ['financial', 'support-center', 'family-listening', 'direct-messages'] },
];

/** Números e pendências da escola. O módulo que a escola não contratou não aparece */
export function useManagerData() {
  const { currentUser: user } = useAuth();
  const { config } = useSystem();
  const has = (tab: TabId) => isTabEnabled(config.enabledModules, tab);
  const now = new Date();
  const today = toISODate(now);

  const students = db.getUsers().filter(u => u.role === 'STUDENT' && u.leftAfterSchoolYear === undefined && (!u.enrollmentStatus || u.enrollmentStatus === 'ACTIVE'));
  const ids = new Set(students.map(s => s.id));
  const attendance = db.getAttendanceRecords().filter(a => ids.has(a.studentId) && a.date.startsWith(today.slice(0, 4)));
  const cases = db.getAttendanceCases();
  const policy = config.attendancePolicy ?? DEFAULT_ATTENDANCE_POLICY;
  const attendanceOn = has('attendance');
  const atRisk = attendanceOn ? students.filter(s => summarizeStudentAttendance(s.id, attendance, now, policy).risk !== 'NONE').length : 0;

  const invoices = db.getInvoices();
  const entries = db.getFinanceEntries();
  const financeOn = has('financial');
  const late = delinquency(invoices, today);
  const bills = billsToPay(entries, today);

  const reports = has('support-center') ? db.getSchoolReports().filter(r => r.status === 'PENDING' || r.status === 'UNDER_REVIEW') : [];
  const alerts = buildManagerAlerts({
    urgentReports: reports.filter(r => r.urgency === 'URGENT').length,
    openReports: reports.length,
    newAbsenceAlerts: attendanceOn ? findStudentsNeedingCase(students, attendance, cases, now, policy).length : 0,
    openCases: attendanceOn ? cases.filter(isCaseActive).length : 0,
    lateBills: financeOn ? bills.late.length : 0,
    soonBills: financeOn ? bills.soon.length : 0,
    debtors: financeOn ? late.debtors.length : 0,
    pendingAppointments: has('support-center') ? db.getStudentAppointments().filter(a => a.status === 'PENDING').length : 0,
  });

  const menu = new Map(user ? getNavGroups(user, config.enabledModules).flatMap(g => g.items) : []);
  const areas = AREAS
    .map(a => ({ title: a.title, items: a.tabs.filter(t => menu.has(t)).map(t => [t, menu.get(t)!] as const) }))
    .filter(a => a.items.length > 0);

  return {
    user, school: config.schoolName ?? 'Sua escola', students: students.length, classes: new Set(students.map(s => s.schoolClass).filter(Boolean)).size,
    attendanceRate: !attendanceOn ? undefined : attendance.length ? Math.round((attendance.filter(a => a.present).length / attendance.length) * 100) : null,
    atRisk, finance: financeOn ? { month: monthFlow(invoices, entries, today.slice(0, 7)), late } : null, alerts, areas,
  };
}
