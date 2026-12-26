import React, { useCallback, useMemo, useState } from 'react';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import type { AttendanceActionKind, AttendanceCase, AttendancePolicy, User } from '../../../types';
import {
  ACTION_LABELS, DEFAULT_ATTENDANCE_POLICY, findStudentsNeedingCase, summarizeStudentAttendance,
  type StudentAttendanceSummary,
} from '../../../engine/AttendanceRisk';

/** Alertas e casos da busca ativa, com as ações da equipe */
export function useFollowUp(currentUser: User) {
  const { config, updateConfig, addLog } = useSystem();
  const policy: AttendancePolicy = config.attendancePolicy ?? DEFAULT_ATTENDANCE_POLICY;

  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion(v => v + 1), []);
  const [actionForm, setActionForm] = useState<{ caseId: string; kind: AttendanceActionKind; channel: string; description: string } | null>(null);
  const [printCase, setPrintCase] = useState<AttendanceCase | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const data = useMemo(() => {
    const now = new Date();
    const students = db.getUsers().filter(u => u.role === 'STUDENT');
    const records = db.getAttendanceRecords();
    const cases = db.getAttendanceCases().sort((a, b) => b.openedAt.localeCompare(a.openedAt));
    return {
      now, students, records, cases,
      alerts: findStudentsNeedingCase(students, records, cases, now, policy),
      byId: new Map(students.map(s => [s.id, s])),
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- version relê o banco depois de gravar
  }, [version, policy]);

  const me = { id: currentUser.id, name: currentUser.name };

  const openCase = (s: StudentAttendanceSummary) => {
    const student = data.byId.get(s.studentId);
    if (!student) return;
    db.openAttendanceCase(student, s.reasons.join('; '), me);
    addLog('Busca Ativa', `Acompanhamento aberto para ${student.name}: ${s.reasons.join('; ')}`, 'warning');
    reload();
  };

  /** Mensagem pelo app aos responsáveis com conta; registra o contato no caso, se houver */
  const messageFamily = (student: User, c?: AttendanceCase) => {
    const guardians = db.getGuardiansForStudent(student.id);
    if (!guardians.length) {
      setNotice(`${student.name} não tem responsável com acesso ao app. Use os telefones da ficha.`);
      return;
    }
    const s = summarizeStudentAttendance(student.id, data.records, data.now, policy);
    const body = `Olá! Notamos ${s.consecutiveUnjustified > 1 ? `${s.consecutiveUnjustified} faltas seguidas` : 'faltas recentes'} de ${student.name.split(' ')[0]}. ` +
      'Está tudo bem? Queremos ajudar para que não perca o ritmo. Se houver atestado ou motivo, pode nos contar por aqui ou na secretaria.';
    for (const g of guardians) db.sendDirectMessage(currentUser, g.guardian, body, student.id);
    if (c) db.addAttendanceCaseAction(c.id, { kind: 'FAMILY_CONTACT', byId: me.id, byName: me.name, channel: 'Mensagem no app', description: body });
    addLog('Busca Ativa', `Mensagem enviada aos responsáveis de ${student.name}.`);
    setNotice(`Mensagem enviada a ${guardians.map(g => g.guardian.name).join(', ')}.`);
    reload();
  };

  const submitAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionForm || !actionForm.description.trim()) return;
    const updated = db.addAttendanceCaseAction(actionForm.caseId, {
      kind: actionForm.kind, byId: me.id, byName: me.name,
      channel: actionForm.channel.trim() || undefined, description: actionForm.description.trim(),
    });
    if (updated) addLog('Busca Ativa', `${ACTION_LABELS[actionForm.kind]} — ${updated.studentName}`);
    setActionForm(null);
    reload();
  };

  const printForm = (c: AttendanceCase) => {
    setPrintCase(c);
    setTimeout(() => window.print(), 50);
  };

  return { config, updateConfig, addLog, policy, data, actionForm, setActionForm, printCase, notice, setNotice, openCase, messageFamily, submitAction, printForm };
}

export type FollowUpState = ReturnType<typeof useFollowUp>;
