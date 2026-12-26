import type { User } from '../../../types';
import { FileText } from 'lucide-react';
import { formatDate } from '../../../lib/dates';
import { sectionTitle } from './shared';

/** Pareceres dos professores */
export function NotesTab({ notes }: { notes: User['teacherNotes'] }) {
  return (
    <div className="card">
      <h3 style={sectionTitle}><FileText size={18} className="text-brand" /> Pareceres dos professores</h3>
      {notes.length === 0 ? (
        <p className="text-faint fs-13">Nenhum parecer registrado até o momento.</p>
      ) : (
        <div className="stack gap-14">
          {notes.slice().sort((a, b) => b.date.localeCompare(a.date)).map(n => (
            <div key={n.id} style={{ padding: 16, background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <div className="row justify-between mb-8">
                <span className="bold text-brand fs-13">{n.teacherName}</span>
                <span className="fs-12 text-faint">{formatDate(n.date)}</span>
              </div>
              <p className="m-0 fs-14 text-soft leading-snug">{n.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
