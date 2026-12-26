import { BNCC_GENERAL_COMPETENCIES } from '../../../engine/Bncc';
import { suggestCompetencies } from '../../../engine/BnccLibrary';
import type { Draft } from './draft';
import type { SkillCatalog } from './useSkillCatalog';

interface FieldProps {
  draft: Draft;
  catalog: SkillCatalog;
}

export function CompetenciesField({ draft, catalog: { officialText, setDraft } }: FieldProps) {
  return (
    <fieldset style={{ gridColumn: '1 / -1', border: '1px solid var(--border)', borderRadius: 8, padding: 10 }}>
      <legend style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Competências gerais da BNCC</legend>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8, fontSize: 12, color: 'var(--text-tertiary)' }}>
        {draft.competenciesSuggested && <span style={{ color: 'var(--warning)' }}>Sugeridas automaticamente: confira e salve.</span>}
        {(draft.bnccCode || draft.description) && (
          <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: '4px 8px' }}
            onClick={() => setDraft({ ...draft, competencies: suggestCompetencies(draft.bnccCode?.trim().toUpperCase() ?? '', officialText ?? draft.description) })}>
            Sugerir pelo texto da habilidade
          </button>
        )}
        <span>A BNCC não liga cada habilidade a competências gerais; a sugestão usa o componente e as palavras do texto.</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(230px, 100%), 1fr))', gap: 6 }}>
        {BNCC_GENERAL_COMPETENCIES.map(c => (
          <label key={c.id} title={c.summary} style={{ fontSize: 13, display: 'flex', gap: 6, alignItems: 'center', color: 'var(--text-primary)' }}>
            <input type="checkbox" checked={draft.competencies?.includes(c.id) ?? false} onChange={e => setDraft({ ...draft, competencies: e.target.checked ? [...(draft.competencies ?? []), c.id] : (draft.competencies ?? []).filter(x => x !== c.id) })} />
            {c.id}. {c.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
