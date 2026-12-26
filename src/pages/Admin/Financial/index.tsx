import type React from 'react';
import { Plus } from 'lucide-react';
import { useInvoices } from './useInvoices';
import { InvoiceStats } from './InvoiceStats';
import { InvoiceForm } from './InvoiceForm';
import { InvoiceFilters } from './InvoiceFilters';
import { InvoiceTable } from './InvoiceTable';

export const Financial: React.FC = () => {
  const state = useInvoices();
  const { invoices, showAddForm, setShowAddForm } = state;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '4px 0' }} role="region" aria-label="Gestão Financeira Escolar">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 6px', color: 'var(--text-primary)' }}>
            Gestão Financeira & Mensalidades
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: 14 }}>
            Lançamento de cobranças · Controle de mensalidades · Baixa manual · Status de vencimento automático (Regra F1)
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowAddForm(!showAddForm)}
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <Plus size={18} /> Lançar Mensalidade / Cobrança
        </button>
      </div>

      <InvoiceStats invoices={invoices} />
      {showAddForm && <InvoiceForm {...state} />}
      <InvoiceFilters {...state} />
      <InvoiceTable {...state} />
    </div>
  );
};
