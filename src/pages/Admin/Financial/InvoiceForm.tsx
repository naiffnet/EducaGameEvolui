import { DollarSign, Plus } from 'lucide-react';
import type { InvoicesState } from './useInvoices';

/** Lançamento de cobrança */
export function InvoiceForm({ students, draft, set, setShowAddForm, handleCreateInvoice }: InvoicesState) {
  const { selectedStudentId, description, amount, dueDate } = draft;
  return (
    <div className="card" style={{ marginBottom: 28, borderLeft: '4px solid var(--primary)' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <DollarSign size={18} className="text-brand" /> Lançar Nova Mensalidade / Cobrança
      </h3>
      <form onSubmit={handleCreateInvoice} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: 16 }}>
        <div>
          <label htmlFor="inv-student" className="field-label">Estudante</label>
          <select
            id="inv-student"
            className="form-select"
            value={selectedStudentId}
            onChange={e => set({ selectedStudentId: e.target.value })}
            required
          >
            <option value="">-- Selecionar Estudante --</option>
            {students.map(st => (
              <option key={st.id} value={st.id}>
                {st.name} ({st.schoolClass || 'Sem turma'})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="inv-desc" className="field-label">Descrição da Cobrança</label>
          <input
            id="inv-desc"
            type="text"
            className="form-input"
            placeholder="Ex: Mensalidade Agosto/2026"
            value={description}
            onChange={e => set({ description: e.target.value })}
            required
          />
        </div>

        <div>
          <label htmlFor="inv-amount" className="field-label">Valor (R$)</label>
          <input
            id="inv-amount"
            type="number"
            step="0.01"
            min="0.01"
            className="form-input"
            placeholder="450.00"
            value={amount}
            onChange={e => set({ amount: e.target.value })}
            required
          />
        </div>

        <div>
          <label htmlFor="inv-duedate" className="field-label">Data de Vencimento</label>
          <input
            id="inv-duedate"
            type="date"
            className="form-input"
            value={dueDate}
            onChange={e => set({ dueDate: e.target.value })}
            required
          />
        </div>

        <div style={{ gridColumn: '1/-1', display: 'flex', gap: 10, marginTop: 8 }}>
          <button type="submit" className="btn btn-primary row gap-6">
            <Plus size={16} /> Confirmar Lançamento
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
