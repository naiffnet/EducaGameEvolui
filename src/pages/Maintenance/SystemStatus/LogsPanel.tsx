import { useSystem } from '../../../context/SystemContext';
import { Trash2, FileText } from 'lucide-react';
import { LogsTable } from './LogsTable';

export type LogFilter = 'all' | 'success' | 'warning' | 'error';

interface LogsPanelProps {
  logFilter: LogFilter;
  setLogFilter: (filter: LogFilter) => void;
}

/** Logs de auditoria, com filtro por status */
export function LogsPanel({ logFilter, setLogFilter }: LogsPanelProps) {
  const { logs, clearLogs } = useSystem();

  const filteredLogs = logs.filter(log => {
    if (logFilter === 'all') return true;
    return log.status === logFilter;
  });

  return (
    <div id="panel-logs" role="tabpanel" aria-labelledby="tab-logs">
      {/* Filter Bar */}
      <div
        style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          marginBottom: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          alignItems: 'center'
        }}
      >
        <div className="row gap-8">
          <span className="fs-lg bold">Filtrar Status:</span>
          <div className="flex gap-4">
            {(['all', 'success', 'warning', 'error'] as const).map(f => (
              <button
                key={f}
                onClick={() => setLogFilter(f)}
                className={`btn ${logFilter === f ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '4px 10px', fontSize: '0.75rem', textTransform: 'capitalize' }}
              >
                {f === 'all' ? 'Todos' : f}
              </button>
            ))}
          </div>
        </div>

        <button
          className="btn btn-danger"
          onClick={clearLogs}
          style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <Trash2 size={14} /> Limpar Auditorias
        </button>
      </div>

      {/* Logs Table */}
      {filteredLogs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
          <FileText size={32} className="text-faint mb-8" />
          <p className="m-0 text-soft">Nenhum log registrado para este filtro.</p>
        </div>
      ) : <LogsTable logs={filteredLogs} />}
    </div>
  );
}
