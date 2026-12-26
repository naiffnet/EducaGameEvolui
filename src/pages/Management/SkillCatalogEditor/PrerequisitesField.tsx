import type { Draft } from './draft';
import type { SkillCatalog } from './useSkillCatalog';

interface FieldProps {
  draft: Draft;
  catalog: SkillCatalog;
}

export function PrerequisitesField({ draft, catalog: { list, setDraft } }: FieldProps) {
  return (
    <fieldset style={{ gridColumn: '1 / -1', border: '1px solid var(--border)', borderRadius: 8, padding: 10 }}>
      <legend style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Pré-requisitos (habilidades desta disciplina e ano)</legend>
      {list.filter(s => s.id !== draft.id).length === 0 ? <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>Nenhuma outra habilidade cadastrada.</span> : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {list.filter(s => s.id !== draft.id).map(s => (
            <label key={s.id} style={{ fontSize: 13, display: 'flex', gap: 4, alignItems: 'center', color: 'var(--text-primary)' }}>
              <input type="checkbox" checked={draft.prerequisiteIds.includes(s.id)} onChange={e => setDraft({ ...draft, prerequisiteIds: e.target.checked ? [...draft.prerequisiteIds, s.id] : draft.prerequisiteIds.filter(id => id !== s.id) })} />
              {s.title}
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}
