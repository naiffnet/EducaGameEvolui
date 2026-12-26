import type React from 'react';
import type { JournalEntry } from '../../types';
import { JOURNAL_QUESTIONS } from '../../engine/HeroJournal';
import { formatDate } from '../../lib/dates';

/** Uma página escrita do diário */
export function JournalPage({ entry, author, action }: { entry: JournalEntry; author?: string; action?: React.ReactNode }) {
  return (
    <article className="p-16" style={{ background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
      <div className="flex gap-12 mb-8" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div className="min-w-0">
          {author && <div className="fs-lg extrabold text-main">{author}</div>}
          <strong className="fs-md text-brand">{entry.title}</strong>
          <div className="fs-xs text-soft">{formatDate(entry.createdAt)}{entry.updatedAt && ` · editado em ${formatDate(entry.updatedAt)}`}</div>
        </div>
        {action}
      </div>
      {(['learned', 'wouldChange'] as const).map(field => entry[field] && (
        <div key={field} className="mt-8">
          <div className="fs-xs bold text-soft">{JOURNAL_QUESTIONS[field]}</div>
          <p className="fs-lg text-main m-0" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{entry[field]}</p>
        </div>
      ))}
    </article>
  );
}
