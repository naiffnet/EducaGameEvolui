import type { Course } from '../../../types';
import { Plus } from 'lucide-react';
import type { NewCourseState } from './useNewCourse';

export function NewCourseForm({ draft, set, handleCreateCourse }: NewCourseState) {
  return (
    <div className="card">
      <h2 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '20px' }}>Criar Novo Curso</h2>
      <form onSubmit={handleCreateCourse} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="form-group">
          <label htmlFor="c-title" className="form-label">Título do Curso</label>
          <input
            id="c-title"
            type="text"
            className="form-input"
            placeholder="Ex: CSS Flexbox e Grid do Básico ao Avançado"
            value={draft.title}
            onChange={e => set({ title: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="c-desc" className="form-label">Descrição</label>
          <textarea
            id="c-desc"
            className="form-input"
            placeholder="Descreva o que o aluno aprenderá nesse curso..."
            style={{ height: '80px' }}
            value={draft.description}
            onChange={e => set({ description: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="c-diff" className="form-label">Dificuldade</label>
          <select
            id="c-diff"
            className="form-select"
            value={draft.difficulty}
            onChange={e => set({ difficulty: e.target.value as Course['difficulty'] })}
          >
            <option value="Iniciante">Iniciante</option>
            <option value="Intermediário">Intermediário</option>
            <option value="Avançado">Avançado</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="c-cat" className="form-label">Categoria</label>
          <input
            id="c-cat"
            type="text"
            className="form-input"
            placeholder="Ex: Programação, Design, Negócios"
            value={draft.category}
            onChange={e => set({ category: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label htmlFor="c-img" className="form-label">URL da Imagem de Capa</label>
          <input
            id="c-img"
            type="text"
            className="form-input"
            placeholder="URL opcional da imagem Unsplash..."
            value={draft.image}
            onChange={e => set({ image: e.target.value })}
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
          <Plus size={16} /> Criar Curso
        </button>
      </form>
    </div>
  );
}
