import type React from 'react';
import type { Course } from '../../../types';
import { Clock } from 'lucide-react';
import { ProgressBar } from '../../../components/ui/ProgressBar';

interface CourseCardProps {
  course: Course;
  isEnrolled: boolean;
  progress: number;
  onSelect: () => void;
  onEnroll: (e: React.MouseEvent) => void;
}

export function CourseCard({ course, isEnrolled, progress, onSelect, onEnroll }: CourseCardProps) {
  return (
    <div
      className="card"
      style={{
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        padding: 0,
        overflow: 'hidden',
        border: '2px solid var(--border)'
      }}
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onSelect();
        }
      }}
      aria-label={`Curso ${course.title} ministrado por ${course.instructorName}. Dificuldade: ${course.difficulty}.`}
    >
      {/* Course Image */}
      <div style={{ width: '100%', height: '170px', overflow: 'hidden', position: 'relative' }}>
        <img
          src={course.image}
          alt=""
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <span style={{ position: 'absolute', top: '12px', right: '12px', backgroundColor: 'rgba(94, 58, 238, 0.95)', color: '#ffffff', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.7rem', fontWeight: '800' }}>
          {course.category}
        </span>
      </div>

      {/* Course Info */}
      <div style={{ padding: '20px', flex: '1', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span className="badge badge-student" style={{ fontSize: '0.65rem' }}>{course.difficulty}</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={12} /> {course.modules.length} Módulos
            </span>
          </div>

          <h3 style={{ fontSize: '1.15rem', marginBottom: '8px', lineHeight: '1.3', fontWeight: '800' }}>{course.title}</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {course.description}
          </p>
        </div>

        <div>
          {isEnrolled ? (
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px', marginTop: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '6px' }}>
                <span style={{ color: 'var(--primary)' }}>Progresso</span>
                <span style={{ color: 'var(--text-primary)' }}>{progress}%</span>
              </div>
              <ProgressBar percent={progress} color={progress === 100 ? 'var(--accent-green)' : 'var(--primary)'} height={8} />
            </div>
          ) : (
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px', marginTop: '8px' }}>
              <button
                className="btn btn-primary"
                style={{ width: '100%', fontSize: '0.85rem', backgroundColor: 'var(--primary)' }}
                onClick={onEnroll}
              >
                Matricular-se Grátis
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
