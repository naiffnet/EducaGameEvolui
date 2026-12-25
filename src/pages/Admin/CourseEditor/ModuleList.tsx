import type { Course } from '../../../types';
import { Plus } from 'lucide-react';
import type { ModulesState } from './useModules';
import type { LessonFormState } from './useLessonForm';
import { ModuleCard } from './ModuleCard';

interface ModuleListProps {
  course: Course;
  modules: ModulesState;
  lessonForm: LessonFormState;
}

/** Módulos e aulas do curso aberto */
export function ModuleList({ course, modules, lessonForm }: ModuleListProps) {
  const { newModuleTitle, setNewModuleTitle, handleAddModule } = modules;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* Module Creator form */}
      <div className="card">
        <h3 style={{ fontSize: '1.15rem', marginBottom: '16px', fontWeight: '800' }}>Adicionar Novo Módulo</h3>
        <form onSubmit={handleAddModule} style={{ display: 'flex', gap: '12px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Título do módulo (ex: Módulo 3: Hooks Avançados)"
            value={newModuleTitle}
            onChange={(e) => setNewModuleTitle(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
            <Plus size={16} /> Criar Módulo
          </button>
        </form>
      </div>

      {/* Modules Listing */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {course.modules.length === 0 ? (
          <p style={{ color: 'var(--text-tertiary)', textAlign: 'center', padding: '24px' }}>
            Nenhum módulo adicionado ainda neste curso. Crie um acima!
          </p>
        ) : (
          course.modules.map(mod => <ModuleCard key={mod.id} mod={mod} modules={modules} lessonForm={lessonForm} />)
        )}
      </div>
    </div>
  );
}
