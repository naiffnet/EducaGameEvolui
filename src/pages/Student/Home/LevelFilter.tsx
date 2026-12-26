import { GraduationCap } from 'lucide-react';
import type { CourseLevel } from './useCourseCatalog';

const LEVELS: { label: string; val: CourseLevel; cls: string }[] = [
  { label: 'Todos os Níveis', val: 'All', cls: 'level-capsule-purple' },
  { label: 'Iniciante', val: 'Iniciante', cls: 'level-capsule-green' },
  { label: 'Intermediário', val: 'Intermediário', cls: 'level-capsule-blue' },
  { label: 'Avançado', val: 'Avançado', cls: 'level-capsule-coral' },
];

/** Filtro por nível do curso (administração, professor e responsável) */
export function LevelFilter({ selected, onSelect }: { selected: CourseLevel; onSelect: (level: CourseLevel) => void }) {
  return (
    <aside aria-label="Filtro por nível do curso">
      <div className="evolution-card p-20">
        <h3 style={{ fontSize: '1.05rem', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <GraduationCap size={18} /> Nível do Curso
        </h3>

        <div className="level-container">
          {LEVELS.map((level, i) => (
            <button
              key={i}
              onClick={() => onSelect(level.val)}
              className={`level-capsule ${level.cls}`}
              style={{
                opacity: selected === level.val ? 1 : 0.7,
                transform: selected === level.val ? 'scale(1.03)' : 'scale(1)',
                boxShadow: selected === level.val ? '0 4px 12px rgba(0,0,0,0.15)' : 'none',
                border: selected === level.val ? '2px solid #ffffff' : '1px solid transparent'
              }}
              aria-label={`Filtrar por nível: ${level.label}`}
            >
              <span>{level.label}</span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
