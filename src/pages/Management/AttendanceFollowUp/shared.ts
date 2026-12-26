import type React from 'react';
import { db } from '../../../db/database';
import type { AttendanceCase, User } from '../../../types';

export const STATUS_COLOR: Record<AttendanceCase['status'], string> = {
  OPEN: 'var(--danger)', FAMILY_CONTACTED: 'var(--warning)', REFERRED: 'var(--accent)', FOLLOW_UP: 'var(--primary)', CLOSED: 'var(--text-tertiary)',
};

/** Contatos para a busca ativa: responsáveis com conta, responsável do cadastro e outros contatos (CNMP, p. 69) */
export function contactsOf(student: User | undefined): { label: string; phone?: string }[] {
  if (!student) return [];
  const list: { label: string; phone?: string }[] = db.getGuardiansForStudent(student.id).map(g => ({ label: g.guardian.name.includes(`(${g.relationship})`) ? g.guardian.name : `${g.guardian.name} (${g.relationship})`, phone: g.guardian.phoneNumber }));
  if (student.guardianName && !list.some(c => c.label.startsWith(student.guardianName!))) list.push({ label: `${student.guardianName} (responsável)`, phone: student.guardianPhone });
  for (const c of student.emergencyContacts ?? []) list.push({ label: `${c.name} (${c.relationship})`, phone: c.phone });
  return list;
}

export const inputStyle: React.CSSProperties = { padding: 8, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' };
