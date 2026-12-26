import type { User } from '../../types';
import { Plus, Trash2, MessageSquare } from 'lucide-react';
import { formatDate } from '../../lib/dates';
import type { ProfileState } from './useProfile';

interface TeacherNotesProps {
  notes: User['teacherNotes'];
  /** Professor ou administração: pode escrever e remover */
  canEdit: boolean;
  editor: ProfileState['notes'];
}

/** Pareceres pedagógicos */
export function TeacherNotes({ notes, canEdit, editor }: TeacherNotesProps) {
  const { newFeedbackText, setNewFeedbackText, handleAddFeedback, handleDeleteFeedback } = editor;
  return (
    <div className="card mb-32">
      <h3 style={{ fontSize: '1.3rem', fontWeight: '800', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <MessageSquare size={20} className="text-brand" /> Parecer Pedagógico e Avaliações do Professor
      </h3>

      {canEdit && (
        <form onSubmit={handleAddFeedback} style={{ marginBottom: '28px', backgroundColor: 'var(--bg-secondary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
          <label htmlFor="new-feedback" className="block bold mb-8 fs-lg">
            Escrever Novo Parecer Pedagógico:
          </label>
          <textarea
            id="new-feedback"
            className="form-input"
            style={{ width: '100%', minHeight: '80px', marginBottom: '12px', padding: '10px', fontSize: '0.9rem' }}
            placeholder="Descreva a evolução do aluno, pontos fortes e recomendações de estudo..."
            value={newFeedbackText}
            onChange={(e) => setNewFeedbackText(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary inline-row gap-6">
            <Plus size={16} /> Adicionar Parecer
          </button>
        </form>
      )}

      <div className="stack gap-16">
        {notes.map((note) => (
          <div
            key={note.id}
            className="card"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              borderLeft: '4px solid var(--accent)',
              padding: '16px 20px',
              position: 'relative'
            }}
          >
            {canEdit && (
              <button
                className="btn"
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '12px',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--danger)',
                  cursor: 'pointer',
                  padding: '4px'
                }}
                onClick={() => handleDeleteFeedback(note.id)}
                aria-label="Deletar Parecer"
              >
                <Trash2 size={16} />
              </button>
            )}
            <div className="flex justify-between mb-8 fs-md">
              <strong className="text-brand">{note.teacherName}</strong>
              <span className="text-faint">
                {formatDate(note.date, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)', lineHeight: '1.6', paddingRight: canEdit ? '24px' : '0' }}>
              {note.text}
            </p>
          </div>
        ))}

        {notes.length === 0 && (
          <div className="p-24 text-center text-faint">
            Não há pareceres pedagógicos registrados para este perfil.
          </div>
        )}
      </div>
    </div>
  );
}
