import type { Lesson } from '../../../types';
import { Trash2, Edit } from 'lucide-react';

interface LessonRowProps {
  lesson: Lesson;
  onEdit: () => void;
  onDelete: () => void;
}

export function LessonRow({ lesson, onEdit, onDelete }: LessonRowProps) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 14px',
        backgroundColor: 'var(--bg-tertiary)',
        borderRadius: 'var(--radius-sm)',
        fontSize: '0.88rem',
        border: '1px solid var(--border)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{
          fontWeight: '800',
          fontSize: '0.7rem',
          padding: '2px 8px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: lesson.type === 'video' ? 'rgba(59, 130, 246, 0.15)' : lesson.type === 'exercise' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
          color: lesson.type === 'video' ? '#3b82f6' : lesson.type === 'exercise' ? '#10b981' : '#f59e0b'
        }}>
          [{lesson.type.toUpperCase()}]
        </span>
        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{lesson.title}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem' }}>{lesson.duration}</span>
        <button
          className="btn btn-secondary"
          style={{ padding: '4px 8px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4 }}
          onClick={onEdit}
          title="Editar aula"
        >
          <Edit size={12} /> Editar
        </button>
        <button
          className="btn btn-danger"
          style={{ padding: '4px 6px', fontSize: '0.75rem' }}
          onClick={onDelete}
          title="Excluir aula"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}
