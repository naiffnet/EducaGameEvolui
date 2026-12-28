import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { db } from '../../../db/database';
import { useInvoices } from './useInvoices';
import { InvoiceStats } from './InvoiceStats';
import { InvoiceForm } from './InvoiceForm';
import { InvoiceFilters } from './InvoiceFilters';
import { InvoiceTable } from './InvoiceTable';
import { ClassInvoiceForm } from './ClassInvoiceForm';
import { DelinquencyPanel } from './DelinquencyPanel';
import { EntriesPanel } from './EntriesPanel';
import { FinanceOverview } from './FinanceOverview';

const VIEWS = [['overview', 'Resumo'], ['invoices', 'Mensalidades'], ['entries', 'Contas e receitas'], ['late', 'Em atraso']] as const;

export const Financial: React.FC = () => {
  const state = useInvoices();
  const { invoices, students, showAddForm, setShowAddForm, loadData } = state;
  const [view, setView] = useState<(typeof VIEWS)[number][0]>('overview');
  const [entries, setEntries] = useState(db.getFinanceEntries);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '4px 0' }} role="region" aria-label="Gestão Financeira Escolar">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 6px', color: 'var(--text-primary)' }}>
            Gestão Financeira
          </h2>
          <p className="text-soft m-0 fs-14">
            Mensalidades, contas a pagar, outras receitas e o resultado de cada mês.
          </p>
        </div>
        {view === 'invoices' && (
          <button className="btn btn-primary row gap-8" aria-expanded={showAddForm} onClick={() => setShowAddForm(!showAddForm)}>
            <Plus size={18} /> Lançar cobrança
          </button>
        )}
      </div>

      <div className="mg-tabs">
        {VIEWS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={view === id} className={`btn btn-sm ${view === id ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setView(id)}>{label}</button>
        ))}
      </div>

      {view === 'overview' && <FinanceOverview invoices={invoices} entries={entries} />}
      {view === 'entries' && <EntriesPanel entries={entries} onChange={() => setEntries(db.getFinanceEntries())} />}
      {view === 'late' && <DelinquencyPanel invoices={invoices} students={students} />}
      {view === 'invoices' && <>
        <InvoiceStats invoices={invoices} />
        {showAddForm && <InvoiceForm {...state} />}
        {showAddForm && <ClassInvoiceForm students={students} invoices={invoices} onDone={loadData} />}
        <InvoiceFilters {...state} />
        <InvoiceTable {...state} />
      </>}
    </div>
  );
};
