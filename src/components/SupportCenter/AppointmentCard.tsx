import type { StudentAppointment } from '../../types';
import { formatDate } from '../../lib/dates';
import { Clock, Video, MapPin } from 'lucide-react';

type Status = StudentAppointment['status'];
const LABEL: Record<Status, string> = { PENDING: 'Aguardando confirmação', CONFIRMED: 'Confirmado', COMPLETED: 'Realizado', CANCELLED: 'Cancelado' };

interface AppointmentCardProps { appointment: StudentAppointment; isStaff: boolean; onStatus: (status: Status) => void }

export function AppointmentCard({ appointment: app, isStaff, onStatus }: AppointmentCardProps) {
  const open = app.status === 'PENDING' || app.status === 'CONFIRMED';
  return (
    <div className="card stack p-20 justify-between gap-14">
      <div>
        <div className="row justify-between mb-8">
          <span className={`badge ${app.status === 'CONFIRMED' ? 'badge-student' : 'badge-maintenance'}`}>
            {LABEL[app.status]}
          </span>
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 4 }}>
            {app.mode === 'VIRTUAL' ? <Video size={14} className="text-brand" /> : <MapPin size={14} className="text-accent" />}
            {app.mode === 'VIRTUAL' ? 'Virtual' : 'Presencial'}
          </span>
        </div>

        <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 6px', color: 'var(--text-primary)' }}>
          {app.subject}
        </h4>

        <div className="fs-12 text-soft mb-8">
          {isStaff && <>Aluno: <strong className="text-main">{app.studentName}</strong> · </>}Atendimento com: <strong className="text-brand">{app.targetStaffName}</strong>
        </div>

        <div className="row fs-12 text-faint gap-6">
          <Clock size={14} /> {formatDate(app.date)}, às {app.timeSlot}
        </div>

        {app.notes && (
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 8, fontStyle: 'italic', background: 'var(--bg-tertiary)', padding: 10, borderRadius: 8 }}>
            "{app.notes}"
          </p>
        )}
      </div>

      {open && (
        <div className="row gap-8 wrap">
          {isStaff && app.status === 'PENDING' && <button type="button" className="btn btn-primary btn-sm" onClick={() => onStatus('CONFIRMED')}>Confirmar</button>}
          {isStaff && app.status === 'CONFIRMED' && <button type="button" className="btn btn-primary btn-sm" onClick={() => onStatus('COMPLETED')}>Marcar como realizado</button>}
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onStatus('CANCELLED')}>Cancelar</button>
        </div>
      )}

      {app.meetingLink && app.mode === 'VIRTUAL' && (
        <a
          href={app.meetingLink}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary"
          style={{ padding: '8px 14px', fontSize: 12, textDecoration: 'none', textAlign: 'center' }}
        >
          <Video size={14} /> Entrar na Sala Virtual
        </a>
      )}
    </div>
  );
}
