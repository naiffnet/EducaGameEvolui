import type { User } from '../../../types';
import { MessageSquare, HelpCircle } from 'lucide-react';
import { formatDate } from '../../../lib/dates';

/** Pareceres que o professor escreveu para o aluno */
export function TeacherFeedback({ notes }: { notes?: User['teacherNotes'] }) {
  return (
    <div className="evolution-card">
      <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
        <MessageSquare size={20} className="text-brand" />
        Parecer Pedagógico do Professor
      </h3>
      <p className="fs-md text-soft mb-16">
        Estas anotações de evolução e feedbacks foram inseridos diretamente pelo professor do seu curso.
      </p>

      {notes && notes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '32px', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
          <HelpCircle size={28} className="text-faint mb-8" />
          <p className="m-0 fs-lg text-soft">Nenhum parecer pedagógico cadastrado ainda.</p>
        </div>
      ) : (
        <div className="stack gap-8">
          {notes?.map((note) => (
            <div key={note.id} className="note-sticker">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.75rem', fontWeight: 'bold', opacity: 0.8 }}>
                <span>De: {note.teacherName}</span>
                <span>{formatDate(note.date)}</span>
              </div>
              <p className="m-0 fs-xl leading-snug">
                {note.text}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
