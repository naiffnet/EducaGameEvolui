import { ShieldAlert, Lock } from 'lucide-react';
import { EmptyState } from '../ui/EmptyState';
import type { ReportsState } from './useReports';
import { ReportForm } from './ReportForm';
import { ReportCard } from './ReportCard';

/** Canal de proteção e denúncias */
export function Reports({ state }: { state: ReportsState }) {
  const { myReports, showReportForm, setShowReportForm } = state;
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldAlert size={22} style={{ color: 'var(--danger)' }} /> Canal de Proteção Escolar & Denúncias
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
            Espaço seguro e sigiloso para relatar episódios de bullying, intimidação, discriminação ou intercorrências.
          </p>
        </div>

        <button
          className="btn btn-danger"
          style={{ padding: '8px 16px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}
          onClick={() => setShowReportForm(!showReportForm)}
        >
          <Lock size={15} /> Fazer Relato / Denúncia Sigilosa
        </button>
      </div>

      {showReportForm && <ReportForm {...state} />}

      {myReports.length === 0 ? (
        <EmptyState className="card">
          Nenhuma denúncia ou protocolo registrado.
        </EmptyState>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {myReports.map(rep => <ReportCard key={rep.id} report={rep} />)}
        </div>
      )}
    </div>
  );
}
