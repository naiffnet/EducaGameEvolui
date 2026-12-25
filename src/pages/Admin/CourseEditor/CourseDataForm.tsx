import type { Course } from '../../../types';
import { Save } from 'lucide-react';

interface CourseDataFormProps {
  course: Course;
  onChange: (course: Course) => void;
  onSave: () => void;
}

/** Dados do curso aberto */
export function CourseDataForm({ course, onChange, onSave }: CourseDataFormProps) {
  const set = (changes: Partial<Course>) => onChange({ ...course, ...changes });
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <h3 style={{ fontSize: '1.15rem', fontWeight: '800', margin: 0 }}>Dados do Curso</h3>

      <div className="form-group">
        <label className="form-label">Título do Curso</label>
        <input
          type="text"
          className="form-input"
          value={course.title}
          onChange={e => set({ title: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Descrição</label>
        <textarea
          className="form-input"
          style={{ height: '120px' }}
          value={course.description}
          onChange={e => set({ description: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Dificuldade</label>
        <select
          className="form-select"
          value={course.difficulty}
          onChange={e => set({ difficulty: e.target.value as Course['difficulty'] })}
        >
          <option value="Iniciante">Iniciante</option>
          <option value="Intermediário">Intermediário</option>
          <option value="Avançado">Avançado</option>
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Categoria</label>
        <input
          type="text"
          className="form-input"
          value={course.category}
          onChange={e => set({ category: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label className="form-label">URL da Imagem</label>
        <input
          type="text"
          className="form-input"
          value={course.image}
          onChange={e => set({ image: e.target.value })}
        />
      </div>

      <button
        className="btn btn-primary"
        style={{ width: '100%', marginTop: '12px' }}
        onClick={onSave}
      >
        <Save size={16} /> Salvar Alterações
      </button>
    </div>
  );
}
