import React, { useState } from 'react';
import { db } from '../../db/database';
import type { StudentAppointment, User } from '../../types';
import { newId } from '../../lib/ids';
import { toISODate } from '../../lib/dates';

/** Atendimentos: lista, formulário e solicitação */
export function useAppointments(currentUser: User) {
  const [appointments, setAppointments] = useState<StudentAppointment[]>(() => db.getStudentAppointments());

  // Quem pode atender: professores, coordenação e direção
  const [staffList] = useState(() => db.getUsers().filter(u => ['INSTRUCTOR', 'COORDINATOR', 'DIRECTOR'].includes(u.role)));

  const [showApptForm, setShowApptForm] = useState(false);
  const [draft, setDraft] = useState({
    targetStaffId: staffList[0]?.id || '',
    mode: 'PRESENTIAL' as StudentAppointment['mode'],
    category: 'ACADEMIC_DOUBT' as StudentAppointment['category'],
    date: toISODate(),
    timeSlot: '10:30',
    subject: '',
    notes: '',
  });
  const set = (changes: Partial<typeof draft>) => setDraft(d => ({ ...d, ...changes }));

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.subject.trim()) {
      alert('Por favor, informe o assunto do atendimento.');
      return;
    }

    const { targetStaffId, ...details } = draft;
    const staffMember = staffList.find(s => s.id === targetStaffId);

    const newAppt: StudentAppointment = {
      id: newId('appt'),
      studentId: currentUser.id,
      studentName: currentUser.name,
      targetStaffId,
      targetStaffName: staffMember?.name || 'Coordenação',
      targetStaffRole: (staffMember?.role as StudentAppointment['targetStaffRole']) || 'COORDINATOR',
      ...details,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    db.saveStudentAppointment(newAppt);
    setAppointments(db.getStudentAppointments());
    setShowApptForm(false);
    set({ subject: '', notes: '' });
    alert('✅ Atendimento solicitado com sucesso! Você receberá a confirmação em seu painel.');
  };

  const isManager = ['ADMIN', 'COORDINATOR', 'DIRECTOR'].includes(currentUser.role);
  const myAppointments = isManager ? appointments : appointments.filter(a => a.studentId === currentUser.id || a.targetStaffId === currentUser.id);

  const setStatus = (appointment: StudentAppointment, status: StudentAppointment['status']) => {
    db.saveStudentAppointment({ ...appointment, status });
    setAppointments(db.getStudentAppointments());
  };

  return { isStaff: currentUser.role !== 'STUDENT', setStatus, myAppointments, staffList, showApptForm, setShowApptForm, draft, set, handleCreateAppointment };
}

export type AppointmentsState = ReturnType<typeof useAppointments>;
