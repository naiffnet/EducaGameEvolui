import { useState } from 'react';
import type { AttendancePolicy } from '../../../types';
import { inputStyle } from './shared';

const FIELDS: [keyof AttendancePolicy, string][] = [
  ['consecutiveAbsences', 'Faltas seguidas'],
  ['absencesInWindow', 'Faltas na janela'],
  ['windowDays', 'Janela (dias)'],
  ['minAttendanceRate', 'Frequência mínima (%)'],
];

/** Regras que geram os alertas */
export function PolicyEditor({ policy, onSave }: { policy: AttendancePolicy; onSave: (policy: AttendancePolicy) => void }) {
  const [draftPolicy, setDraftPolicy] = useState<AttendancePolicy>(policy);

  const savePolicy = () => {
    const p = draftPolicy;
    if ([p.consecutiveAbsences, p.absencesInWindow, p.windowDays, p.minAttendanceRate].some(n => !Number.isFinite(n) || n <= 0)) return;
    onSave(p);
  };

  return (
    <div className="card" style={{ padding: 16, marginBottom: 16 }}>
      <p style={{ marginTop: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
        A cartilha não fixa números: use os da norma da sua rede de ensino. A frequência mínima legal é 75% (LDB, art. 24, VI).
      </p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        {FIELDS.map(([key, label]) => (
          <label key={key} style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {label}
            <input type="number" min={1} value={draftPolicy[key]} onChange={e => setDraftPolicy({ ...draftPolicy, [key]: Number(e.target.value) })} style={{ ...inputStyle, width: 120 }} />
          </label>
        ))}
        <button type="button" className="btn btn-primary" onClick={savePolicy}>Salvar regras</button>
      </div>
    </div>
  );
}
