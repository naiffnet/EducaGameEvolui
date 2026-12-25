import type { Module } from '../../../types';
import { Trash2, Edit, Save, FolderPlus } from 'lucide-react';
import type { ModulesState } from './useModules';
import type { LessonFormState } from './useLessonForm';
import { LessonForm } from './LessonForm';
import { LessonRow } from './LessonRow';

interface ModuleCardProps {
  mod: Module;
  modules: ModulesState;
  lessonForm: LessonFormState;
}

/** Um módulo: título, formulário de aula e aulas */
export function ModuleCard({ mod, modules, lessonForm }: ModuleCardProps) {
  const { editingModuleId, setEditingModuleId, editingModuleTitle, setEditingModuleTitle, handleStartEditModule, handleSaveEditModule, handleDeleteModule, handleDeleteLesson } = modules;
  return (
    <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
      {/* Module Header with Edit & Delete */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
        {editingModuleId === mod.id ? (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flex: 1, marginRight: 12 }}>
            <input
              type="text"
              className="form-input"
              value={editingModuleTitle}
              onChange={(e) => setEditingModuleTitle(e.target.value)}
              style={{ fontSize: '0.95rem', fontWeight: 700, padding: '4px 8px' }}
              autoFocus
            />
            <button className="btn btn-primary" style={{ padding: '4px 10px', fontSize: '0.8rem' }} onClick={() => handleSaveEditModule(mod.id)}>
              <Save size={14} /> Salvar
            </button>
            <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.8rem' }} onClick={() => setEditingModuleId(null)}>
              Cancelar
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h4 style={{ fontSize: '1.05rem', margin: 0, fontWeight: '700' }}>{mod.title}</h4>
            <button
              className="btn btn-secondary"
              style={{ padding: '3px 8px', fontSize: '0.75rem' }}
              onClick={() => handleStartEditModule(mod)}
              title="Editar título do módulo"
            >
              <Edit size={12} />
            </button>
            <button
              className="btn btn-danger"
              style={{ padding: '3px 6px', fontSize: '0.75rem' }}
              onClick={() => handleDeleteModule(mod.id, mod.title)}
              title="Excluir módulo"
            >
              <Trash2 size={12} />
            </button>
          </div>
        )}

        <button
          className="btn btn-secondary"
          style={{ padding: '4px 10px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}
          onClick={() => lessonForm.handleToggleNewLesson(mod.id)}
        >
          <FolderPlus size={14} /> Adicionar Aula
        </button>
      </div>

      {lessonForm.activeModuleId === mod.id && <LessonForm form={lessonForm} moduleTitle={mod.title} />}

      {/* Lessons list in module with Edit & Delete controls */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {mod.lessons.length === 0 ? (
          <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', margin: 0 }}>Nenhuma aula adicionada neste módulo.</p>
        ) : (
          mod.lessons.map(les => (
            <LessonRow
              key={les.id}
              lesson={les}
              onEdit={() => lessonForm.handleStartEditLesson(mod.id, les)}
              onDelete={() => handleDeleteLesson(mod.id, les.id, les.title)}
            />
          ))
        )}
      </div>
    </div>
  );
}
