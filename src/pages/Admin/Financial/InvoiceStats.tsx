import type { Invoice } from '../../../types';
import { DollarSign, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

const total = (invoices: Invoice[], status?: Invoice['status']) =>
  invoices.filter(i => !status || i.status === status).reduce((acc, i) => acc + i.amount, 0);

/** Totais por situação */
export function InvoiceStats({ invoices }: { invoices: Invoice[] }) {
  const cards = [
    { label: 'Faturamento Total', amount: total(invoices), icon: <DollarSign size={22} />, background: 'rgba(139,92,246,0.15)', color: 'var(--primary)', textColor: 'var(--text-primary)' },
    { label: 'Recebido (Pago)', amount: total(invoices, 'PAID'), icon: <CheckCircle2 size={22} />, background: 'rgba(34,197,94,0.15)', color: 'var(--success)' },
    { label: 'Pendente A Vencer', amount: total(invoices, 'PENDING'), icon: <Clock size={22} />, background: 'rgba(234,179,8,0.15)', color: 'var(--warning)' },
    { label: 'Em Atraso (Vencido)', amount: total(invoices, 'OVERDUE'), icon: <AlertCircle size={22} />, background: 'rgba(239,68,68,0.15)', color: 'var(--danger)' },
  ];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: 16, marginBottom: 28 }}>
      {cards.map(({ label, amount, icon, background, color, textColor = color }) => (
        <div key={label} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 16, padding: '18px 20px', display: 'flex', gap: 14, alignItems: 'center' }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
            {icon}
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: textColor }}>R$ {amount.toFixed(2)}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
