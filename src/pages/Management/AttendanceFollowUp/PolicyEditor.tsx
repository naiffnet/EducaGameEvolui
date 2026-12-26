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
    <div className="card p-16 mb-16">
      <p className="mt-0 fs-13 text-soft">
        A cartilha não fixa números: use os da norma da sua rede de ensino. A frequência mínima legal é 75% (LDB, art. 24, VI).
      </p>
      <div className="flex gap-12 wrap items-end">
        {FIELDS.map(([key, label]) => (
          <label key={key} className="stack fs-12 gap-4">
            {label}
            <input type="number" min={1} value={draftPolicy[key]} onChange={e => setDraftPolicy({ ...draftPolicy, [key]: Number(e.target.value) })} style={{ ...inputStyle, width: 120 }} />
          </label>
        ))}
        <button type="button" className="btn btn-primary" onClick={savePolicy}>Salvar regras</button>
      </div>
    </div>
  );
}
