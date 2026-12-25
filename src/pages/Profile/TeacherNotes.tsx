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
    <div className="card" style={{ marginBottom: '32px' }}>
      <h3 style={{ fontSize: '1.3rem', fontWeight: '800', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <MessageSquare size={20} style={{ color: 'var(--primary)' }} /> Parecer Pedagógico e Avaliações do Professor
      </h3>

      {canEdit && (
        <form onSubmit={handleAddFeedback} style={{ marginBottom: '28px', backgroundColor: 'var(--bg-secondary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
          <label htmlFor="new-feedback" style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', fontSize: '0.9rem' }}>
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
          <button type="submit" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={16} /> Adicionar Parecer
          </button>
        </form>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
              <strong style={{ color: 'var(--primary)' }}>{note.teacherName}</strong>
              <span style={{ color: 'var(--text-tertiary)' }}>
                {formatDate(note.date, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)', lineHeight: '1.6', paddingRight: canEdit ? '24px' : '0' }}>
              {note.text}
            </p>
          </div>
        ))}

        {notes.length === 0 && (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
            Não há pareceres pedagógicos registrados para este perfil.
          </div>
        )}
      </div>
    </div>
  );
}
