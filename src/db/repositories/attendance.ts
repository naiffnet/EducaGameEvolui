import type { User, AttendanceRecord, AttendanceCase, AttendanceCaseAction } from '../../types';
import { applyCaseAction } from '../../engine/AttendanceRisk';
import { newId } from '../../lib/ids';
import { collection } from '../collection';
import { KEYS, writeJson } from '../storage';

const records = collection<AttendanceRecord>(KEYS.ATTENDANCE);
const cases = collection<AttendanceCase>(KEYS.ATTENDANCE_CASES, { tolerant: true });

/** Chamada e busca ativa (casos de infrequência) */
export const attendanceRepository = {
  getAttendanceRecords: (): AttendanceRecord[] => records.list(),

  getAttendanceForStudent(studentId: string): AttendanceRecord[] {
    return attendanceRepository.getAttendanceRecords()
      .filter(r => r.studentId === studentId)
      .sort((a, b) => b.date.localeCompare(a.date));
  },

  getAttendanceForClassAndDate(schoolClass: string, date: string): AttendanceRecord[] {
    return attendanceRepository.getAttendanceRecords().filter(r => r.schoolClass === schoolClass && r.date === date);
  },

  /**
   * Registra a presença/falta de um estudante numa data (chave natural: studentId + date).
   * Idempotente (Regra de Negócio B1): chamar de novo para a mesma data apenas atualiza o
   * registro existente — nunca duplica. `xpShouldBeGranted` só vem `true` uma única vez por
   * studentId+date, para sempre — mesmo que o instrutor alterne presente/falta várias vezes
   * no mesmo dia. É o próprio módulo que garante essa invariante (campo `xpGranted`, que uma
   * vez `true` nunca volta a `false`), não quem o chama.
   */
  recordAttendance(studentId: string, schoolClass: string, date: string, present: boolean, instructorId: string): { record: AttendanceRecord; xpShouldBeGranted: boolean } {
    const records = attendanceRepository.getAttendanceRecords();
    const idx = records.findIndex(r => r.studentId === studentId && r.date === date);
    const existing = idx !== -1 ? records[idx] : null;
    const xpShouldBeGranted = present && !existing?.xpGranted;

    const record: AttendanceRecord = {
      id: existing?.id ?? newId('att'),
      studentId,
      schoolClass,
      date,
      present,
      xpGranted: !!existing?.xpGranted || xpShouldBeGranted,
      recordedByInstructorId: instructorId,
      recordedAt: new Date().toISOString(),
    };

    if (idx !== -1) {
      records[idx] = record;
    } else {
      records.push(record);
    }
    writeJson(KEYS.ATTENDANCE, records);
    return { record, xpShouldBeGranted };
  },

  /** Registra (ou limpa, com texto vazio) a justificativa de uma falta */
  justifyAbsence(studentId: string, date: string, justification: string) {
    const records = attendanceRepository.getAttendanceRecords();
    const idx = records.findIndex(r => r.studentId === studentId && r.date === date);
    if (idx === -1 || records[idx].present) return;
    records[idx] = { ...records[idx], justification: justification.trim() || undefined };
    writeJson(KEYS.ATTENDANCE, records);
  },

  getAttendanceCases: (): AttendanceCase[] => cases.list(),
  saveAttendanceCase: (c: AttendanceCase) => cases.upsert(c),

  openAttendanceCase(student: User, reason: string, by: { id: string; name: string }): AttendanceCase {
    const existing = attendanceRepository.getAttendanceCases().find(c => c.studentId === student.id && c.status !== 'CLOSED');
    if (existing) return existing;
    const c: AttendanceCase = {
      id: newId('case'), studentId: student.id, studentName: student.name, schoolClass: student.schoolClass,
      status: 'OPEN', reason, openedAt: new Date().toISOString(), openedById: by.id, openedByName: by.name, actions: [],
    };
    attendanceRepository.saveAttendanceCase(c);
    return c;
  },

  addAttendanceCaseAction(caseId: string, action: Omit<AttendanceCaseAction, 'id' | 'at'> & { at?: string }): AttendanceCase | null {
    const c = attendanceRepository.getAttendanceCases().find(x => x.id === caseId);
    if (!c) return null;
    const updated = applyCaseAction(c, { ...action, id: newId('act'), at: action.at ?? new Date().toISOString() });
    if (updated === c) return null;
    attendanceRepository.saveAttendanceCase(updated);
    return updated;
  },
};
