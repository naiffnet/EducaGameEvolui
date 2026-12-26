import React, { useState } from 'react';
import { BookHeart } from 'lucide-react';
import type { JournalEntry } from '../../types';
import { JOURNAL_MAX_LENGTH, JOURNAL_QUESTIONS } from '../../engine/HeroJournal';
import { FormModal } from '../ui/Modal';

interface JournalFormProps {
  entry: JournalEntry;
  onSave: (entry: JournalEntry) => void;
  onClose: () => void;
}

/** As duas perguntas do diário; basta responder uma */
export function JournalForm({ entry, onSave, onClose }: JournalFormProps) {
  const [draft, setDraft] = useState(entry);
  const learned = draft.learned.trim();
  const wouldChange = draft.wouldChange.trim();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (learned || wouldChange) onSave({ ...draft, learned, wouldChange });
  };

  return (
    <FormModal title="Diário do Herói" subtitle={entry.title} icon={<BookHeart size={20} />} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {(['learned', 'wouldChange'] as const).map((field, i) => (
          <div key={field} className="mb-16">
            <label htmlFor={`journal-${field}`} className="fs-14 bold text-main">{JOURNAL_QUESTIONS[field]}</label>
            <textarea
              id={`journal-${field}`} className="form-textarea mt-6" rows={3} maxLength={JOURNAL_MAX_LENGTH} autoFocus={i === 0}
              value={draft[field]} onChange={e => setDraft(d => ({ ...d, [field]: e.target.value }))}
            />
          </div>
        ))}
        <p className="fs-13 text-soft mt-0 mb-16">Não vale nota nem XP. Seus professores e a coordenação podem ler; seus colegas, não.</p>
        <div className="flex gap-10 justify-end">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Agora não</button>
          <button type="submit" className="btn btn-primary" disabled={!learned && !wouldChange} style={{ opacity: learned || wouldChange ? 1 : 0.5 }}>Guardar no diário</button>
        </div>
      </form>
    </FormModal>
  );
}
