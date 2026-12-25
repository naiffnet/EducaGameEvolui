import { Search } from 'lucide-react';
import type { CourseCatalog } from './useCourseCatalog';

/** Busca, categorias e "meus matriculados" */
export function CourseFilters({ catalog, canFilterEnrolled }: { catalog: CourseCatalog; canFilterEnrolled: boolean }) {
  const { categories, searchQuery, setSearchQuery, selectedCategory, setSelectedCategory, filterEnrolled, setFilterEnrolled } = catalog;
  return (
    <div
      style={{
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        padding: '16px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}
    >
      {/* Search */}
      <div style={{ position: 'relative', width: '100%' }}>
        <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
        <input
          type="text"
          className="form-input"
          style={{ paddingLeft: '44px' }}
          placeholder="O que você quer aprender hoje? Digite palavras-chave..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Buscar cursos"
        />
      </div>

      {/* Horizontal Category pills exactly like "UI Case Study", "Webflow" pills in mockup */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Categorias:</span>
        {categories.map((cat, i) => (
          <button
            key={i}
            onClick={() => setSelectedCategory(cat)}
            className={`pill-filter ${selectedCategory === cat ? 'active' : ''}`}
          >
            {cat === 'All' ? 'Todas as Categorias' : cat}
          </button>
        ))}

        {/* Enrollment toggle button */}
        {canFilterEnrolled && (
          <button
            className={`btn ${filterEnrolled ? 'btn-danger' : 'btn-secondary'}`}
            onClick={() => setFilterEnrolled(!filterEnrolled)}
            style={{ marginLeft: 'auto', padding: '6px 12px', fontSize: '0.8rem', borderRadius: 'var(--radius-full)' }}
            aria-pressed={filterEnrolled}
          >
            {filterEnrolled ? 'Ver Todos Cursos' : 'Ver Meus Matriculados'}
          </button>
        )}
      </div>
    </div>
  );
}
