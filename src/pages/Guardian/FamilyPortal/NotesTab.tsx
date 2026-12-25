import type { User } from '../../../types';
import { FileText } from 'lucide-react';
import { formatDate } from '../../../lib/dates';
import { sectionTitle } from './shared';

/** Pareceres dos professores */
export function NotesTab({ notes }: { notes: User['teacherNotes'] }) {
  return (
    <div className="card">
      <h3 style={sectionTitle}><FileText size={18} style={{ color: 'var(--primary)' }} /> Pareceres dos professores</h3>
      {notes.length === 0 ? (
        <p style={{ color: 'var(--text-tertiary)', fontSize: 13 }}>Nenhum parecer registrado até o momento.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {notes.slice().sort((a, b) => b.date.localeCompare(a.date)).map(n => (
            <div key={n.id} style={{ padding: 16, background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 13 }}>{n.teacherName}</span>
                <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{formatDate(n.date)}</span>
              </div>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{n.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
