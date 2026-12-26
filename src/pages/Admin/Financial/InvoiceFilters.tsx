import { Search } from 'lucide-react';
import type { InvoicesState } from './useInvoices';

export function InvoiceFilters({ searchQuery, setSearchQuery, statusFilter, setStatusFilter }: InvoicesState) {
  return (
    <div className="card" style={{ padding: '14px 18px', marginBottom: 20, display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-tertiary)', padding: '7px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
        <Search size={16} style={{ color: 'var(--text-tertiary)' }} />
        <input
          type="text"
          placeholder="Buscar por estudante ou descrição..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          style={{ border: 'none', background: 'transparent', color: 'var(--text-primary)', outline: 'none', width: '100%', fontSize: 13 }}
        />
      </div>
      <select
        className="form-select"
        value={statusFilter}
        onChange={e => setStatusFilter(e.target.value)}
        style={{ padding: '7px 12px', fontSize: 13 }}
      >
        <option value="ALL">Todos os Status</option>
        <option value="PAID">Pagas</option>
        <option value="PENDING">Pendentes</option>
        <option value="OVERDUE">Atrasadas</option>
      </select>
    </div>
  );
}
