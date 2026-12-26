import { SUBJECTS, getSchoolYearInfo } from '../../../engine/SkillMasteryEngine';
import { Trash2 } from 'lucide-react';
import type { SkillCatalog } from './useSkillCatalog';

export function SkillList({ list, skills, subject, year, setDraft, setError, remove }: SkillCatalog) {
  return (
    <div className="card" style={{ padding: 0 }}>
      {list.length === 0 ? (
        <p style={{ padding: 16, margin: 0, color: 'var(--text-tertiary)' }}>Nenhuma habilidade de {SUBJECTS[subject].label} no {getSchoolYearInfo(year).label}.</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {list.map((s, i) => (
            <li key={s.id} style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <strong style={{ color: 'var(--text-primary)' }}>{i + 1}. {s.title}</strong>
                <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 700, color: s.bnccCode ? 'var(--success)' : 'var(--warning)' }}>{s.bnccCode ?? 'sem código BNCC'}</span>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.description}</div>
                <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>
                  Domínio com {s.masteryThreshold} · +{s.xpReward} XP
                  {s.prerequisiteIds.length > 0 && <> · depois de: {s.prerequisiteIds.map(id => skills.find(x => x.id === id)?.title ?? id).join(', ')}</>}
                  {s.competencies?.length ? <> · competências {s.competencies.join(', ')}{s.competenciesSuggested && <em style={{ color: 'var(--warning)' }}> (sugeridas, a conferir)</em>}</> : null}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => { setDraft({ ...s, bnccCode: s.bnccCode ?? '', competencies: s.competencies ?? [] }); setError(null); }}>Editar</button>
                <button type="button" className="btn btn-secondary" aria-label={`Excluir ${s.title}`} style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => remove(s)}><Trash2 size={13} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
