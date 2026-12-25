export type InvoiceStatus = 'PENDING' | 'PAID' | 'OVERDUE';

/** Cobrança/Mensalidade financeira (Entrega F) */
export interface Invoice {
  id: string;
  studentId: string;
  description: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  status: InvoiceStatus;
  paidAt?: string; // ISO datetime
  createdAt: string; // ISO datetime
}
