import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { PedagogicalData } from './usePedagogicalData';

/** Alunos em risco de abandono */
export function RiskRadar({ studentsAtRisk }: { studentsAtRisk: PedagogicalData['studentsAtRisk'] }) {
  return (
    <div className="card p-24">
      <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
        <AlertTriangle size={18} className="text-danger" /> Radar de Apoio Pedagógico Preventivo
      </h3>

      {studentsAtRisk.length === 0 ? (
        <div className="p-24 text-center text-success bold">
          <CheckCircle2 size={32} className="mb-8" />
          <div>Nenhum estudante em situação de risco de frequência!</div>
        </div>
      ) : (
        <div className="stack gap-12">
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
                <div className="extrabold text-main fs-xl">
                  {item.student.name}
                </div>
                <div className="fs-12 text-soft">
                  Turma: <strong>{item.student.schoolClass || 'Sem Turma'}</strong> · Responsável: {item.student.guardianName || 'Não Informado'}
                </div>
                <div className="fs-12 text-danger">{item.summary.reasons.join(' · ')}</div>
              </div>

              <div className="text-right">
                <span className="badge badge-admin fs-11">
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
