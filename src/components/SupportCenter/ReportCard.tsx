import { useState } from 'react';
import type { SchoolReport } from '../../types';
import { formatDate } from '../../lib/dates';

const STATUS: Record<SchoolReport['status'], string> = { PENDING: 'Recebido', UNDER_REVIEW: 'Em análise', ACTION_TAKEN: 'Providência tomada', ARCHIVED: 'Arquivado' };
const CATEGORY: Record<SchoolReport['category'], string> = {
  BULLYING: 'Bullying', CYBERBULLYING: 'Cyberbullying', AGGRESSION: 'Agressão', DISCRIMINATION: 'Discriminação', VANDALISM: 'Vandalismo', OTHER: 'Outro assunto',
};

interface ReportCardProps {
  report: SchoolReport;
  /** Só a gestão responde */
  onAnswer?: (report: SchoolReport, status: SchoolReport['status'], notes: string) => void;
}

export function ReportCard({ report: rep, onAnswer }: ReportCardProps) {
  const [status, setStatus] = useState(rep.status);
  const [notes, setNotes] = useState(rep.resolutionNotes ?? '');
  return (
    <div className="card p-20" style={{ borderLeft: `5px solid ${rep.urgency === 'URGENT' ? 'var(--danger)' : 'var(--warning)'}` }}>
      <div className="row justify-between wrap gap-8 mb-10">
        <div className="row gap-10 wrap">
          <span className="badge badge-admin fs-11">{rep.protocolNumber}</span>
          <span className="fs-12 extrabold text-soft">{rep.isAnonymous ? 'Anônimo' : `Identificado: ${rep.reporterStudentName}`}</span>
          {rep.urgency === 'URGENT' && <span className="badge badge-danger fs-11">Urgente</span>}
        </div>
        <span className={`badge ${rep.status === 'UNDER_REVIEW' ? 'badge-maintenance' : 'badge-student'}`}>{STATUS[rep.status]}</span>
      </div>

      <h4 className="mt-0 mb-6 text-main extrabold">{CATEGORY[rep.category]} · {rep.location} · {formatDate(rep.incidentDate)}</h4>
      <p className="mt-0 mb-12 text-soft leading-snug" style={{ whiteSpace: 'pre-line' }}>{rep.description}</p>
      {rep.involvedPeople && <p className="mt-0 mb-12 fs-13 text-soft">Pessoas envolvidas: {rep.involvedPeople}</p>}

      {onAnswer ? (
        <form onSubmit={e => { e.preventDefault(); onAnswer(rep, status, notes); }}>
          <div className="mg-form">
            <label>Situação
              <select className="form-select" value={status} onChange={e => setStatus(e.target.value as SchoolReport['status'])}>
                {Object.entries(STATUS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
            <label>Providência ou resposta<textarea className="form-input" rows={2} maxLength={2000} value={notes} onChange={e => setNotes(e.target.value)} /></label>
          </div>
          <button type="submit" className="btn btn-primary btn-sm" disabled={status === rep.status && notes === (rep.resolutionNotes ?? '')}>Salvar resposta</button>
        </form>
      ) : rep.resolutionNotes && (
        <p className="m-0 p-12 fs-13 bg-soft" style={{ borderRadius: 8 }}><strong>Resposta da escola:</strong> {rep.resolutionNotes}</p>
      )}
    </div>
  );
}
