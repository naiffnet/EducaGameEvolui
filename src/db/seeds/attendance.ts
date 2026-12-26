import type { AttendanceRecord } from '../../types';
import { toISODate } from '../../lib/dates';

// Some demonstration attendance history for the 9º Ano A turma (Ana e Pedro)
export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'att-seed-1',
    studentId: 'user-student',
    schoolClass: '9º Ano A',
    date: toISODate(new Date(Date.now() - 1000 * 60 * 60 * 24 * 2)),
    present: true,
    xpGranted: true,
    recordedByInstructorId: 'user-instructor',
    recordedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
  },
  {
    id: 'att-seed-2',
    studentId: 'user-student-pedro',
    schoolClass: '9º Ano A',
    date: toISODate(new Date(Date.now() - 1000 * 60 * 60 * 24 * 2)),
    present: false,
    xpGranted: false,
    recordedByInstructorId: 'user-instructor',
    recordedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
  },
];
