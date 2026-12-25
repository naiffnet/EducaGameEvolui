import type { AttendanceRecord } from '../../../types';
import { Calendar, CheckCircle2, XCircle } from 'lucide-react';
import { formatDate } from '../../../lib/dates';
import { sectionTitle } from './shared';

/** Presença nas aulas */
export function AttendanceTab({ attendance, firstName }: { attendance: AttendanceRecord[]; firstName: string }) {
  return (
    <div className="card">
      <h3 style={sectionTitle}><Calendar size={18} style={{ color: 'var(--primary)' }} /> Presença nas aulas</h3>
      {attendance.length === 0 ? (
        <p style={{ color: 'var(--text-tertiary)', fontSize: 13 }}>Nenhuma chamada registrada para {firstName} ainda.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border)' }}>
                <th scope="col" style={{ padding: '12px 14px', textAlign: 'left', fontSize: 12 }}>Data</th>
                <th scope="col" style={{ padding: '12px 14px', textAlign: 'left', fontSize: 12 }}>Turma</th>
                <th scope="col" style={{ padding: '12px 14px', textAlign: 'center', fontSize: 12 }}>Situação</th>
              </tr>
            </thead>
            <tbody>
              {attendance.slice().reverse().map(att => (
                <tr key={att.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 600 }}>
                    {formatDate(att.date)}
                  </td>
                  <td style={{ padding: '12px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{att.schoolClass}</td>
                  <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                    {att.present ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--success)', fontWeight: 700, fontSize: 13 }}>
                        <CheckCircle2 size={16} /> Presente
                      </span>
                    ) : (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--danger)', fontWeight: 700, fontSize: 13 }}>
                        <XCircle size={16} /> Falta
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
