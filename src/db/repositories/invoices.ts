import type { FinanceEntry, Invoice } from '../../types';
import { resolveInvoicesStatus } from '../../engine/FinancialEngine';
import { collection } from '../collection';
import { KEYS } from '../storage';

const invoices = collection<Invoice>(KEYS.INVOICES);
const entries = collection<FinanceEntry>(KEYS.FINANCE_ENTRIES);

export const invoicesRepository = {
  getRawInvoices: (): Invoice[] => invoices.list(),
  saveInvoices: (list: Invoice[]) => invoices.save(list),

  /** O atraso é calculado na leitura e nunca gravado: a família lê, mas não pode alterar cobranças */
  getInvoices: (): Invoice[] => resolveInvoicesStatus(invoices.list()),

  getInvoicesForStudent(studentId: string): Invoice[] {
    return invoicesRepository.getInvoices().filter(inv => inv.studentId === studentId);
  },

  addInvoice: (invoice: Invoice) => invoices.insert(invoice),
  addInvoices: (list: Invoice[]) => invoices.save([...invoices.list(), ...list]),

  markInvoicePaid(invoiceId: string) {
    const invoices = invoicesRepository.getRawInvoices();
    const idx = invoices.findIndex(i => i.id === invoiceId);
    if (idx !== -1) {
      invoices[idx] = {
        ...invoices[idx],
        status: 'PAID',
        paidAt: new Date().toISOString(),
      };
      invoicesRepository.saveInvoices(invoices);
    }
  },

  deleteInvoice: (id: string) => invoices.remove(id),

  getFinanceEntries: (): FinanceEntry[] => entries.list(),
  saveFinanceEntry: (entry: FinanceEntry) => entries.upsert(entry),
  deleteFinanceEntry: (id: string) => entries.remove(id),
};
