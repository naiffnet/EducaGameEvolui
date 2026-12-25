import type React from 'react';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { useLessonProgress } from './useLessonProgress';
import { LessonContent } from './LessonContent';
import { ExercisePanel } from './ExercisePanel';
import { LessonMenu } from './LessonMenu';
import { LevelUpModal } from './LevelUpModal';

interface CoursePlayerProps {
  courseId: string;
  onBack: () => void;
}

export const CoursePlayer: React.FC<CoursePlayerProps> = ({ courseId, onBack }) => {
  const { currentUser, course, activeLesson, selectLesson, handleToggleComplete, levelUp, closeLevelUp, exercise } = useLessonProgress(courseId);

  if (!course || !activeLesson) {
    return <div style={{ color: 'var(--text-primary)' }}>Carregando reprodutor de curso...</div>;
  }

  const isCurrentCompleted = currentUser?.completedLessons.includes(activeLesson.id);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', textAlign: 'left' }} role="region" aria-label={`Visualização do curso ${course.title}`}>
      {/* Back Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <button
          className="btn btn-secondary"
          onClick={onBack}
          style={{ padding: '8px 12px' }}
          aria-label="Voltar para a página de catálogo de cursos"
        >
          <ArrowLeft size={16} /> Voltar
        </button>
        <div>
          <h2 style={{ fontSize: '1.5rem', margin: 0, fontWeight: '800' }}>{course.title}</h2>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>{course.instructorName}</p>
        </div>
      </div>

      {/* Main Player Grid */}
      <div
        className="split-layout"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 340px',
          gap: '24px',
          alignItems: 'start'
        }}
      >
        {/* Left Column: Lesson Content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Main Visual Player Area */}
          <div
            style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              padding: '24px',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <LessonContent lesson={activeLesson} />
            {activeLesson.type === 'exercise' && <ExercisePanel lesson={activeLesson} exercise={exercise} />}

            {/* Lesson Action Controls */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderTop: '1px solid var(--border)',
                paddingTop: '20px',
                marginTop: '12px'
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.25rem', margin: 0, fontWeight: '700' }}>{activeLesson.title}</h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Duração estimada: {activeLesson.duration}</p>
              </div>

              {currentUser && (
                <button
                  className={`btn ${isCurrentCompleted ? 'btn-secondary' : 'btn-success'}`}
                  onClick={handleToggleComplete}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <CheckCircle size={18} />
                  <span>{isCurrentCompleted ? 'Concluída ✓' : 'Concluir Aula'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <LessonMenu course={course} activeLessonId={activeLesson.id} completedLessons={currentUser?.completedLessons ?? []} onSelect={selectLesson} />
      </div>

      {levelUp && currentUser?.rpgCharacter && <LevelUpModal levelUp={levelUp} hero={currentUser.rpgCharacter} onClose={closeLevelUp} />}
    </div>
  );
};
