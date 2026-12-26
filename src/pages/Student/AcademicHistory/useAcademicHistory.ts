import { useState, useMemo } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';

/** Aluno escolhido e os dados escolares dele */
export function useAcademicHistory(userId?: string) {
  const { currentUser: loggedInUser } = useAuth();
  const { addLog } = useSystem();
  const [, setVersion] = useState(0);

  const allUsers = useMemo(() => db.getUsers(), []);
  const allStudents = useMemo(() => allUsers.filter(u => u.role === 'STUDENT'), [allUsers]);
  const isStaff = loggedInUser?.role !== 'STUDENT';

  const [selectedStudentId, setSelectedStudentId] = useState<string>(() => {
    if (userId) return userId;
    if (loggedInUser?.role === 'STUDENT') return loggedInUser.id;
    return allStudents.length > 0 ? allStudents[0].id : loggedInUser?.id || '';
  });

  const targetId = isStaff ? selectedStudentId : (userId || loggedInUser?.id || '');
  const user = allUsers.find(u => u.id === targetId);
  const record = db.getAcademicRecord(targetId);
  const attendance = useMemo(() => db.getAttendanceForStudent(targetId), [targetId]);
  const attendancePresentCount = useMemo(() => attendance.filter(a => a.present).length, [attendance]);
  const attendanceRate = attendance.length > 0 ? Math.round((attendancePresentCount / attendance.length) * 100) : 0;

  const averageGrade = useMemo(() => {
    if (!record.grades.length) return null;
    return Math.round((record.grades.reduce((a, g) => a + g.grade, 0) / record.grades.length) * 10) / 10;
  }, [record.grades]);

  const overallProgress = useMemo(() => db.getOverallProgress(targetId), [targetId]);

  const activeEnrollments = record.enrollmentHistory.filter(e => e.status === 'active').length;
  const completedEnrollments = record.enrollmentHistory.filter(e => e.status === 'completed').length;

  const canEditObservations = !!loggedInUser && ['ADMIN', 'COORDINATOR', 'DIRECTOR'].includes(loggedInUser.role);
  const saveObservations = (text: string) => {
    db.updateGeneralObservations(targetId, text);
    addLog('Observações do Histórico', `Observações gerais de ${user?.name} atualizadas.`);
    setVersion(v => v + 1);
  };

  return {
    canEditObservations, saveObservations, allStudents, isStaff, selectedStudentId, setSelectedStudentId, user, record, attendance, attendancePresentCount, attendanceRate,
    averageGrade, overallProgress, activeEnrollments, completedEnrollments,
  };
}

export type AcademicHistoryState = ReturnType<typeof useAcademicHistory>;
