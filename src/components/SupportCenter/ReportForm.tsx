import type { SchoolReport } from '../../types';
import { ShieldAlert, Lock } from 'lucide-react';
import type { ReportsState } from './useReports';

const CATEGORIES: { id: SchoolReport['category']; label: string }[] = [
  { id: 'BULLYING', label: '🛑 Bullying Escolar' },
  { id: 'CYBERBULLYING', label: '🌐 Cyberbullying' },
  { id: 'AGGRESSION', label: '⚠️ Agressão Verbal / Física' },
  { id: 'DISCRIMINATION', label: '⚖️ Preconceito / Discriminação' },
  { id: 'VANDALISM', label: '🏚️ Vandalismo' },
  { id: 'OTHER', label: '❓ Outros Incidentes' },
];

const URGENCIES: { id: SchoolReport['urgency']; label: string; activeClass: string; color: string; fontWeight?: number }[] = [
  { id: 'NORMAL', label: 'Normal', activeClass: 'btn-secondary', color: 'primary' },
  { id: 'HIGH', label: '⚡ Alta Prioridade', activeClass: 'btn-warning', color: 'warning' },
  { id: 'URGENT', label: '🚨 Urgente (Alerta Vermelho)', activeClass: 'btn-danger', color: 'danger', fontWeight: 800 },
];

export function ReportForm({ draft, set, setShowReportForm, handleCreateReport }: ReportsState) {
  const { isAnonymous, category, urgency, location, incidentDate, description, involvedPeople } = draft;
  return (
    <form
      onSubmit={handleCreateReport}
      className="card"
      style={{
        padding: 28,
        marginBottom: 28,
        border: '2px solid var(--danger)',
        background: 'var(--bg-secondary)',
        boxShadow: 'var(--shadow-glow)'
      }}
    >
      {/* Header with Title & Anonymous Mode Highlight Pill */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
        <h4 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldAlert size={22} /> Registrar Ocorrência / Denúncia Escolar
        </h4>

        <div style={{ padding: '8px 16px', background: isAnonymous ? 'rgba(52, 211, 153, 0.12)' : 'var(--bg-tertiary)', border: `1px solid ${isAnonymous ? 'var(--success)' : 'var(--border)'}`, borderRadius: 'var(--radius-full)' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontWeight: 800, color: isAnonymous ? 'var(--success)' : 'var(--text-secondary)', fontSize: 13, margin: 0 }}>
            <input type="checkbox" checked={isAnonymous} onChange={e => set({ isAnonymous: e.target.checked })} style={{ width: 16, height: 16 }} />
            🔒 Enviar em Modo 100% ANÔNIMO
          </label>
        </div>
      </div>

      <div className="form-group" style={{ marginBottom: 20 }}>
        <label className="form-label" style={{ fontWeight: 800, color: 'var(--text-primary)' }}>Nível de Urgência da Ocorrência</label>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {URGENCIES.map(({ id, label, activeClass, color, fontWeight }) => (
            <button
              key={id}
              type="button"
              className={`btn ${urgency === id ? activeClass : 'btn-ghost'}`}
              style={{ padding: '8px 16px', fontSize: 13, border: urgency === id ? `2px solid var(--${color})` : '1px solid var(--border)', background: urgency === id ? `var(--${color}-glow)` : 'transparent', fontWeight }}
              onClick={() => set({ urgency: id })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="form-group" style={{ marginBottom: 20 }}>
        <label className="form-label" style={{ fontWeight: 800, color: 'var(--text-primary)' }}>Tipo de Ocorrência</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(200px, 100%), 1fr))', gap: 8 }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              type="button"
              className={`btn ${category === cat.id ? 'btn-primary' : 'btn-secondary'}`}
              style={{
                padding: '10px 12px',
                fontSize: 12,
                justifyContent: 'flex-start',
                border: category === cat.id ? '2px solid var(--primary)' : '1px solid var(--border)',
                background: category === cat.id ? 'var(--primary)' : 'var(--bg-tertiary)'
              }}
              onClick={() => set({ category: cat.id })}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Form Grid Section: Local & Data */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: 18, marginBottom: 18 }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Local do Ocorrido</label>
          <input
            type="text"
            className="form-input"
            placeholder="Ex: Pátio da escola, Quadra, Refeitório"
            value={location}
            onChange={e => set({ location: e.target.value })}
          />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Data da Ocorrência</label>
          <input type="date" className="form-input" value={incidentDate} onChange={e => set({ incidentDate: e.target.value })} />
        </div>
      </div>

      {/* Full Width Section: Descrição Detalhada */}
      <div className="form-group">
        <label className="form-label">Descrição Detalhada do Fato</label>
        <textarea
          className="form-textarea"
          rows={4}
          style={{ width: '100%', minHeight: 110 }}
          placeholder="Relate com detalhes o que aconteceu para que a coordenação possa tomar providências imediatas..."
          value={description}
          onChange={e => set({ description: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Pessoas Envolvidas (Opcional)</label>
        <input
          type="text"
          className="form-input"
          placeholder="Nomes ou turmas das pessoas envolvidas (se souber)..."
          value={involvedPeople}
          onChange={e => set({ involvedPeople: e.target.value })}
        />
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
        <button type="button" className="btn btn-secondary" onClick={() => setShowReportForm(false)}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-danger" style={{ padding: '10px 24px' }}>
          <Lock size={15} /> Enviar Denúncia Sigilosa
        </button>
      </div>
    </form>
  );
}
