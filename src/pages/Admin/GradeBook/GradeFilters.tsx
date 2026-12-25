import { Search } from 'lucide-react';
import type { GradeBookState } from './useGradeBook';

export function GradeFilters({ search, setSearch, filterCourse, setFilterCourse, courses }: GradeBookState) {
  return (
    <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
      <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Buscar aluno..."
          style={{
            width: '100%', padding: '10px 12px 10px 38px', background: 'var(--bg-tertiary)',
            border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-primary)',
            fontSize: 14, boxSizing: 'border-box',
          }}
        />
      </div>
      <select
        value={filterCourse}
        onChange={e => setFilterCourse(e.target.value)}
        style={{
          padding: '10px 14px', background: 'var(--bg-tertiary)',
          border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-primary)', fontSize: 14,
        }}
      >
        <option value="all">Todos os cursos</option>
        {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
      </select>
    </div>
  );
}
