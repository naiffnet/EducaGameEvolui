import type { User } from '../../../types';
import { MessageSquare, HelpCircle } from 'lucide-react';
import { formatDate } from '../../../lib/dates';

/** Pareceres que o professor escreveu para o aluno */
export function TeacherFeedback({ notes }: { notes?: User['teacherNotes'] }) {
  return (
    <div className="evolution-card">
      <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
        <MessageSquare size={20} style={{ color: 'var(--primary)' }} />
        Parecer Pedagógico do Professor
      </h3>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
        Estas anotações de evolução e feedbacks foram inseridos diretamente pelo professor do seu curso.
      </p>

      {notes && notes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '32px', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
          <HelpCircle size={28} style={{ color: 'var(--text-tertiary)', marginBottom: '8px' }} />
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Nenhum parecer pedagógico cadastrado ainda.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {notes?.map((note) => (
            <div key={note.id} className="note-sticker">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.75rem', fontWeight: 'bold', opacity: 0.8 }}>
                <span>De: {note.teacherName}</span>
                <span>{formatDate(note.date)}</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: '1.5' }}>
                {note.text}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
