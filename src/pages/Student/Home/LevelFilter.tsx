import { GraduationCap } from 'lucide-react';

const LEVELS = [
  { label: 'Todos os Níveis', val: 'All', cls: 'level-capsule-purple' },
  { label: 'Ensino Fundamental (Iniciante)', val: 'Year 7-9', cls: 'level-capsule-green' },
  { label: 'Ensino Médio (Intermediário)', val: 'Year 10-11', cls: 'level-capsule-blue' },
  { label: 'Graduação / Técnico (Avançado)', val: 'Year 12-13', cls: 'level-capsule-coral' },
  { label: 'Mestrado / Doutorado (Pós-Graduação)', val: 'Year 14-15', cls: 'level-capsule-pink' },
];

/** Filtro por nível escolar (administração, professor e responsável) */
export function LevelFilter({ selected, onSelect }: { selected: string; onSelect: (level: string) => void }) {
  return (
    <aside aria-label="Níveis escolares e filtros secundários">
      <div className="evolution-card" style={{ padding: '20px' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <GraduationCap size={18} /> Nível Escolar (Filtro)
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
