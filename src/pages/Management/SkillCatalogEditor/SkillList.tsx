import { SUBJECTS, getSchoolYearInfo } from '../../../engine/SkillMasteryEngine';
import { Trash2 } from 'lucide-react';
import type { SkillCatalog } from './useSkillCatalog';

export function SkillList({ list, skills, subject, year, setDraft, setError, remove }: SkillCatalog) {
  return (
    <div className="card p-0">
      {list.length === 0 ? (
        <p className="p-16 m-0 text-faint">Nenhuma habilidade de {SUBJECTS[subject].label} no {getSchoolYearInfo(year).label}.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {list.map((s, i) => (
            <li key={s.id} style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div className="min-w-0 flex-1">
                <strong className="text-main">{i + 1}. {s.title}</strong>
                <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 700, color: s.bnccCode ? 'var(--success)' : 'var(--warning)' }}>{s.bnccCode ?? 'sem código BNCC'}</span>
                <div className="fs-13 text-soft">{s.description}</div>
                <div className="fs-12 text-faint mt-2">
                  Domínio com {s.masteryThreshold} · +{s.xpReward} XP
                  {s.prerequisiteIds.length > 0 && <> · depois de: {s.prerequisiteIds.map(id => skills.find(x => x.id === id)?.title ?? id).join(', ')}</>}
                  {s.competencies?.length ? <> · competências {s.competencies.join(', ')}{s.competenciesSuggested && <em className="text-warning"> (sugeridas, a conferir)</em>}</> : null}
                </div>
              </div>
              <div className="flex gap-6 items-start">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setDraft({ ...s, bnccCode: s.bnccCode ?? '', competencies: s.competencies ?? [] }); setError(null); }}>Editar</button>
                <button type="button" className="btn btn-secondary btn-sm" aria-label={`Excluir ${s.title}`} onClick={() => remove(s)}><Trash2 size={13} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
