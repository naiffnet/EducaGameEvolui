import { Send, UserCheck } from 'lucide-react';
import type { AppointmentsState } from './useAppointments';

export function AppointmentForm({ staffList, draft, set, setShowApptForm, handleCreateAppointment }: AppointmentsState) {
  const { targetStaffId, mode, category, date, timeSlot, subject, notes } = draft;
  return (
    <form onSubmit={handleCreateAppointment} className="card" style={{ padding: 28, marginBottom: 28, background: 'var(--bg-secondary)', border: '1px solid var(--primary)', boxShadow: 'var(--shadow-glow)' }}>
      <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 20px', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
        <UserCheck size={20} /> Formulário de Agendamento de Atendimento
      </h4>

      {/* Row 1: 2 Equal Columns (Profissional & Motivo) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 18, marginBottom: 18 }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Profissional Responsável</label>
          <select className="form-select" value={targetStaffId} onChange={e => set({ targetStaffId: e.target.value })}>
            {staffList.map(s => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.role === 'INSTRUCTOR' ? 'Professor' : 'Coordenação'})
              </option>
            ))}
          </select>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Motivo do Atendimento</label>
          <select className="form-select" value={category} onChange={e => set({ category: e.target.value as typeof category })}>
            <option value="ACADEMIC_DOUBT">📚 Dúvida Acadêmica</option>
            <option value="PEDAGOGICAL_SUPPORT">🎯 Suporte Pedagógico</option>
            <option value="EMOTIONAL_SUPPORT">💙 Apoio Emocional</option>
            <option value="COMPLAINT_SUGGESTION">💬 Reclamação / Sugestão</option>
          </select>
        </div>
      </div>

      {/* Row 2: 3 Equal Columns (Modalidade, Data & Horário) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: 18, marginBottom: 18 }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Modalidade de Atendimento</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className={`btn ${mode === 'PRESENTIAL' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ flex: 1, padding: '8px 10px', fontSize: 12 }}
              onClick={() => set({ mode: 'PRESENTIAL' })}
            >
              📍 Presencial
            </button>
            <button
              type="button"
              className={`btn ${mode === 'VIRTUAL' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ flex: 1, padding: '8px 10px', fontSize: 12 }}
              onClick={() => set({ mode: 'VIRTUAL' })}
            >
              💻 Virtual
            </button>
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Data Pretendida</label>
          <input type="date" className="form-input" value={date} onChange={e => set({ date: e.target.value })} />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Horário Pretendido</label>
          <select className="form-select" value={timeSlot} onChange={e => set({ timeSlot: e.target.value })}>
            <option value="08:30">08:30h</option>
            <option value="10:00">10:00h</option>
            <option value="11:30">11:30h</option>
            <option value="14:00">14:00h</option>
            <option value="15:30">15:30h</option>
            <option value="16:40">16:40h</option>
          </select>
        </div>
      </div>

      {/* Row 3: Full Width Assunto Principal */}
      <div className="form-group">
        <label className="form-label">Assunto Principal</label>
        <input
          type="text"
          className="form-input"
          placeholder="Ex: Dúvida sobre o trabalho de algoritmos ou dificuldades em exatas"
          value={subject}
          onChange={e => set({ subject: e.target.value })}
        />
      </div>

      {/* Row 4: Full Width Observações */}
      <div className="form-group">
        <label className="form-label">Observações Adicionais (Opcional)</label>
        <textarea
          className="form-textarea"
          rows={3}
          placeholder="Detalhes que ajudem o profissional a se preparar para o atendimento..."
          value={notes}
          onChange={e => set({ notes: e.target.value })}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
        <button type="button" className="btn btn-secondary" onClick={() => setShowApptForm(false)}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" style={{ padding: '10px 24px' }}>
          <Send size={15} /> Confirmar Solicitação
        </button>
      </div>
    </form>
  );
}
