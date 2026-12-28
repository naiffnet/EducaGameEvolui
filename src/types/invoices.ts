export type InvoiceStatus = 'PENDING' | 'PAID' | 'OVERDUE';

/** Cobrança/Mensalidade financeira (Entrega F) */
export interface Invoice {
  id: string;
  studentId: string;
  /** Nome na data do lançamento: a cobrança continua legível se a conta for excluída */
  studentName?: string;
  description: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  status: InvoiceStatus;
  paidAt?: string; // ISO datetime
  createdAt: string; // ISO datetime
}

/** Conta a pagar ou receita que não é mensalidade */
export interface FinanceEntry {
  id: string;
  kind: 'IN' | 'OUT';
  description: string;
  category: string;
  /** Fornecedor ou origem do dinheiro */
  party?: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  /** Ausente = em aberto */
  paidAt?: string; // ISO datetime
  createdAt: string; // ISO datetime
}
