import React, { useState, useEffect, useCallback } from 'react';
import { db } from '../../../db/database';
import type { Invoice, User } from '../../../types';
import { useSystem } from '../../../context/SystemContext';
import { newId } from '../../../lib/ids';

/** Cobranças: lista, filtros, formulário e baixa */
export function useInvoices() {
  const { addLog } = useSystem();

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modal / Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [draft, setDraft] = useState({ selectedStudentId: '', description: '', amount: '', dueDate: '' });
  const set = (changes: Partial<typeof draft>) => setDraft(d => ({ ...d, ...changes }));

  const loadData = useCallback(() => {
    const allUsers = db.getUsers();
    setStudents(allUsers.filter(u => u.role === 'STUDENT'));
    setInvoices(db.getInvoices());
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const { selectedStudentId, description, amount, dueDate } = draft;
    if (!selectedStudentId || !description.trim() || !amount || !dueDate) {
      alert('Preencha todos os campos da cobrança.');
      return;
    }

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      alert('Informe um valor válido.');
      return;
    }

    const student = students.find(s => s.id === selectedStudentId);

    const newInvoice: Invoice = {
      id: newId('inv'),
      studentId: selectedStudentId,
      studentName: student?.name,
      description: description.trim(),
      amount: numericAmount,
      dueDate,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    db.addInvoice(newInvoice);
    addLog(
      'Lançamento Financeiro',
      `Fatura "${newInvoice.description}" de R$ ${numericAmount.toFixed(2)} lançada para ${student?.name || 'Estudante'}.`,
      'success'
    );

    set({ description: '', amount: '', dueDate: '' });
    setShowAddForm(false);
    loadData();
  };

  const handleMarkPaid = (inv: Invoice) => {
    db.markInvoicePaid(inv.id);
    const student = students.find(s => s.id === inv.studentId);
    addLog(
      'Baixa Financeira',
      `Pagamento da fatura "${inv.description}" (R$ ${inv.amount.toFixed(2)}) de ${student?.name || 'Estudante'} confirmado.`,
      'success'
    );
    loadData();
  };

  const handleDeleteInvoice = (inv: Invoice) => {
    if (!window.confirm(`Excluir a cobrança "${inv.description}" de R$ ${inv.amount.toFixed(2)}?`)) return;
    db.deleteInvoice(inv.id);
    addLog('Exclusão de Fatura', `Fatura "${inv.description}" excluída do sistema.`, 'warning');
    loadData();
  };

  // Filtered invoices
  const filteredInvoices = invoices.filter(inv => {
    const student = students.find(s => s.id === inv.studentId);
    const studentName = student?.name.toLowerCase() || '';
    const matchQuery = studentName.includes(searchQuery.toLowerCase()) || inv.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || inv.status === statusFilter;
    return matchQuery && matchStatus;
  });

  return {
    invoices, students, loadData, filteredInvoices, searchQuery, setSearchQuery, statusFilter, setStatusFilter,
    showAddForm, setShowAddForm, draft, set, handleCreateInvoice, handleMarkPaid, handleDeleteInvoice,
  };
}

export type InvoicesState = ReturnType<typeof useInvoices>;
