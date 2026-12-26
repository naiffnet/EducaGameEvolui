import { useState } from 'react';
import { SUBJECTS, getSchoolYearInfo } from '../../../engine/SkillMasteryEngine';
import { BookOpen, Plus } from 'lucide-react';
import type { SkillCatalog } from './useSkillCatalog';

/** Quanto da BNCC já está no catálogo e o que falta adicionar */
export function BnccPanel({ library, libraryError, official, missing, subject, year, stage, importBncc }: SkillCatalog) {
  const [showLibrary, setShowLibrary] = useState(false);
  return (
    <section className="card" aria-label="Habilidades da BNCC" style={{ padding: 14, marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
          <BookOpen size={18} color="var(--primary)" />
          {libraryError ? (
            <span style={{ color: 'var(--danger)' }}>Não foi possível carregar a BNCC. Recarregue a página.</span>
          ) : !library ? (
            <span style={{ color: 'var(--text-secondary)' }}>Carregando a BNCC…</span>
          ) : official.length === 0 ? (
            <span style={{ color: 'var(--text-secondary)' }}>A BNCC não tem habilidades próprias de {SUBJECTS[subject].label} no {getSchoolYearInfo(year).label}.</span>
          ) : (
            <span>
              <strong>{official.length - missing.length} de {official.length}</strong> habilidades da BNCC de {SUBJECTS[subject].label} no {getSchoolYearInfo(year).label} estão no catálogo.
            </span>
          )}
        </div>
        {library && missing.length > 0 && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-secondary" aria-expanded={showLibrary} onClick={() => setShowLibrary(v => !v)} style={{ fontSize: 13 }}>
              {showLibrary ? 'Esconder' : `Ver as ${missing.length} que faltam`}
            </button>
            <button type="button" className="btn btn-primary" onClick={() => importBncc(missing)} style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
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
              <div style={{ flex: 1, fontSize: 13, color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--text-primary)', marginRight: 6 }}>{e.code}</strong>{e.text}
              </div>
              <button type="button" className="btn btn-secondary" aria-label={`Adicionar ${e.code} ao catálogo`} onClick={() => importBncc([e])} style={{ fontSize: 12, padding: '4px 10px', whiteSpace: 'nowrap' }}>
                Adicionar
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
