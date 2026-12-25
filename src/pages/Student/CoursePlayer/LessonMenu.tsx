import type { Course, Lesson } from '../../../types';
import { PlayCircle, FileText, Code } from 'lucide-react';

interface LessonMenuProps {
  course: Course;
  activeLessonId: string;
  completedLessons: string[];
  onSelect: (lesson: Lesson) => void;
}

/** Índice do curso */
export function LessonMenu({ course, activeLessonId, completedLessons, onSelect }: LessonMenuProps) {
  return (
    <div
      style={{
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '24px',
        boxShadow: 'var(--shadow-sm)'
      }}
    >
      <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', fontWeight: '800', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
        Índice do Curso
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {course.modules.map((module) => (
          <div key={module.id}>
            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '8px', fontWeight: 'bold' }}>
              {module.title}
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {module.lessons.map((lesson, idx) => {
                const isCompleted = completedLessons.includes(lesson.id);
                const isActive = activeLessonId === lesson.id;
                const colorClass = idx % 3 === 0 ? 'circle-bullet-red' : idx % 3 === 1 ? 'circle-bullet-green' : 'circle-bullet-blue';

                return (
                  <button
                    key={lesson.id}
                    onClick={() => onSelect(lesson)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      padding: '12px',
                      border: 'none',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: isActive ? 'var(--primary-glow)' : 'transparent',
                      color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                      fontWeight: isActive ? 'bold' : '500',
                      fontSize: '0.85rem',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)',
                      marginBottom: '4px'
                    }}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden' }}>
                      <span
                        className={`circle-bullet ${colorClass}`}
                        style={{
                          boxShadow: isActive ? '0 4px 10px rgba(0,0,0,0.1)' : 'none',
                          border: isCompleted ? '2px solid var(--bg-secondary)' : 'none'
                        }}
                      >
                        {isCompleted ? '✓' : idx + 1}
                      </span>
                      <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                        {lesson.title}
                      </span>
                    </div>

                    <span style={{ flexShrink: 0 }}>
                      {lesson.type === 'video' && <PlayCircle size={16} />}
                      {lesson.type === 'text' && <FileText size={16} />}
                      {lesson.type === 'exercise' && <Code size={16} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
