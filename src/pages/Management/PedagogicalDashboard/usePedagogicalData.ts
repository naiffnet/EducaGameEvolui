import { useState } from 'react';
import { db } from '../../../db/database';
import type { User, AttendanceRecord } from '../../../types';
import { useSystem } from '../../../context/SystemContext';
import { DEFAULT_ATTENDANCE_POLICY, summarizeStudentAttendance } from '../../../engine/AttendanceRisk';

/** Números da escola usados na tela e no relatório impresso */
export function usePedagogicalData() {
  const { config } = useSystem();
  const policy = config.attendancePolicy ?? DEFAULT_ATTENDANCE_POLICY;
  const [users] = useState<User[]>(() => db.getUsers());
  const [attendance] = useState<AttendanceRecord[]>(() => db.getAttendanceRecords());

  const students = users.filter(u => u.role === 'STUDENT');
  const instructors = users.filter(u => u.role === 'INSTRUCTOR');

  // Compute school classes
  const schoolClasses = Array.from(new Set(students.map(s => s.schoolClass).filter((c): c is string => !!c))).sort();

  // Compute Attendance metrics
  const totalAttendanceCount = attendance.length;
  const presentCount = attendance.filter(a => a.present).length;
  const globalAttendanceRate = totalAttendanceCount > 0
    ? Math.round((presentCount / totalAttendanceCount) * 100)
    : null;

  // Alunos em risco pelas mesmas regras da Busca Ativa (faltas seguidas, faltas na janela, frequência < mínimo)
  const now = new Date();
  const studentsAtRisk = students
    .map(student => ({ student, summary: summarizeStudentAttendance(student.id, attendance, now, policy) }))
    .filter(item => item.summary.risk !== 'NONE')
    .map(item => ({ ...item, absences: item.summary.unjustified }));

  const classes = schoolClasses.map(name => {
    const records = attendance.filter(a => a.schoolClass === name);
    const presents = records.filter(a => a.present).length;
    return {
      name,
      studentCount: students.filter(s => s.schoolClass === name).length,
      rate: records.length > 0 ? Math.round((presents / records.length) * 100) : 100,
    };
  });

  return { config, now, students, instructors, classes, globalAttendanceRate, studentsAtRisk };
}

export type PedagogicalData = ReturnType<typeof usePedagogicalData>;
