import { Save, X } from 'lucide-react';
import type { Draft } from './draft';
import { inputStyle, labelStyle } from './styles';
import type { SkillCatalog } from './useSkillCatalog';
import { PrerequisitesField } from './PrerequisitesField';
import { CompetenciesField } from './CompetenciesField';

/** Criar ou editar uma habilidade */
export function SkillForm({ draft, catalog }: { draft: Draft; catalog: SkillCatalog }) {
  const { setDraft, codeHint, unknownCode, officialText, error, setError, save } = catalog;
  return (
    <form onSubmit={save} className="card" style={{ padding: 16, marginBottom: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 12 }} aria-label={draft.id ? 'Editar habilidade' : 'Nova habilidade'}>
      <label style={{ ...labelStyle, gridColumn: '1 / -1' }}>
        Título
        <input required value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} style={inputStyle} placeholder="Ex: Frações unitárias na reta numérica" />
      </label>
      <label style={{ ...labelStyle, gridColumn: '1 / -1' }}>
        Descrição (o que o aluno precisa mostrar)
        <textarea rows={2} value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} style={{ ...inputStyle, resize: 'vertical' }} />
      </label>
      <label style={labelStyle}>
        Código BNCC
        <input value={draft.bnccCode ?? ''} onChange={e => setDraft({ ...draft, bnccCode: e.target.value.toUpperCase() })} placeholder={draft.schoolYear.startsWith('EF') ? `EF0${draft.schoolYear.slice(2)}…` : 'EM13…'} style={inputStyle} aria-describedby="bncc-hint" />
        <span id="bncc-hint" style={{ fontSize: 11, color: codeHint || unknownCode ? 'var(--danger)' : 'var(--text-tertiary)' }}>
          {codeHint ?? (unknownCode ? 'Este código não existe na BNCC.' : draft.bnccCode ? 'Código confere com a disciplina e o ano.' : 'Opcional, mas recomendado.')}
        </span>
      </label>
      {officialText && !codeHint && (
        <div style={{ gridColumn: '1 / -1', fontSize: 12, color: 'var(--text-secondary)', background: 'var(--bg-secondary)', borderRadius: 8, padding: 10 }}>
          <strong>Texto oficial da BNCC ({draft.bnccCode?.toUpperCase()}):</strong> {officialText}
          {draft.description.trim() !== officialText && (
            <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: '4px 8px', marginLeft: 8 }} onClick={() => setDraft({ ...draft, description: officialText })}>
              Usar como descrição
            </button>
          )}
        </div>
      )}
      <label style={labelStyle}>
        Nota de domínio (0–10)
        <input type="number" min={0.5} max={10} step={0.5} value={draft.masteryThreshold} onChange={e => setDraft({ ...draft, masteryThreshold: Number(e.target.value) })} style={inputStyle} />
      </label>
      <label style={labelStyle}>
        XP ao dominar
        <input type="number" min={0} max={1000} step={10} value={draft.xpReward} onChange={e => setDraft({ ...draft, xpReward: Number(e.target.value) })} style={inputStyle} />
      </label>
      <PrerequisitesField draft={draft} catalog={catalog} />
      <CompetenciesField draft={draft} catalog={catalog} />
      {error && <div role="alert" style={{ gridColumn: '1 / -1', color: 'var(--danger)', fontSize: 13 }}>{error}</div>}
      <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
        <button type="submit" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Save size={14} /> Salvar</button>
        <button type="button" className="btn btn-secondary" onClick={() => { setDraft(null); setError(null); }} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><X size={14} /> Cancelar</button>
      </div>
    </form>
  );
}
