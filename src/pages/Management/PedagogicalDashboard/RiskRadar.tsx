import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { PedagogicalData } from './usePedagogicalData';

/** Alunos em risco de abandono */
export function RiskRadar({ studentsAtRisk }: { studentsAtRisk: PedagogicalData['studentsAtRisk'] }) {
  return (
    <div className="card" style={{ padding: 24 }}>
      <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
        <AlertTriangle size={18} style={{ color: 'var(--danger)' }} /> Radar de Apoio Pedagógico Preventivo
      </h3>

      {studentsAtRisk.length === 0 ? (
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--success)', fontWeight: 700 }}>
          <CheckCircle2 size={32} style={{ marginBottom: 8 }} />
          <div>Nenhum estudante em situação de risco de frequência!</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {studentsAtRisk.map(item => (
            <div
              key={item.student.id}
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--danger-glow)',
                border: '1px solid var(--danger)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                  {item.student.name}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Turma: <strong>{item.student.schoolClass || 'Sem Turma'}</strong> · Responsável: {item.student.guardianName || 'Não Informado'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--danger)' }}>{item.summary.reasons.join(' · ')}</div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span className="badge badge-admin" style={{ fontSize: 11 }}>
                  {item.absences} faltas sem justificativa
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
