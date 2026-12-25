import { Search, X, Filter } from 'lucide-react';
import type { UserFilterState } from './useUserList';

/** Busca, turma e quantidade por página */
export function UserFilters({
  activeTab, searchQuery, setSearchQuery, selectedClassFilter, setSelectedClassFilter, itemsPerPage, setItemsPerPage, availableClasses,
}: UserFilterState) {
  return (
    <div className="card" style={{ padding: '14px 18px', marginBottom: 20, display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap', borderRadius: 16 }}>
      {/* Search Input */}
      <div style={{ flex: 1, minWidth: 240, display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-tertiary)', padding: '8px 14px', borderRadius: 12, border: '1px solid var(--border)' }}>
        <Search size={16} style={{ color: 'var(--text-tertiary)' }} />
        <input
          type="text"
          placeholder="Buscar por nome, e-mail, matrícula ou turma..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          style={{ border: 'none', background: 'transparent', color: 'var(--text-primary)', outline: 'none', width: '100%', fontSize: 13 }}
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', display: 'flex', padding: 0 }}>
            <X size={14} />
          </button>
        )}
      </div>

      {/* School Class Filter */}
      {(activeTab === 'ALL' || activeTab === 'STUDENT') && availableClasses.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Filter size={14} style={{ color: 'var(--text-tertiary)' }} />
          <select
            className="form-select"
            value={selectedClassFilter}
            onChange={e => setSelectedClassFilter(e.target.value)}
            style={{ padding: '8px 12px', fontSize: 13, borderRadius: 10 }}
          >
            <option value="ALL">Todas as Turmas</option>
            {availableClasses.map(ac => (
              <option key={ac} value={ac}>{ac}</option>
            ))}
          </select>
        </div>
      )}

      {/* Page Size Selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
        <span>Exibir:</span>
        <select
          className="form-select"
          value={itemsPerPage}
          onChange={e => setItemsPerPage(Number(e.target.value))}
          style={{ padding: '8px 10px', fontSize: 13, borderRadius: 10 }}
        >
          <option value={10}>10 por pág.</option>
          <option value={25}>25 por pág.</option>
          <option value={50}>50 por pág.</option>
          <option value={100}>100 por pág.</option>
        </select>
      </div>
    </div>
  );
}
