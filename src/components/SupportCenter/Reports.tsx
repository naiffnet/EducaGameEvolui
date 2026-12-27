import { ShieldAlert, Lock } from 'lucide-react';
import { EmptyState } from '../ui/EmptyState';
import type { ReportsState } from './useReports';
import { ReportForm } from './ReportForm';
import { ReportCard } from './ReportCard';

/** Canal de proteção e denúncias */
export function Reports({ state }: { state: ReportsState }) {
  const { canAnswer, answer, sentProtocols, myReports, showReportForm, setShowReportForm } = state;
  return (
    <div>
      <div className="row justify-between mb-20">
        <div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldAlert size={22} className="text-danger" /> Canal de Proteção Escolar & Denúncias
          </h3>
          <p className="fs-md text-soft m-0">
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

      {sentProtocols.length > 0 && (
        <p className="card p-16 fs-13 mb-16">
          Relatos anônimos enviados deste aparelho: <strong>{sentProtocols.join(', ')}</strong>. Para manter o sigilo, a resposta não aparece aqui. Se quiser um retorno, leve o protocolo à direção.
        </p>
      )}

      {myReports.length === 0 ? (
        <EmptyState className="card">
          Nenhuma denúncia ou protocolo registrado.
        </EmptyState>
      ) : (
        <div className="stack gap-14">
          {myReports.map(rep => <ReportCard key={rep.id} report={rep} onAnswer={canAnswer ? answer : undefined} />)}
        </div>
      )}
    </div>
  );
}
