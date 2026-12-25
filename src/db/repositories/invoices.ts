import type { Invoice } from '../../types';
import { resolveInvoicesStatus } from '../../engine/FinancialEngine';
import { collection } from '../collection';
import { KEYS } from '../storage';

const invoices = collection<Invoice>(KEYS.INVOICES);

export const invoicesRepository = {
  getRawInvoices: (): Invoice[] => invoices.list(),
  saveInvoices: (list: Invoice[]) => invoices.save(list),

  getInvoices(): Invoice[] {
    const raw = invoicesRepository.getRawInvoices();
    const resolved = resolveInvoicesStatus(raw);
    if (JSON.stringify(raw) !== JSON.stringify(resolved)) {
      invoicesRepository.saveInvoices(resolved);
    }
    return resolved;
  },

  getInvoicesForStudent(studentId: string): Invoice[] {
    return invoicesRepository.getInvoices().filter(inv => inv.studentId === studentId);
  },

  addInvoice: (invoice: Invoice) => invoices.insert(invoice),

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
};
