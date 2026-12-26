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
      <div className="flex justify-between gap-12 wrap">
        <div>
          <strong className="text-main">{student?.name}</strong>
          <span className="text-faint fs-13"> · {student?.schoolClass ?? 'Sem turma'}</span>
          <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 800, color: s.risk === 'HIGH' ? 'var(--danger)' : 'var(--warning)' }}>
            {s.risk === 'HIGH' ? 'RISCO ALTO' : 'ATENÇÃO'}
          </span>
          <div className="fs-13 text-soft">{s.reasons.join(' · ')}</div>
          <div className="fs-12 text-faint">
            {s.absences} falta(s) em {s.total} dia(s) de chamada, {s.justified} justificada(s) · última presença {formatDate(s.lastPresence)}
          </div>
          <Contacts student={student} />
        </div>
        <div className="flex gap-6 items-start wrap">
          {student && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => messageFamily(student)}>
              <MessageSquare size={13} /> Mensagem à família
            </button>
          )}
          <button type="button" className="btn btn-primary btn-sm" onClick={() => openCase(s)}>
            Abrir acompanhamento
          </button>
        </div>
      </div>
    </article>
  );
}
