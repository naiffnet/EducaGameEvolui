import type { StudentAppointment, SchoolReport } from '../../types';
import { collection } from '../collection';
import { KEYS } from '../storage';
import { INITIAL_STUDENT_APPOINTMENTS, INITIAL_SCHOOL_REPORTS } from '../seedData';

const appointments = collection<StudentAppointment>(KEYS.STUDENT_APPOINTMENTS, { fallback: INITIAL_STUDENT_APPOINTMENTS });
const reports = collection<SchoolReport>(KEYS.SCHOOL_REPORTS, { fallback: INITIAL_SCHOOL_REPORTS });

/** Central de atendimento e ouvidoria */
export const supportRepository = {
  getStudentAppointments: (): StudentAppointment[] => appointments.list(),
  saveStudentAppointment: (appointment: StudentAppointment) => appointments.upsert(appointment),
  getSchoolReports: (): SchoolReport[] => reports.list(),
  saveSchoolReport: (report: SchoolReport) => reports.upsert(report),
};
