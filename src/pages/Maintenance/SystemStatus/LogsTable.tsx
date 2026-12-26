import { ShieldAlert, CheckCircle, AlertOctagon } from 'lucide-react';
import type { AuditLog } from '../../../types';

export function LogsTable({ logs: filteredLogs }: { logs: AuditLog[] }) {
  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
        <table>
          <thead>
            <tr>
              <th>Horário</th>
              <th>Status</th>
              <th>Ação Realizada</th>
              <th>Detalhes do Evento</th>
              <th>Operador</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.map(log => (
              <tr key={log.id}>
                <td style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', whiteSpace: 'nowrap' }}>
                  {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString()}
                </td>
                <td>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      color: log.status === 'success' ? 'var(--success)' : log.status === 'error' ? 'var(--danger)' : 'var(--warning)'
                    }}
                  >
                    {log.status === 'success' && <CheckCircle size={12} />}
                    {log.status === 'error' && <AlertOctagon size={12} />}
                    {log.status === 'warning' && <ShieldAlert size={12} />}
                    {log.status.toUpperCase()}
                  </span>
                </td>
                <td style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{log.action}</td>
                <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{log.details}</td>
                <td>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '0.8rem' }}>{log.userName}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>{log.userRole}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
