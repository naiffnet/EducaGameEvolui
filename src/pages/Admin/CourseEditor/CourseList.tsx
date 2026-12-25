import type { Course } from '../../../types';
import { Trash2, Edit } from 'lucide-react';

interface CourseListProps {
  courses: Course[];
  onEdit: (course: Course) => void;
  onDelete: (courseId: string, title: string) => void;
}

export function CourseList({ courses, onEdit, onDelete }: CourseListProps) {
  return (
    <div>
      <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '24px' }}>Cursos Ativos</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {courses.map((c) => (
          <div
            key={c.id}
            className="card"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              padding: '16px 24px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0, flex: '1 1 220px' }}>
              <img
                src={c.image}
                alt=""
                style={{ width: '60px', height: '60px', borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
              />
              <div>
                <h3 style={{ fontSize: '1.05rem', margin: 0 }}>{c.title}</h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                  {c.category} • {c.difficulty} • {c.modules.length} módulos
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                onClick={() => onEdit(c)}
                aria-label={`Editar conteúdo do curso ${c.title}`}
              >
                <Edit size={14} /> Editar
              </button>
              <button
                className="btn btn-danger"
                style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                onClick={() => onDelete(c.id, c.title)}
                aria-label={`Deletar curso ${c.title}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
