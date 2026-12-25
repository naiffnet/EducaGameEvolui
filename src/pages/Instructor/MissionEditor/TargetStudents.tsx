import type { User } from '../../../types';
import { labelStyle } from './styles';

interface TargetStudentsProps {
  students: User[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}

/** Alunos escolhidos para uma missão sob encomenda */
export function TargetStudents({ students, selectedIds, onChange }: TargetStudentsProps) {
  return (
    <div style={{ marginBottom: 16, background: 'var(--bg-tertiary)', padding: 14, borderRadius: 8, border: '1px solid var(--border)' }}>
      <label style={labelStyle}>Selecione os Alunos Alvo:</label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {students.length === 0 && <span style={{ color: 'var(--text-tertiary)', fontSize: 13 }}>Nenhum estudante matriculado neste curso.</span>}
        {students.map(s => {
          const checked = selectedIds.includes(s.id);
          return (
            <label key={s.id} style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 'var(--radius-full)',
              border: `1px solid ${checked ? 'var(--primary)' : 'var(--border)'}`,
              background: checked ? 'var(--primary-glow)' : 'var(--bg-secondary)', fontSize: 13, color: 'var(--text-primary)', cursor: 'pointer',
            }}>
              <input
                type="checkbox" checked={checked}
                onChange={() => onChange(checked ? selectedIds.filter(id => id !== s.id) : [...selectedIds, s.id])}
              />
              {s.name}
            </label>
          );
        })}
      </div>
    </div>
  );
}
