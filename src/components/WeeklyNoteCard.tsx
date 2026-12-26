import type React from 'react';
import { MailOpen } from 'lucide-react';
import type { WeeklyNote } from '../engine/FamilyWeekly';

const day = (d: Date) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' });

/** Recado da semana, na tela da família ou impresso */
export function WeeklyNoteCard({ note, title, actions }: { note: WeeklyNote; title: string; actions?: React.ReactNode }) {
  return (
    <section className="card weekly-note" aria-label={title}>
      <div className="flex justify-between items-start wrap gap-8 mb-12">
        <div>
          <h3 className="row gap-8 fs-16 text-main m-0"><MailOpen size={18} className="text-brand" /> {title}</h3>
          <span className="fs-xs text-soft">De {day(note.from)} a {day(note.to)}</span>
        </div>
        {actions}
      </div>
      <ul className="stack gap-8 p-0 mt-0 mb-12" style={{ listStyle: 'none' }}>
        {note.lines.length === 0 && <li className="fs-lg text-soft">Nenhum registro novo nesta semana.</li>}
        {note.lines.map(l => <li key={l.text} className="flex gap-8 fs-lg text-main"><span aria-hidden="true">{l.icon}</span> {l.text}</li>)}
      </ul>
      <p className="p-12 bg-soft fs-lg text-main m-0" style={{ borderRadius: 'var(--radius-sm)' }}>🏠 <strong>Para conversar em casa:</strong> {note.talk}</p>
    </section>
  );
}
