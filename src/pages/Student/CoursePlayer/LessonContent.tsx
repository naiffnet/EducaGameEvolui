import type { Lesson } from '../../../types';

/** Vídeo ou texto da aula */
export function LessonContent({ lesson }: { lesson: Lesson }) {
  return (
    <>
      {/* 1. Video Type */}
      {lesson.type === 'video' && lesson.videoUrl && (
        <div style={{ marginBottom: '20px' }}>
          <div className="video-player-container">
            <iframe
              width="100%"
              height="100%"
              src={lesson.videoUrl}
              title={lesson.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              style={{ position: 'absolute', top: 0, left: 0 }}
            ></iframe>
          </div>
        </div>
      )}

      {/* 2. Text Type */}
      {lesson.type === 'text' && (
        <div
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            border: '1px solid var(--border)',
            padding: '30px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '20px',
            maxHeight: '450px',
            overflowY: 'auto'
          }}
        >
          <div
            className="lesson-rich-text"
            dangerouslySetInnerHTML={{ __html: lesson.content }}
          />
        </div>
      )}
    </>
  );
}
