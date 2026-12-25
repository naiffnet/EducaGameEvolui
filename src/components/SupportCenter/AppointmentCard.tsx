import type { StudentAppointment } from '../../types';
import { Clock, Video, MapPin } from 'lucide-react';

export function AppointmentCard({ appointment: app }: { appointment: StudentAppointment }) {
  return (
    <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span className={`badge ${app.status === 'CONFIRMED' ? 'badge-student' : 'badge-maintenance'}`}>
            {app.status === 'CONFIRMED' ? 'CONFIRMADO' : app.status === 'PENDING' ? 'AGUARDANDO CONFIRMAÇÃO' : app.status}
          </span>
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 4 }}>
            {app.mode === 'VIRTUAL' ? <Video size={14} style={{ color: 'var(--primary)' }} /> : <MapPin size={14} style={{ color: 'var(--accent)' }} />}
            {app.mode === 'VIRTUAL' ? 'Virtual' : 'Presencial'}
          </span>
        </div>

        <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 6px', color: 'var(--text-primary)' }}>
          {app.subject}
        </h4>

        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>
          Atendimento com: <strong style={{ color: 'var(--primary)' }}>{app.targetStaffName}</strong>
        </div>

        <div style={{ fontSize: 12, color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Clock size={14} /> Data: {app.date} às {app.timeSlot}h
        </div>

        {app.notes && (
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 8, fontStyle: 'italic', background: 'var(--bg-tertiary)', padding: 10, borderRadius: 8 }}>
            "{app.notes}"
          </p>
        )}
      </div>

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
