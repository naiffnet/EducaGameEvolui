import type { JournalEntry } from '../../types';
import { collection } from '../collection';
import { KEYS } from '../storage';

const journal = collection<JournalEntry>(KEYS.HERO_JOURNAL);

/** Diário do Herói */
export const heroJournalRepository = {
  /** Da página mais nova para a mais antiga */
  getJournalEntries: (): JournalEntry[] => journal.list().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  saveJournalEntry: (entry: JournalEntry) => journal.upsert(entry),
};

export const removeJournalOf = (studentId: string) => journal.save(journal.list().filter(e => e.studentId !== studentId));
