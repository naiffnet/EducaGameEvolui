import type { SchoolYear, Subject } from '../../../types';
import { SCHOOL_YEARS, SUBJECTS, getSchoolYearInfo } from '../../../engine/SkillMasteryEngine';
import { OPTIONAL_SUBJECTS } from '../../../engine/Bncc';
import { Plus } from 'lucide-react';
import { emptyDraft } from './draft';
import { inputStyle, labelStyle } from './styles';
import type { SkillCatalog } from './useSkillCatalog';

export function CatalogFilters({ year, setYear, subject, setSubject, subjects, setDraft, setError }: SkillCatalog) {
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 16 }}>
      <label style={labelStyle}>
        Ano escolar
        <select value={year} onChange={e => { const y = e.target.value as SchoolYear; setYear(y); setDraft(null); const st = getSchoolYearInfo(y).stage; if (!SUBJECTS[subject].stages.includes(st)) setSubject('PORTUGUES'); }} style={{ ...inputStyle, width: 200 }}>
          {SCHOOL_YEARS.map(y => <option key={y.id} value={y.id}>{y.label} — {y.stage === 'MEDIO' ? 'Ensino Médio' : 'Ensino Fundamental'}</option>)}
        </select>
      </label>
      <label style={labelStyle}>
        Disciplina
        <select value={subject} onChange={e => { setSubject(e.target.value as Subject); setDraft(null); }} style={{ ...inputStyle, width: 220 }}>
          {subjects.map(s => <option key={s} value={s}>{SUBJECTS[s].emoji} {SUBJECTS[s].label}{OPTIONAL_SUBJECTS.includes(s) ? ' (facultativa)' : ''}</option>)}
        </select>
      </label>
      <button type="button" className="btn btn-primary" onClick={() => { setDraft(emptyDraft(subject, year)); setError(null); }} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <Plus size={15} /> Nova habilidade
      </button>
    </div>
  );
}
