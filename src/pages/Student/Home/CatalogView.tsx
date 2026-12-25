import type { User } from '../../../types';
import { BookOpen } from 'lucide-react';
import type { CourseCatalog } from './useCourseCatalog';
import { LevelFilter } from './LevelFilter';
import { CourseFilters } from './CourseFilters';
import { CourseCard } from './CourseCard';

interface CatalogViewProps {
  catalog: CourseCatalog;
  currentUser: User | null;
  onSelectCourse: (courseId: string) => void;
}

export function CatalogView({ catalog, currentUser, onSelectCourse }: CatalogViewProps) {
  const { filteredCourses, getCourseProgress, handleEnroll } = catalog;
  return (
    <div id="catalog-tab-panel" role="tabpanel" aria-labelledby="tab-catalog">
      <div
        className="split-layout"
        style={{
          display: 'grid',
          gridTemplateColumns: currentUser?.role === 'STUDENT' ? '1fr' : '280px 1fr',
          gap: '32px',
          alignItems: 'start'
        }}
        id="catalog-section"
      >
        {currentUser?.role !== 'STUDENT' && (
          <LevelFilter selected={catalog.selectedYearRange} onSelect={catalog.setSelectedYearRange} />
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <CourseFilters catalog={catalog} canFilterEnrolled={!!currentUser} />

          {filteredCourses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
              <BookOpen size={48} style={{ color: 'var(--text-tertiary)', marginBottom: '16px' }} />
              <h3>Nenhum curso correspondente</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Ajuste os filtros de busca ou selecione outro Nível Escolar.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(290px, 100%), 1fr))', gap: '24px' }}>
              {filteredCourses.map(course => (
                <CourseCard
                  key={course.id}
                  course={course}
                  isEnrolled={!!currentUser?.enrolledCourses.includes(course.id)}
                  progress={getCourseProgress(course)}
                  onSelect={() => onSelectCourse(course.id)}
                  onEnroll={e => handleEnroll(course.id, e)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
