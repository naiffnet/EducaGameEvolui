import { useState } from 'react';
import { Award, ChevronDown, ChevronUp } from 'lucide-react';
import { formatDate } from '../../../lib/dates';
import { ProgressBar } from '../../../components/ui/ProgressBar';
import { EmptyState } from '../../../components/ui/EmptyState';
import type { AcademicRecord } from '../../../types';
import { panelStyle, panelTitle } from './styles';

const CONCEPT_COLOR: Record<string, string> = {
  'Excelente':    '#22c55e',
  'Ótimo':        '#84cc16',
  'Bom':          '#eab308',
  'Regular':      '#f97316',
  'Insuficiente': '#ef4444',
};

function GradeBar({ grade }: { grade: number }) {
  const pct = Math.round((grade / 10) * 100);
  const color = grade >= 7 ? '#22c55e' : grade >= 5 ? '#eab308' : '#ef4444';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <ProgressBar percent={pct} color={color} height={8} style={{ flex: 1 }} />
      <span style={{ minWidth: 32, textAlign: 'right', fontWeight: 700, color, fontSize: 14 }}>{grade.toFixed(1)}</span>
    </div>
  );
}

/** Boletim: cada nota abre a observação do professor */
export function GradesPanel({ grades }: { grades: AcademicRecord['grades'] }) {
  const [expandedGrade, setExpandedGrade] = useState<string | null>(null);
  return (
    <div style={{ ...panelStyle, gridColumn: '1 / -1' }}>
      <h2 style={panelTitle}>
        <Award size={18} color="#eab308" /> Boletim de Notas
      </h2>
      {grades.length === 0 ? (
        <EmptyState icon={<Award size={40} style={{ opacity: 0.3 }} />}>Nenhuma nota lançada ainda.</EmptyState>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {grades.map(g => (
            <div key={g.id}>
              <div
                onClick={() => setExpandedGrade(expandedGrade === g.id ? null : g.id)}
                className="grade-row"
                style={{
                  background: 'var(--bg-primary)', border: '1px solid var(--border)',
                  borderRadius: 12, padding: '14px 18px', cursor: 'pointer',
                  display: 'grid', gridTemplateColumns: '1fr 180px 100px 28px',
                  alignItems: 'center', gap: 16, transition: 'background 0.2s',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 15 }}>{g.courseName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {g.instructorName} • {formatDate(g.date)}
                  </div>
                </div>
                <GradeBar grade={g.grade} />
                <span style={{
                  padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700,
                  background: `${CONCEPT_COLOR[g.concept]}22`, color: CONCEPT_COLOR[g.concept],
                  textAlign: 'center',
                }}>{g.concept}</span>
                {expandedGrade === g.id ? <ChevronUp size={16} color="var(--text-tertiary)" /> : <ChevronDown size={16} color="var(--text-tertiary)" />}
              </div>
              {expandedGrade === g.id && g.observations && (
                <div style={{
                  margin: '4px 0 0', padding: '12px 18px', borderRadius: '0 0 12px 12px',
                  background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)',
                  color: 'var(--text-secondary)', fontSize: 14, fontStyle: 'italic',
                }}>
                  💬 {g.observations}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
