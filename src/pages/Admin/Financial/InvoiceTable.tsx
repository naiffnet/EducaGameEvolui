import type { InvoicesState } from './useInvoices';
import { InvoiceRow } from './InvoiceRow';

export function InvoiceTable({ filteredInvoices, students, handleMarkPaid, handleDeleteInvoice }: InvoicesState) {
  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--bg-tertiary)' }}>
              <th style={{ padding: '14px 18px', textAlign: 'left', fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)' }}>Estudante</th>
              <th style={{ padding: '14px 18px', textAlign: 'left', fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)' }}>Descrição</th>
              <th style={{ padding: '14px 18px', textAlign: 'left', fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)' }}>Vencimento</th>
              <th style={{ padding: '14px 18px', textAlign: 'right', fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)' }}>Valor</th>
              <th style={{ padding: '14px 18px', textAlign: 'center', fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)' }}>Status</th>
              <th style={{ padding: '14px 18px', textAlign: 'center', fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)', minWidth: 160 }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.map((inv, idx) => (
              <InvoiceRow
                key={inv.id}
                invoice={inv}
                student={students.find(s => s.id === inv.studentId)}
                striped={idx % 2 === 1}
                onMarkPaid={handleMarkPaid}
                onDelete={handleDeleteInvoice}
              />
            ))}

            {filteredInvoices.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-tertiary)' }}>
                  Nenhuma mensalidade ou cobrança encontrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
