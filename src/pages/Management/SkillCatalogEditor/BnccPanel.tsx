import { useState } from 'react';
import { SUBJECTS, getSchoolYearInfo } from '../../../engine/SkillMasteryEngine';
import { BookOpen, Plus } from 'lucide-react';
import type { SkillCatalog } from './useSkillCatalog';

/** Quanto da BNCC já está no catálogo e o que falta adicionar */
export function BnccPanel({ library, libraryError, official, missing, subject, year, stage, importBncc }: SkillCatalog) {
  const [showLibrary, setShowLibrary] = useState(false);
  return (
    <section className="card p-14 mb-16" aria-label="Habilidades da BNCC">
      <div className="row gap-10 wrap justify-between">
        <div className="row gap-8 text-main">
          <BookOpen size={18} color="var(--primary)" />
          {libraryError ? (
            <span className="text-danger">Não foi possível carregar a BNCC. Recarregue a página.</span>
          ) : !library ? (
            <span className="text-soft">Carregando a BNCC…</span>
          ) : official.length === 0 ? (
            <span className="text-soft">A BNCC não tem habilidades próprias de {SUBJECTS[subject].label} no {getSchoolYearInfo(year).label}.</span>
          ) : (
            <span>
              <strong>{official.length - missing.length} de {official.length}</strong> habilidades da BNCC de {SUBJECTS[subject].label} no {getSchoolYearInfo(year).label} estão no catálogo.
            </span>
          )}
        </div>
        {library && missing.length > 0 && (
          <div className="flex gap-8">
            <button type="button" className="btn btn-secondary fs-13" aria-expanded={showLibrary} onClick={() => setShowLibrary(v => !v)}>
              {showLibrary ? 'Esconder' : `Ver as ${missing.length} que faltam`}
            </button>
            <button type="button" className="btn btn-primary row fs-13 gap-6" onClick={() => importBncc(missing)}>
              <Plus size={14} /> Adicionar todas
            </button>
          </div>
        )}
      </div>
      {stage === 'MEDIO' && library && official.length > 0 && (
        <p style={{ fontSize: 12, color: 'var(--text-tertiary)', margin: '8px 0 0' }}>
          No Ensino Médio a BNCC organiza as habilidades por área (EM13), valendo para as três séries. Escolha em qual série cada uma será trabalhada.
        </p>
      )}
      {showLibrary && missing.length > 0 && (
        <ul style={{ listStyle: 'none', margin: '12px 0 0', padding: 0, maxHeight: 420, overflowY: 'auto', borderTop: '1px solid var(--border)' }}>
          {missing.map(e => (
            <li key={e.code} style={{ padding: '10px 4px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div className="flex-1 fs-13 text-soft">
                <strong style={{ color: 'var(--text-primary)', marginRight: 6 }}>{e.code}</strong>{e.text}
              </div>
              <button type="button" className="btn btn-secondary btn-xs nowrap" aria-label={`Adicionar ${e.code} ao catálogo`} onClick={() => importBncc([e])}>
                Adicionar
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
