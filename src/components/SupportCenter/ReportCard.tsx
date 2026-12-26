import type { SchoolReport } from '../../types';

export function ReportCard({ report: rep }: { report: SchoolReport }) {
  return (
    <div className="card" style={{ padding: 20, borderLeft: `5px solid ${rep.urgency === 'URGENT' ? 'var(--danger)' : 'var(--warning)'}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
        <div className="row gap-10">
          <span className="badge badge-admin fs-11">
            {rep.protocolNumber}
          </span>
          <span className="fs-12 extrabold text-soft">
            {rep.isAnonymous ? '🔒 100% Anônimo' : `Identificado: ${rep.reporterStudentName}`}
          </span>
        </div>

        <span className={`badge ${rep.status === 'UNDER_REVIEW' ? 'badge-maintenance' : 'badge-student'}`}>
          {rep.status === 'UNDER_REVIEW' ? 'EM ANÁLISE PELA COORDENAÇÃO' : rep.status}
        </span>
      </div>

      <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 6px', color: 'var(--text-primary)' }}>
        {rep.category} · Local: {rep.location}
      </h4>
      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 12px', lineHeight: 1.5 }}>
        {rep.description}
      </p>

      {rep.resolutionNotes && (
        <div style={{ fontSize: 12, color: 'var(--success)', fontWeight: 700, background: 'var(--success-glow)', padding: 12, borderRadius: 8, border: '1px solid var(--success)' }}>
          💬 Parecer da Coordenação: {rep.resolutionNotes}
        </div>
      )}
    </div>
  );
}
