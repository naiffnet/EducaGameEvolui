import type { MasterObservation, User } from '../../../types';
import { ObservationList } from '../../../components/ObservationList';
import { Eye, FileText } from 'lucide-react';
import { formatDate } from '../../../lib/dates';
import { sectionTitle } from './shared';

/** Pareceres dos professores */
export function NotesTab({ notes, observations }: { notes: User['teacherNotes']; observations: MasterObservation[] }) {
  return (
    <div className="stack gap-16">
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
    {observations.length > 0 && (
      <div className="card">
        <h3 style={sectionTitle}><Eye size={18} className="text-brand" /> Observações do Mestre</h3>
        <p className="text-soft fs-13 mt-0 mb-12">O que os professores viram em aula. Não vale nota.</p>
        <ObservationList observations={observations} />
      </div>
    )}
    </div>
  );
}
