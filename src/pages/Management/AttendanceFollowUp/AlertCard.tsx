import type { StudentAttendanceSummary } from '../../../engine/AttendanceRisk';
import { MessageSquare } from 'lucide-react';
import { formatDate } from '../../../lib/dates';
import type { FollowUpState } from './useFollowUp';
import { Contacts } from './Contacts';

/** Aluno em risco que ainda não tem caso aberto */
export function AlertCard({ summary: s, state }: { summary: StudentAttendanceSummary; state: FollowUpState }) {
  const { data, messageFamily, openCase } = state;
  const student = data.byId.get(s.studentId);
  return (
    <article className="card" style={{ padding: 14, borderLeft: `4px solid ${s.risk === 'HIGH' ? 'var(--danger)' : 'var(--warning)'}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <strong style={{ color: 'var(--text-primary)' }}>{student?.name}</strong>
          <span style={{ color: 'var(--text-tertiary)', fontSize: 13 }}> · {student?.schoolClass ?? 'Sem turma'}</span>
          <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 800, color: s.risk === 'HIGH' ? 'var(--danger)' : 'var(--warning)' }}>
            {s.risk === 'HIGH' ? 'RISCO ALTO' : 'ATENÇÃO'}
          </span>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.reasons.join(' · ')}</div>
          <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
            {s.absences} falta(s) em {s.total} dia(s) de chamada, {s.justified} justificada(s) · última presença {formatDate(s.lastPresence)}
          </div>
          <Contacts student={student} />
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          {student && (
            <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => messageFamily(student)}>
              <MessageSquare size={13} /> Mensagem à família
            </button>
          )}
          <button type="button" className="btn btn-primary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => openCase(s)}>
            Abrir acompanhamento
          </button>
        </div>
      </div>
    </article>
  );
}
