import type { Invoice, User } from '../../../types';
import { CheckCircle2, AlertCircle, Clock, Trash2 } from 'lucide-react';
import { formatDate } from '../../../lib/dates';

interface InvoiceRowProps {
  invoice: Invoice;
  student?: User;
  striped: boolean;
  onMarkPaid: (invoice: Invoice) => void;
  onDelete: (invoice: Invoice) => void;
}

export function InvoiceRow({ invoice: inv, student, striped, onMarkPaid, onDelete }: InvoiceRowProps) {
  return (
    <tr style={{ background: striped ? 'var(--bg-tertiary)' : 'transparent', transition: 'background 0.2s' }}>
      <td style={{ padding: '13px 18px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 14 }}>
          {student?.name || 'Estudante Desconhecido'}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
          {student?.schoolClass || 'Sem turma'} · {student?.email}
        </div>
      </td>

      <td style={{ padding: '13px 18px', fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', borderBottom: '1px solid var(--border)' }}>
        {inv.description}
      </td>

      <td style={{ padding: '13px 18px', fontSize: 13, color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)' }}>
        {formatDate(inv.dueDate)}
      </td>

      <td style={{ padding: '13px 18px', textAlign: 'right', fontSize: 14, fontWeight: 800, color: 'var(--text-primary)', borderBottom: '1px solid var(--border)' }}>
        R$ {inv.amount.toFixed(2)}
      </td>

      <td style={{ padding: '13px 18px', textAlign: 'center', borderBottom: '1px solid var(--border)' }}>
        {inv.status === 'PAID' && (
          <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <CheckCircle2 size={13} /> PAGO
          </span>
        )}
        {inv.status === 'PENDING' && (
          <span className="badge badge-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Clock size={13} /> PENDENTE
          </span>
        )}
        {inv.status === 'OVERDUE' && (
          <span className="badge badge-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <AlertCircle size={13} /> ATRASADO
          </span>
        )}
      </td>

      <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
          {inv.status !== 'PAID' && (
            <button
              onClick={() => onMarkPaid(inv)}
              className="btn btn-primary"
              style={{ padding: '5px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
              title="Dar baixa e marcar como pago"
            >
              <CheckCircle2 size={13} /> Dar Baixa
            </button>
          )}
          <button
            onClick={() => onDelete(inv)}
            className="btn btn-secondary"
            style={{ padding: '5px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, color: 'var(--danger)', borderColor: 'var(--danger)' }}
            title="Excluir cobrança"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </td>
    </tr>
  );
}
