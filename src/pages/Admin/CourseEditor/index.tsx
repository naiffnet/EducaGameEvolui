import type React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useCourseEditor } from './useCourseEditor';
import { useNewCourse } from './useNewCourse';
import { useModules } from './useModules';
import { useLessonForm } from './useLessonForm';
import { CourseList } from './CourseList';
import { NewCourseForm } from './NewCourseForm';
import { CourseDataForm } from './CourseDataForm';
import { ModuleList } from './ModuleList';

export const CourseEditor: React.FC = () => {
  const editor = useCourseEditor();
  const newCourse = useNewCourse(editor.reload);
  const modules = useModules(editor);
  const lessonForm = useLessonForm(editor);
  const { courses, selectedCourse, setSelectedCourse, handleSaveCourseEdits, handleDeleteCourse } = editor;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'left' }} role="region" aria-label="Editor de Conteúdo de Cursos">
      {selectedCourse ? (
        /* Edit Course Panel View */
        <div>
          {/* Back Action Bar */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '24px' }}>
            <button
              className="btn btn-secondary"
              onClick={() => setSelectedCourse(null)}
              style={{ padding: '8px 12px' }}
            >
              <ArrowLeft size={16} /> Voltar para Cursos
            </button>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', margin: 0 }}>
              Editando: {selectedCourse.title}
            </h2>
          </div>

          <div className="split-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '24px', alignItems: 'start' }}>
            <ModuleList course={selectedCourse} modules={modules} lessonForm={lessonForm} />
            <CourseDataForm course={selectedCourse} onChange={setSelectedCourse} onSave={handleSaveCourseEdits} />
          </div>
        </div>
      ) : (
        /* Course Listing & Addition View */
        <div className="split-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '32px', alignItems: 'start' }}>
          <CourseList courses={courses} onEdit={setSelectedCourse} onDelete={handleDeleteCourse} />
          <NewCourseForm {...newCourse} />
        </div>
      )}
    </div>
  );
};
