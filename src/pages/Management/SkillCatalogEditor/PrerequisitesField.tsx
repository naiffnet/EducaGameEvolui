import type { Draft } from './draft';
import type { SkillCatalog } from './useSkillCatalog';

interface FieldProps {
  draft: Draft;
  catalog: SkillCatalog;
}

export function PrerequisitesField({ draft, catalog: { list, setDraft } }: FieldProps) {
  return (
    <fieldset style={{ gridColumn: '1 / -1', border: '1px solid var(--border)', borderRadius: 8, padding: 10 }}>
      <legend className="fs-12 text-soft">Pré-requisitos (habilidades desta disciplina e ano)</legend>
      {list.filter(s => s.id !== draft.id).length === 0 ? <span className="fs-12 text-faint">Nenhuma outra habilidade cadastrada.</span> : (
        <div className="flex wrap gap-10">
          {list.filter(s => s.id !== draft.id).map(s => (
            <label key={s.id} className="row fs-13 gap-4 text-main">
              <input type="checkbox" checked={draft.prerequisiteIds.includes(s.id)} onChange={e => setDraft({ ...draft, prerequisiteIds: e.target.checked ? [...draft.prerequisiteIds, s.id] : draft.prerequisiteIds.filter(id => id !== s.id) })} />
              {s.title}
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}
