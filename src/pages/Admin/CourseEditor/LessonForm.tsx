import type { Lesson } from '../../../types';
import { Wand2 } from 'lucide-react';
import type { LessonFormState } from './useLessonForm';

/** Aula nova ou em edição, dentro do módulo */
export function LessonForm({ form, moduleTitle }: { form: LessonFormState; moduleTitle: string }) {
  const { draft, set, editingLessonId, assistantTopic, setAssistantTopic, close, handleSaveLesson, handleGenerateDraft } = form;
  return (
    <div style={{ backgroundColor: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '16px', border: '1px solid var(--border)' }}>
      <h5 style={{ fontWeight: 'bold', marginBottom: '12px', color: 'var(--text-primary)' }}>
        {editingLessonId ? `Editar Aula: "${draft.title}"` : `Nova Aula para ${moduleTitle}`}
      </h5>

      {/* Assistente de Aula — gerador local de rascunho */}
      <div style={{
        display: 'flex', gap: '8px', marginBottom: '16px', padding: '12px',
        background: 'var(--primary-glow, rgba(139,92,246,0.08))', border: '1px dashed var(--primary)',
        borderRadius: 'var(--radius-md)', alignItems: 'center', flexWrap: 'wrap',
      }}>
        <Wand2 size={16} style={{ color: 'var(--primary)', flexShrink: 0 }} />
        <input
          type="text"
          className="form-input"
          placeholder="Assistente de Aula: digite um tema (ex: Hooks do React) e gere um rascunho"
          value={assistantTopic}
          onChange={(e) => setAssistantTopic(e.target.value)}
          style={{ flex: 1, minWidth: '200px' }}
        />
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleGenerateDraft}
          disabled={!assistantTopic.trim()}
          style={{ whiteSpace: 'nowrap' }}
        >
          Gerar Rascunho
        </button>
      </div>

      <form onSubmit={handleSaveLesson} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '12px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Título da aula"
            value={draft.title}
            onChange={e => set({ title: e.target.value })}
            required
          />
          <select
            className="form-select"
            value={draft.type}
            onChange={e => set({ type: e.target.value as Lesson['type'] })}
          >
            <option value="video">Vídeo</option>
            <option value="text">Artigo Texto</option>
            <option value="exercise">Exercício Prático</option>
          </select>
          <input
            type="text"
            className="form-input"
            placeholder="Duração (ex: 15 min)"
            value={draft.duration}
            onChange={e => set({ duration: e.target.value })}
            required
          />
        </div>

        {/* Specific content fields based on type */}
        {draft.type === 'video' && (
          <input
            type="url"
            className="form-input"
            placeholder="URL do Iframe do Vídeo (ex: https://www.youtube.com/embed/dQw4w9WgXcQ)"
            value={draft.videoUrl}
            onChange={e => set({ videoUrl: e.target.value })}
          />
        )}

        {draft.type === 'text' && (
          <textarea
            className="form-input"
            placeholder="Conteúdo do Artigo em HTML ou Texto corrido"
            style={{ height: '100px' }}
            value={draft.content}
            onChange={e => set({ content: e.target.value })}
          />
        )}

        {draft.type === 'exercise' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <textarea
              className="form-input"
              placeholder="Descrição do Exercício / Problema"
              value={draft.content}
              onChange={e => set({ content: e.target.value })}
            />
            <textarea
              className="form-input"
              placeholder="Estrutura Inicial / Código com TODOs (Problem)"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', height: '80px' }}
              value={draft.problemContent}
              onChange={e => set({ problemContent: e.target.value })}
            />
            <textarea
              className="form-input"
              placeholder="Gabarito de Implementação Esperado (Solution)"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', height: '80px' }}
              value={draft.solutionContent}
              onChange={e => set({ solutionContent: e.target.value })}
            />
            <textarea
              className="form-input"
              placeholder="Conceitos teóricos e Acessibilidade (Explainer)"
              style={{ height: '60px' }}
              value={draft.explainerContent}
              onChange={e => set({ explainerContent: e.target.value })}
            />
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={close}
          >
            Cancelar
          </button>
          <button type="submit" className="btn btn-success">
            {editingLessonId ? 'Salvar Alterações da Aula' : 'Salvar Nova Aula'}
          </button>
        </div>
      </form>
    </div>
  );
}
