import type { SchoolTerm } from '../../../types';
import { termLabel, type TermView } from './grades';
import type { GradeBookState } from './useGradeBook';

export function TermTabs({ policy, term, setTerm, setEditing }: GradeBookState) {
  return (
    <div role="tablist" aria-label="Bimestre" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
      {([...Array.from({ length: policy.termsPerYear }, (_, i) => (i + 1) as SchoolTerm), 'REC'] as TermView[]).map(t => (
        <button
          key={t}
          type="button"
          role="tab"
          aria-selected={term === t}
          onClick={() => { setTerm(t); setEditing(null); }}
          className={term === t ? 'btn btn-primary' : 'btn btn-secondary'}
          style={{ padding: '8px 14px', fontSize: 13 }}
        >
          {termLabel(t)}
        </button>
      ))}
    </div>
  );
}
