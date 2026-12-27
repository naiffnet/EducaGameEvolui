import React, { useState } from 'react';
import { Users } from 'lucide-react';
import { db } from '../../../db/database';
import type { Invoice, User } from '../../../types';
import { useSystem } from '../../../context/SystemContext';
import { classInvoices } from '../../../engine/SchoolFinance';
import { toISODate } from '../../../lib/dates';
import { newId } from '../../../lib/ids';
import { brl } from '../../../lib/money';

/** Mensalidades de uma turma inteira, por um ou mais meses */
export function ClassInvoiceForm({ students, invoices, onDone }: { students: User[]; invoices: Invoice[]; onDone: () => void }) {
  const { addLog } = useSystem();
  const classes = [...new Set(students.map(s => s.schoolClass).filter((c): c is string => !!c))].sort();
  const [draft, setDraft] = useState({ schoolClass: classes[0] ?? '', description: 'Mensalidade', amount: '', firstDueDate: toISODate(), months: 1 });
  const set = (changes: Partial<typeof draft>) => setDraft(d => ({ ...d, ...changes }));
  const [message, setMessage] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(draft.amount);
    if (!(amount > 0) || !draft.description.trim()) return;
    const created = classInvoices(students, invoices, { ...draft, description: draft.description.trim(), amount }, () => newId('inv'));
    if (!created.length) return setMessage('Nada a lançar: todos os alunos desta turma já têm estas cobranças.');
    if (!window.confirm(`Lançar ${created.length} cobranças de ${brl(amount)} para ${draft.schoolClass}?`)) return;
    db.addInvoices(created);
    addLog('Lançamento Financeiro', `${created.length} cobranças lançadas para ${draft.schoolClass}.`);
    setMessage(`${created.length} cobranças lançadas.`);
    onDone();
  };

  return (
    <form className="card mg-section" onSubmit={submit}>
      <h3><Users size={18} className="text-brand" /> Lançar para a turma toda</h3>
      <div className="mg-form">
        <label>Turma<select className="form-select" required value={draft.schoolClass} onChange={e => set({ schoolClass: e.target.value })}>{classes.map(c => <option key={c}>{c}</option>)}</select></label>
        <label>Descrição<input className="form-input" required maxLength={80} value={draft.description} onChange={e => set({ description: e.target.value })} /></label>
        <label>Valor por aluno (R$)<input className="form-input" type="number" step="0.01" min="0.01" required value={draft.amount} onChange={e => set({ amount: e.target.value })} /></label>
        <label>Primeiro vencimento<input className="form-input" type="date" required value={draft.firstDueDate} onChange={e => set({ firstDueDate: e.target.value })} /></label>
        <label>Quantos meses<input className="form-input" type="number" min={1} max={12} required value={draft.months} onChange={e => set({ months: Math.min(12, Math.max(1, Number(e.target.value))) })} /></label>
      </div>
      <button type="submit" className="btn btn-primary btn-sm">Lançar cobranças</button>
      <span role="status" className="fs-13 text-soft" style={{ marginLeft: 12 }}>{message}</span>
    </form>
  );
}
