import type { Invoice } from '../../../types';
import { DollarSign, CheckCircle2 } from 'lucide-react';
import { formatDate } from '../../../lib/dates';
import { sectionTitle } from './shared';

/** Mensalidades */
export function FinancialTab({ invoices }: { invoices: Invoice[] }) {
  return (
    <div className="card">
      <h3 style={sectionTitle}><DollarSign size={18} style={{ color: 'var(--success)' }} /> Mensalidades</h3>
      {invoices.length === 0 ? (
        <div style={{ padding: 24, textAlign: 'center', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
          <CheckCircle2 size={32} style={{ color: 'var(--success)', marginBottom: 8 }} />
          <p style={{ margin: 0, fontWeight: 700, color: 'var(--text-primary)' }}>Nenhuma cobrança lançada.</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border)' }}>
                <th scope="col" style={{ padding: '12px 14px', textAlign: 'left', fontSize: 12 }}>Descrição</th>
                <th scope="col" style={{ padding: '12px 14px', textAlign: 'left', fontSize: 12 }}>Vencimento</th>
                <th scope="col" style={{ padding: '12px 14px', textAlign: 'right', fontSize: 12 }}>Valor</th>
                <th scope="col" style={{ padding: '12px 14px', textAlign: 'center', fontSize: 12 }}>Situação</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 14px', fontWeight: 600, fontSize: 13 }}>{inv.description}</td>
                  <td style={{ padding: '12px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>
                    {formatDate(inv.dueDate)}
                  </td>
                  <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 700, fontSize: 13 }}>
                    {inv.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                    {inv.status === 'PAID' && <span className="badge badge-success">Pago</span>}
                    {inv.status === 'PENDING' && <span className="badge badge-warning">A vencer</span>}
                    {inv.status === 'OVERDUE' && <span className="badge badge-danger">Em atraso</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
