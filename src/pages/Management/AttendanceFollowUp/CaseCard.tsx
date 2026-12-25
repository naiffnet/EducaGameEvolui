import type { AttendanceCase } from '../../../types';
import {
  ACTION_LABELS, CASE_STATUS_LABELS, absencesSinceReturn, allowedActions, followUpDaysLeft,
  summarizeStudentAttendance,
} from '../../../engine/AttendanceRisk';
import { Printer, MessageSquare } from 'lucide-react';
import { formatDate } from '../../../lib/dates';
import { STATUS_COLOR } from './shared';
import type { FollowUpState } from './useFollowUp';
import { Contacts } from './Contacts';
import { ActionForm } from './ActionForm';

/** Um caso de busca ativa: situação, contatos, ações e histórico */
export function CaseCard({ attendanceCase: c, state }: { attendanceCase: AttendanceCase; state: FollowUpState }) {
  const { data, policy, actionForm, setActionForm, messageFamily, printForm } = state;
  const student = data.byId.get(c.studentId);
  const s = summarizeStudentAttendance(c.studentId, data.records, data.now, policy);
  const kinds = allowedActions(c.status);
  const formOpen = actionForm?.caseId === c.id;
  return (
    <article className="card" style={{ padding: 16, borderLeft: `4px solid ${STATUS_COLOR[c.status]}` }} aria-label={`Caso de ${c.studentName}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <strong style={{ color: 'var(--text-primary)' }}>{c.studentName}</strong>
          <span style={{ color: 'var(--text-tertiary)', fontSize: 13 }}> · {c.schoolClass ?? 'Sem turma'}</span>
          <div style={{ fontSize: 12, marginTop: 2 }}>
            <span style={{ color: STATUS_COLOR[c.status], fontWeight: 700 }}>{CASE_STATUS_LABELS[c.status]}</span>
            <span style={{ color: 'var(--text-tertiary)' }}> · aberto em {formatDate(c.openedAt)} por {c.openedByName}</span>
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Motivo: {c.reason}</div>
          <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
            Hoje: frequência {s.rate ?? '—'}% · {s.consecutiveUnjustified} falta(s) seguida(s) · última presença {formatDate(s.lastPresence)}
          </div>
          {c.status === 'FOLLOW_UP' && (
            <div style={{ fontSize: 12, color: 'var(--primary)', marginTop: 2 }}>
              Retornou em {formatDate(c.returnedAt)} · acompanhamento por mais {followUpDaysLeft(c, data.now)} dias · {absencesSinceReturn(c, data.records)} falta(s) sem justificativa desde o retorno
            </div>
          )}
          <Contacts student={student} />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          {student && c.status !== 'CLOSED' && (
            <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => messageFamily(student, c)}>
              <MessageSquare size={13} /> Mensagem à família
            </button>
          )}
          {kinds.length > 0 && (
            <button type="button" className="btn btn-primary" style={{ fontSize: 12, padding: '6px 10px' }}
              onClick={() => setActionForm(formOpen ? null : { caseId: c.id, kind: kinds[0], channel: '', description: '' })}>
              Registrar ação
            </button>
          )}
          <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => printForm(c)}>
            <Printer size={13} /> Ficha do caso
          </button>
        </div>
      </div>

      {formOpen && <ActionForm kinds={kinds} state={state} />}

      {c.actions.length > 0 && (
        <details style={{ marginTop: 10 }}>
          <summary style={{ cursor: 'pointer', fontSize: 13, color: 'var(--text-secondary)' }}>Histórico ({c.actions.length})</summary>
          <ol style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 13, color: 'var(--text-secondary)' }}>
            {c.actions.map(a => (
              <li key={a.id} style={{ marginBottom: 4 }}>
                <strong style={{ color: 'var(--text-primary)' }}>{formatDate(a.at)} · {ACTION_LABELS[a.kind]}</strong>
                {a.channel ? ` (${a.channel})` : ''} — {a.description} <span style={{ color: 'var(--text-tertiary)' }}>· {a.byName}</span>
              </li>
            ))}
          </ol>
        </details>
      )}
    </article>
  );
}
