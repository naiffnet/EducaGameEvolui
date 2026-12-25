import type { Mission, MissionSubmission } from '../../../types';
import { Zap, CheckCircle2, XCircle, Coins } from 'lucide-react';
import { inputStyle, labelStyle } from './styles';
import type { MissionData } from './useMissionData';
import type { MissionReviewState } from './useMissionReview';

interface ReviewCardProps {
  submission: MissionSubmission;
  mission: Mission;
  studentName: string;
  skillLabel: MissionData['skillLabel'];
  review: MissionReviewState;
}

/** Uma entrega esperando avaliação */
export function ReviewCard({ submission, mission, studentName, skillLabel, review }: ReviewCardProps) {
  const { reviewNotes, setReviewNotes, reviewScores, setReviewScores, handleReview } = review;
  return (
    <div className="card" style={{ padding: 20, borderLeft: '4px solid var(--warning)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {studentName}
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 700, marginTop: 2 }}>
            Entregou a Missão: "{mission.title}"
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 2 }}>
            Enviado em: {new Date(submission.submittedAt).toLocaleString('pt-BR')}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '0.9rem', background: 'var(--primary-glow)', padding: '4px 10px', borderRadius: 'var(--radius-full)' }}>
            <Zap size={14} style={{ verticalAlign: 'middle' }} /> +{mission.xpReward} XP
          </span>
          {mission.coinsReward && (
            <span style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '0.9rem', background: 'var(--accent-glow)', padding: '4px 10px', borderRadius: 'var(--radius-full)' }}>
              <Coins size={14} style={{ verticalAlign: 'middle' }} /> +{mission.coinsReward} Moedas
            </span>
          )}
        </div>
      </div>

      {/* Student Submission Evidence */}
      {submission.evidenceText && (
        <div style={{ background: 'var(--bg-tertiary)', padding: 12, borderRadius: 8, border: '1px solid var(--border)', marginBottom: 12 }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-tertiary)', textTransform: 'uppercase', display: 'block', marginBottom: 4 }}>
            Evidência / Resposta do Aluno:
          </span>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
            {submission.evidenceText}
          </p>
        </div>
      )}

      {mission.skillId && (
        <div style={{ marginBottom: 14, padding: 12, borderRadius: 8, border: '1px solid var(--success)', background: 'var(--bg-tertiary)' }}>
          <label htmlFor={`score-${submission.id}`} style={labelStyle}>
            Nota da habilidade {skillLabel(mission.skillId)} (0–10, obrigatória para aprovar)
          </label>
          <input
            id={`score-${submission.id}`}
            type="number" min={0} max={10} step={0.5}
            value={reviewScores[submission.id] ?? ''}
            onChange={e => setReviewScores(prev => ({ ...prev, [submission.id]: e.target.value }))}
            style={{ ...inputStyle, maxWidth: 140 }}
          />
        </div>
      )}

      {/* Teacher Feedback Note Input */}
      <div style={{ marginBottom: 14 }}>
        <label style={labelStyle}>Parecer Pedagógico de Avaliação (opcional):</label>
        <input
          placeholder="Escreva um comentário ou feedback para o estudante..."
          value={reviewNotes[submission.id] || ''}
          onChange={e => setReviewNotes(prev => ({ ...prev, [submission.id]: e.target.value }))}
          style={{ ...inputStyle, fontSize: 13 }}
        />
      </div>

      {/* Approval / Rejection Action Buttons */}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
        <button
          onClick={() => handleReview(submission.id, 'REJECTED')}
          className="btn btn-secondary"
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', fontSize: 13 }}
        >
          <XCircle size={15} style={{ color: 'var(--danger)' }} /> Recusar Entrega
        </button>

        <button
          onClick={() => handleReview(submission.id, 'APPROVED')}
          className="btn btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 20px', fontSize: 13, fontWeight: 800 }}
        >
          <CheckCircle2 size={15} /> Aprovar & Creditar Recompensas
        </button>
      </div>
    </div>
  );
}
