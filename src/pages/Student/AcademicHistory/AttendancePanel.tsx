import { CheckCircle, XCircle, ClipboardCheck } from 'lucide-react';
import { formatDate } from '../../../lib/dates';
import type { AttendanceRecord } from '../../../types';
import { panelStyle } from './styles';

interface AttendancePanelProps {
  attendance: AttendanceRecord[];
  attendancePresentCount: number;
  attendanceRate: number;
}

export function AttendancePanel({ attendance, attendancePresentCount, attendanceRate }: AttendancePanelProps) {
  return (
    <div style={panelStyle}>
      <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <ClipboardCheck size={18} color="#22c55e" /> Frequência
      </h2>
      <div className="flex gap-24 mb-16">
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#22c55e' }}>{attendancePresentCount}</div>
          <div className="fs-12 text-soft">Presenças</div>
        </div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#ef4444' }}>{attendance.length - attendancePresentCount}</div>
          <div className="fs-12 text-soft">Faltas</div>
        </div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>{attendanceRate}%</div>
          <div className="fs-12 text-soft">Taxa de presença</div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
        {attendance.map(a => (
          <div key={a.id} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '8px 12px', borderRadius: 8, background: 'var(--bg-primary)',
            border: `1px solid ${a.present ? '#22c55e33' : '#ef444433'}`,
          }}>
            <span className="fs-13 text-soft">
              {formatDate(a.date)} · {a.schoolClass}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, color: a.present ? '#22c55e' : '#ef4444' }}>
              {a.present ? <CheckCircle size={14} /> : <XCircle size={14} />}
              {a.present ? 'Presente' : 'Falta'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
