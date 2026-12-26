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
      <div className="flex justify-between gap-12 wrap">
        <div>
          <strong className="text-main">{c.studentName}</strong>
          <span className="text-faint fs-13"> · {c.schoolClass ?? 'Sem turma'}</span>
          <div className="fs-12 mt-2">
            <span style={{ color: STATUS_COLOR[c.status], fontWeight: 700 }}>{CASE_STATUS_LABELS[c.status]}</span>
            <span className="text-faint"> · aberto em {formatDate(c.openedAt)} por {c.openedByName}</span>
          </div>
          <div className="fs-13 text-soft mt-4">Motivo: {c.reason}</div>
          <div className="fs-12 text-faint">
            Hoje: frequência {s.rate ?? '—'}% · {s.consecutiveUnjustified} falta(s) seguida(s) · última presença {formatDate(s.lastPresence)}
          </div>
          {c.status === 'FOLLOW_UP' && (
            <div className="fs-12 text-brand mt-2">
              Retornou em {formatDate(c.returnedAt)} · acompanhamento por mais {followUpDaysLeft(c, data.now)} dias · {absencesSinceReturn(c, data.records)} falta(s) sem justificativa desde o retorno
            </div>
          )}
          <Contacts student={student} />
        </div>
        <div className="flex gap-6 wrap items-start">
          {student && c.status !== 'CLOSED' && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => messageFamily(student, c)}>
              <MessageSquare size={13} /> Mensagem à família
            </button>
          )}
          {kinds.length > 0 && (
            <button type="button" className="btn btn-primary btn-sm"
              onClick={() => setActionForm(formOpen ? null : { caseId: c.id, kind: kinds[0], channel: '', description: '' })}>
              Registrar ação
            </button>
          )}
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => printForm(c)}>
            <Printer size={13} /> Ficha do caso
          </button>
        </div>
      </div>

      {formOpen && <ActionForm kinds={kinds} state={state} />}

      {c.actions.length > 0 && (
        <details className="mt-10">
          <summary style={{ cursor: 'pointer', fontSize: 13, color: 'var(--text-secondary)' }}>Histórico ({c.actions.length})</summary>
          <ol style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 13, color: 'var(--text-secondary)' }}>
            {c.actions.map(a => (
              <li key={a.id} className="mb-4">
                <strong className="text-main">{formatDate(a.at)} · {ACTION_LABELS[a.kind]}</strong>
                {a.channel ? ` (${a.channel})` : ''} — {a.description} <span className="text-faint">· {a.byName}</span>
              </li>
            ))}
          </ol>
        </details>
      )}
    </article>
  );
}
