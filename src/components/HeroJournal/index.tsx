import { useState } from 'react';
import { BookHeart, PenLine } from 'lucide-react';
import type { JournalEntry, User } from '../../types';
import { db } from '../../db/database';
import { getPendingReflections, newJournalEntry } from '../../engine/HeroJournal';
import { JournalForm } from './JournalForm';
import { JournalPage } from './JournalPage';

/** Convites para refletir mostrados de uma vez: poucos, para não virar tarefa acumulada */
const MAX_INVITES = 3;

/** Diário do Herói do aluno: conquistas esperando uma reflexão e páginas já escritas */
export function HeroJournal({ user }: { user: User }) {
  const [entries, setEntries] = useState<JournalEntry[]>(() => db.getJournalEntries());
  const [editing, setEditing] = useState<JournalEntry | null>(null);
  const [showAll, setShowAll] = useState(false);

  const mine = entries.filter(e => e.studentId === user.id);
  const pending = getPendingReflections(user, entries).slice(0, MAX_INVITES);

  const handleSave = (entry: JournalEntry) => {
    const isEdit = mine.some(e => e.id === entry.id);
    db.saveJournalEntry(isEdit ? { ...entry, updatedAt: new Date().toISOString() } : entry);
    setEntries(db.getJournalEntries());
    setEditing(null);
  };

  return (
    <section className="evolution-card p-20 mb-32" aria-labelledby="hero-journal-title">
      <h2 id="hero-journal-title" className="row gap-8 fs-18 m-0 text-main"><BookHeart size={20} className="text-brand" /> Diário do Herói</h2>
      <p className="fs-md text-soft mt-6 mb-16">Depois de cada conquista, pense no que você aprendeu. Não vale nota nem XP.</p>

      {pending.length === 0 && mine.length === 0 && (
        <p className="fs-md text-soft m-0">Conclua uma missão ou derrote um chefão com a turma para escrever a primeira página.</p>
      )}

      {pending.map(milestone => (
        <div key={milestone.id} className="row gap-12 wrap p-12 mb-8" style={{ justifyContent: 'space-between', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)' }}>
          <span className="fs-lg text-main">{milestone.title}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(newJournalEntry(user.id, milestone))} aria-label={`Escrever no diário sobre ${milestone.title}`}>
            <PenLine size={14} /> Escrever
          </button>
        </div>
      ))}

      <div className="stack gap-10 mt-12">
        {(showAll ? mine : mine.slice(0, 3)).map(entry => (
          <JournalPage
            key={entry.id} entry={entry}
            action={<button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(entry)} aria-label={`Editar a página sobre ${entry.title}`}>Editar</button>}
          />
        ))}
      </div>
      {mine.length > 3 && (
        <button type="button" className="btn btn-secondary btn-sm mt-12" onClick={() => setShowAll(v => !v)}>
          {showAll ? 'Mostrar menos' : `Ver as ${mine.length} páginas`}
        </button>
      )}

      {editing && <JournalForm entry={editing} onSave={handleSave} onClose={() => setEditing(null)} />}
    </section>
  );
}
