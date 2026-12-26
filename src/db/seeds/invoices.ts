import type { Invoice } from '../../types';

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'inv-1',
    studentId: 'user-student', // Ana Silva
    description: 'Mensalidade Junho/2026',
    amount: 450.00,
    dueDate: '2026-06-10',
    status: 'PAID',
    paidAt: '2026-06-08T14:20:00.000Z',
    createdAt: '2026-06-01T08:00:00.000Z',
  },
  {
    id: 'inv-2',
    studentId: 'user-student', // Ana Silva
    description: 'Mensalidade Julho/2026',
    amount: 450.00,
    dueDate: '2026-07-10',
    status: 'PENDING', // Será computado como OVERDUE se hoje > 2026-07-10
    createdAt: '2026-07-01T08:00:00.000Z',
  },
  {
    id: 'inv-3',
    studentId: 'user-student', // Ana Silva
    description: 'Mensalidade Agosto/2026',
    amount: 450.00,
    dueDate: '2026-08-10',
    status: 'PENDING',
    createdAt: '2026-07-20T08:00:00.000Z',
  },
  {
    id: 'inv-4',
    studentId: 'user-student-pedro', // Pedro Alves
    description: 'Mensalidade Julho/2026',
    amount: 480.00,
    dueDate: '2026-07-15',
    status: 'PAID',
    paidAt: '2026-07-14T11:30:00.000Z',
    createdAt: '2026-07-01T08:00:00.000Z',
  },
];
